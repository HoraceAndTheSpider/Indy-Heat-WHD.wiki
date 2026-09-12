# Waypoint, AI and Car Behaviour

This page records the stable route/waypoint model and the behaviours that are sufficiently established to drive the next viewer/editor stage.

## Three routes per race

The first `$24` bytes of each race descriptor contain three 12-byte route descriptors:

```text
Route A at race +$00
Route B at race +$0C
Route C at race +$18
```

Code use establishes their roles:

```text
Route A = normal AI racing line
Route B = alternate normal AI racing line
Route C = CPU pit/service route
```

Routes A and B can be selected dynamically during ordinary racing. Route C is selected when the CPU enters service/pit behaviour.

This explains why A/B do not necessarily enter the pit lane on every circuit; the pit/service path is a separate third route.

## Six-byte waypoint records

All route records use a six-byte stride.

### Stored representation

The decompressed main image contains the waypoint block in complemented form.

For an ordinary record, the stored bytes correspond one-for-one with the runtime record after XOR `$FF`:

```text
runtime_byte = stored_byte XOR $FF
```

### Runtime/logical representation

After decoding, the six-byte record is:

```text
+0.w  signed X / circuit-local coordinate
+2.b  progress/checkpoint byte with independent high-bit flag
+3.b  signed Y / circuit-local coordinate
+4.w  signed relative byte displacement to another six-byte record
```

The editor should treat this decoded representation as its logical model.

## Live Illinois example

The first Illinois Route A record is stored as:

```text
runtime address $1F96
stored bytes:   00 3E  FF 1C  FF F9
```

During normal race preparation it becomes:

```text
decoded bytes:  FF C1  00 E3  00 06
```

Therefore:

```text
X             = $FFC1 = -63
progress byte = $00
Y             = $E3   = -29
link          = $0006 = +6 bytes
```

The next records continue coherently, for example:

```text
FFC1 00E3 0006
FFC9 81E3 0006
FFD1 82E3 0006
FFD7 83E4 0006
FFDE 84E6 0006
...
```

Masking the progress byte with `$7F` gives the expected route ordinal sequence `0,1,2,3,4...`.

## Progress/checkpoint field

Normal game code uses:

```text
progress = point[2] & $7F
```

The high bit is independent route metadata and must be preserved separately rather than folded into the ordinal.

Runtime `$1080` scans the route and writes the maximum low-seven-bit progress value to descriptor byte `+10`.

Human-controlled cars also perform nearest-waypoint/progress processing. The progress field therefore serves both AI route state and race/lap validation; it is not cosmetic metadata.

## Relative link field

The runtime AI directly consumes `+4.w` as a signed displacement:

```asm
MOVE.L  A0,$02FC(A5)
ADDA.W  4(A0),A0
MOVE.L  A0,$0300(A5)
```

A live read watch on the first Illinois record proved:

```text
current record = $1F96
+4.w           = $0006
linked record  = $1F9C
```

So the link target is:

```text
target = current_record_address + signed_link
```

The runtime table contains ordinary next-record links and genuine branches/jumps. Examples seen in the live Illinois dump include:

```text
$0006 = +6 bytes   = +1 record
$FF3A = -198 bytes = -33 records
$0036 = +54 bytes  = +9 records
$0018 = +24 bytes  = +4 records
$FFE8 = -24 bytes  = -4 records
```

The topology is therefore graph-like. A link is not necessarily a literal straight road segment; it can jump to a look-ahead/branch target elsewhere in a route network.

## Nearest-waypoint routine

Runtime `$B0C0` searches a route in six-byte steps.

It:

- reads the route start pointer;
- compares the car-local X coordinate against waypoint `+0.w`;
- compares the car-local Y coordinate against signed waypoint `+3.b`;
- forms a distance measure;
- advances by six bytes;
- returns a pointer to the selected six-byte record.

The returned pointer is a real record-start pointer. Subsequent AI code follows its `+4.w` link directly.

## AI pointer chain

The AI maintains several route pointers in its per-car state. Proven uses include:

```text
$02FC(A5)  current / nearest waypoint pointer
$0300(A5)  linked / look-ahead waypoint pointer
```

Other related pointers around `$0304/$0308/$030C` participate in route comparison/selection logic. Their exact tactical naming is deliberately not baked into the editor model yet; they remain implementation details rather than separate authored data fields.

## Route descriptor ranges

The principal route descriptors are:

| Circuit | Route | Start | End | Stored count |
|---|---|---:|---:|---:|
| Illinois | A | `$1F96` | `$20AA` | 46 |
| Illinois | B | `$20AA` | `$21BE` | 46 |
| Illinois | C | `$21BE` | `$22CC` | 45 |
| Indianapolis | A | `$3946` | `$3A90` | 55 |
| Indianapolis | B | `$3A90` | `$3BFE` | 61 |
| Indianapolis | C | `$3BFE` | `$3D24` | 49 |
| New Jersey | A | `$22CC` | `$241C` | 56 |
| New Jersey | B | `$241C` | `$25AE` | 67 |
| New Jersey | C | `$25AE` | `$26C8` | 47 |
| West Canada | A | `$1108` | `$1282` | 63 |
| West Canada | B | `$1282` | `$1414` | 67 |
| West Canada | C | `$1414` | `$15A0` | 66 |
| South California | A | `$15A0` | `$1768` | 76 |
| South California | B | `$1768` | `$1936` | 77 |
| South California | C | `$1936` | `$1A74` | 53 |
| East Canada | A | `$26C8` | `$2860` | 68 |
| East Canada | B | `$2860` | `$2A04` | 70 |
| East Canada | C | `$2A04` | `$2B48` | 54 |
| Michigan | A | `$1A74` | `$1C1E` | 71 |
| Michigan | B | `$1C1E` | `$1DEC` | 77 |
| Michigan | C | `$1DEC` | `$1F96` | 71 |
| Colorado | A | `$3418` | `$35E6` | 77 |
| Colorado | B | `$35E6` | `$379C` | 73 |
| Colorado | C | `$379C` | `$3946` | 71 |
| North California | A | `$30E2` | `$3208` | 49 |
| North California | B | `$3208` | `$331C` | 46 |
| North California | C | `$331C` | `$3418` | 42 |
| Kentucky | A | `$2B48` | `$2D34` | 82 |
| Kentucky | B | `$2D34` | `$2F14` | 80 |
| Kentucky | C | `$2F14` | `$30E2` | 77 |

The duplicate Indianapolis event uses the same route ranges as Indianapolis above.

For these descriptors:

```text
end - start == count * 6
```

## Route C and pit/service behaviour

CPU servicing explicitly selects the third route descriptor at race `+$18`.

The game also contains four pit/service-slot records per circuit, one for each car, with a record size of approximately 22 bytes. They include both local/world targets and direct screen/service-position information used by the service animation/state machinery.

For the human player, crossing pit geometry alone is insufficient to enter the actual service state. A speed condition is also applied; the car must be approximately at or below `$0100` in the game's speed representation.

CPU service demand is influenced by at least two diminishing car-state values:

- a fuel-like value initialised around `$7FFF`;
- a condition/damage-like value initialised around `$0200` and reduced by impacts.

Either can drive service/pit behaviour.

## Human lap/checkpoint validation

No separate rectangular checkpoint table or checkpoint bitmap has been found in the established circuit model. Instead, human race progress uses the waypoint ordinal system.

A normal forward lap transition is accepted only when the ordinal wraps from the latter part of the route back to the start region. The established logic is approximately:

```text
new progress < 4
AND
old progress >= half of route maximum
```

The opposite-direction wrap can reduce/reject progress. This is the game's anti-shortcut/lap-validation mechanism.

For editor purposes, waypoint progress ordering is therefore gameplay-critical. Reordering or renumbering points can change lap validation even if the visual route still looks correct.

## Circuit direction

The established route progression gives the following race directions:

| Circuit | Direction |
|---|---|
| Illinois | Anticlockwise |
| Indianapolis | Anticlockwise |
| New Jersey | Anticlockwise |
| West Canada | Clockwise |
| South California | Clockwise |
| East Canada | Clockwise |
| Michigan | Anticlockwise |
| Colorado | Clockwise |
| North California | Anticlockwise |
| Kentucky | Clockwise |

This classification is consistent with the two observed states of the race `+$6A` orientation-related field, although the editor should retain the actual field rather than replacing it with a derived Boolean direction flag.

## Editor data model

The next editor stage should represent every ordinary waypoint with both source provenance and decoded semantics.

A suitable logical model is:

```text
storedBytes[6]       exact bytes in decompressed main image
runtimeAddress       descriptor start + index * 6

x                    signed decoded +0.w
progressByte         decoded +2.b
progress             progressByte & $7F
progressFlag         progressByte & $80

y                    signed decoded +3.b
link                  signed decoded +4.w
linkTarget            runtimeAddress + link
```

Decode each ordinary record by complementing each stored byte. When producing stored-format bytes for controlled export, complement the edited logical bytes again.

## Editor validation rules

For a normal decoded record, the editor can already validate:

```text
link % 6 == 0
link target resolves to a six-byte boundary
link target resolves inside an allowed waypoint/routing area
progress is 0..127
high-bit flag is preserved independently
stored and decoded bytes round-trip exactly through XOR $FF
```

The editor should distinguish between:

- **record order** — where records sit in the main-image block;
- **progress order** — the low-seven-bit race ordinal;
- **link topology** — the graph edge selected by `+4.w`;
- **screen presentation** — projection of circuit-local coordinates onto the rendered course.

These are related but not interchangeable concepts.

## v0.6 migration rule

The current v0.6 parser still exposes the stored fields directly and carries the former `linkRaw + 13` candidate. It also provides provisional affine fields such as `xByte*2` and `y+128` for display.

Those fields must be replaced rather than extended.

The next release should:

1. preserve the six stored bytes untouched as provenance;
2. construct the decoded logical record with XOR `$FF`;
3. derive genuine signed link targets from decoded `+4.w`;
4. present A/B/C route semantics explicitly;
5. use game-equivalent projection for screen placement;
6. keep raw descriptor values available for research/audit;
7. make editing operate on the logical record, not the complemented storage representation.

That provides a sound foundation for a real circuit editor without encoding old research approximations into the file format.
