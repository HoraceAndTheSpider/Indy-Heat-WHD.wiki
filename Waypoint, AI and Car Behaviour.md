# Indy Heat — Waypoint, AI and Car Behaviour

This page documents the established route-record structure, AI path behaviour, lap/progress handling and pit/service behaviour.

Related pages:

- [[Track Data and Runtime Setup]]
- [[Further Investigation]]

## 1. Route descriptors

Each race/event record begins with three 12-byte path descriptors.

They are now established as genuine AI route descriptors rather than unrelated six-byte data tables.

Descriptor layout:

```text
+00.l  start pointer
+04.l  end pointer
+08.w  stored count
+0A.b  runtime maximum progress value
```

The records referenced by these descriptors are six bytes each.

The route descriptors are referred to here as:

```text
A
B
C
```

Their functions are not equivalent.

## 2. Route roles

Current code and behavioural tracing establishes:

```text
Route A  normal AI racing line
Route B  alternate normal AI racing line
Route C  AI pit / service route
```

A and B are alternative normal racing lines.

The AI can switch between them for traffic/avoidance behaviour rather than treating them as three independent laps of equal meaning.

When an AI car requires servicing, game logic explicitly selects descriptor:

```text
race record +$18
```

which is route C.

Route C should therefore be presented separately from A/B in the viewer.

## 3. Static path block

The path data forms one large contiguous region of the main program.

Current runtime-address range:

```text
first normal record   approximately $1108
zero sentinel         $3D24
```

The span:

```text
$1108 .. $3D23
```

contains exactly:

```text
1,882 × 6-byte slots
```

before the six-byte zero sentinel at `$3D24`.

The race descriptors divide this overall data into their individual route ranges.

## 4. Six-byte path record

The current interpretation is:

```text
+0.w  local X coordinate in runtime form
+2.b  progress/checkpoint ordinal plus high-bit flag
+3.b  local Y/Z coordinate
+4.w  relative route link / look-ahead displacement
```

The runtime AI code treats these fields directly.

In particular, after selecting a waypoint it performs the equivalent of:

```asm
move.l  a0,$02FC(a5)
adda.w  $0004(a0),a0
move.l  a0,$0300(a5)
```

This proves that `+4.w` is a relative pointer displacement by the time racing code executes.

The selected waypoint's progress is then obtained using:

```asm
moveq   #$7F,d0
and.b   $0002(a0),d0
```

confirming that the low seven bits of `+2` are circuit-progress metadata.

## 5. Static authoring representation versus runtime representation

The bytes in the decompressed static program are not directly compatible with the later runtime accesses.

Multiple independent invariants indicate that the static records use an encoded/authoring representation which is destructively prepared during startup.

The currently inferred conversion is:

```text
runtime X        = NEG.W(static +0)

runtime progress = NOT.B(static +2)
                   low 7 bits then form the route ordinal

runtime Y/Z      = NEG.B(static +3)

runtime link     = static +4 + 13
```

### Evidence for `link + 13`

The static link field has a very strong invariant:

```text
static_link + 13
```

is almost always an exact multiple of the six-byte record size.

The dominant raw link is:

```text
-7
```

which becomes:

```text
-7 + 13 = +6
```

or exactly one record forward.

This is also required by the runtime AI code: using raw `-7` directly would immediately move the pointer off the six-byte record alignment, whereas `+6` produces the normal next-record behaviour.

Special static values similarly become multi-record jumps after the `+13` conversion.

### Evidence for progress inversion

Raw static progress sequences commonly resemble:

```text
127, 126, 125, ...
```

After byte inversion they become sensible route ordinals such as:

```text
0, 1, 2, ...
```

The runtime lap/checkpoint code subsequently masks this field with `$7F`.

### Evidence for coordinate negation

Negating the static X word and signed Y/Z byte produces coordinates compatible with the local-coordinate and `$B082` projection code.

Using these converted coordinates places the great majority of route positions on normal surface cells across all ten circuits.

### Current evidence status

The transformation itself is **very strongly supported by independent code and data behaviour**.

The exact 68000 startup loop that performs it has not yet been identified, so its exact implementation details are not yet labelled code-proven.

## 6. Indianapolis route-C sentinel

Indianapolis route C provides an important boundary case.

Its descriptor is:

```text
start  $3BFE
end    $3D24
count  49
```

The final ordinary six-byte data record begins at:

```text
$3D1E
```

Immediately after it, at:

```text
$3D24
```

is:

```text
00 00 00 00 00 00
```

This is a genuine zero sentinel.

Blindly applying the inferred conversion to this sentinel would produce a link value of:

```text
+13
```

which is not divisible by six.

This explains the previously observed single route-link alignment exception and strongly indicates that the sentinel is outside the ordinary record-normalisation range or receives explicit special treatment.

It should **not** be silently converted by editor code.

## 7. Descriptor span and runtime scan behaviour

For the descriptors:

```text
end - start == count × 6
```

However, the nearest-waypoint routine loads the stored count and uses a 68000 `DBF` loop.

This means the runtime search appears to inspect:

```text
count + 1
```

candidate records.

Many route descriptors end exactly where the next route descriptor begins.

Indianapolis route C instead reaches the zero sentinel described above.

Both facts must be preserved exactly in any editor representation rather than "corrected" to a conventional start/count model.

## 8. Nearest-waypoint processing

The nearest-point routine is around runtime:

```text
$B0C0
```

(main-file approximately `$A0C0`).

It:

- receives the car's circuit-local coordinates;
- reads a descriptor's route pointer;
- walks records in six-byte strides;
- compares the car position with path-record coordinates;
- returns the nearest record.

This mechanism is used by AI cars.

Human cars also participate in nearest-waypoint/progress processing for circuit-progress and lap validation.

## 9. A/B route switching

A and B are two normal AI racing paths.

The AI can change between them while racing.

This appears to support traffic avoidance and variation rather than defining different circuit geometry.

Consequently, the viewer should eventually show A and B as related alternative racing lines and C as the separate service/pit route.

## 10. Progress and checkpoint behaviour

The low seven bits of:

```text
point[2]
```

form the car's circuit progress/checkpoint state.

The human lap system therefore does not appear to require a separate "checkpoint bitmap".

A legitimate lap completion requires a wrap from the latter part of the route's progress range back to approximately:

```text
0–3
```

The logic distinguishes a legitimate forward wrap from inappropriate movement in the opposite direction.

Reverse wrapping can reduce the recorded lap/progress state.

This forms the game's anti-shortcut / circuit-completion validation mechanism.

## 11. High bit of path byte +2

The high bit of path byte `+2` is preserved separately from the low-seven-bit progress ordinal.

It is therefore a genuine flag rather than part of the progress number.

Its exact semantic meaning is not yet code-proven.

No editor should discard it.

## 12. Relative link / look-ahead field

Runtime AI follows path field:

```text
+4.w
```

as a signed relative displacement.

The normal value is effectively:

```text
+6
```

for the next six-byte record.

Other values form jumps within the route graph.

This allows route behaviour to differ from naïve storage-order connectivity.

The field is therefore better described as a **relative link / look-ahead displacement** than simply "next waypoint".

## 13. Pit/service route

Route C is the AI service route.

An AI requiring service switches from its normal A/B racing path to route C.

The fact that some visually overlaid A/B paths do not enter pit lane on certain circuits is therefore not itself anomalous: A/B are the normal racing paths, whereas C is the route specifically associated with servicing.

## 14. Pit/service slots

Each circuit has **four pit/service slot records**, corresponding to the four cars.

Each record is 22 bytes.

The records include a mixture of:

- world/local positioning;
- direct screen positioning;
- service-position information.

They are separate from the ordinary six-byte route records.

This supports individual fixed service positions for each car.

## 15. Human pit entry

Human service entry is more restrictive than simply crossing a pit-lane graphic area.

The game applies additional geometry/state checks.

Pit servicing is also speed-gated.

Consequently, a human player can pass through or across relevant pit geometry without necessarily triggering service.

This behaviour needs to be represented separately from route-C AI pathing.

## 16. Circuit direction

Established route travel direction is:

```text
Illinois          anticlockwise
Indianapolis      anticlockwise
New Jersey        anticlockwise
West Canada       clockwise
South California  clockwise
East Canada       clockwise
Michigan          anticlockwise
Colorado          clockwise
North California  anticlockwise
Kentucky          clockwise
```

These directions agree with the observed progress order and race orientation data.