# Race, Car and Pit Runtime Structures

Updated: 23 September 2026

This page records established race, grid-car, driver and pit runtime structures.

See also:

- [[Waypoint, AI and Car Behaviour]]
- [[Race Presentation and Graphics Resources]]
- [[WHDLoad Runtime Overrides and Custom Track Loading]]
- [[Further Investigation]]

## Race records

The championship race records use:

```text
runtime base   $5902
record size    $82
count          11
next           +$82
end/sentinel   $5E98
active pointer A6+$3DD6
```

The custom playlist/runtime work deliberately follows this native progression.

### Established mapped race fields

The full `$82` record contains additional fields. Fields now proved relevant to race setup, pits, presentation and custom-track behaviour include:

```text
race+$28.w  lap total
race+$2C.w  pit-pickup screen-X centre
race+$2E.w  pit-pickup screen-Y top
race+$30.w  pit-pickup horizontal half-width/tolerance
race+$32.l  pointer to four pit records ($58 bytes total)
race+$36.l  pointer to +2 field of first track resource-directory entry
race+$3A.l  pointer to second track resource entry
race+$3E.l  pointer to third track resource entry
race+$42.l  pointer to fourth track resource entry
race+$5C.w  flag screen X
race+$5E.w  flag screen Y
race+$60.w  pit approach/guide Y used with selected pit service X
race+$62.l  start/grid origin X (signed 16.16)
race+$66.l  start/grid origin Y (signed 16.16)
race+$6A.w  Grid X direction; $0000 = +X, $8000/negative = -X
race+$70..+$81  Gasoline Alley display-name field ($12 bytes)
```

The current `$68` `race_setup.bin` is therefore a **legacy compact subset**, not the complete race-logic setup:

```text
+00..+01  race+$28.w laps
+02..+05  race+$5C/+5E flag X/Y
+06..+0F  race+$62/+66/+6A start data
+10..+67  four raw $16-byte pit records
```

It does **not** currently serialise `race+$2C/+2E/+30/+60`. The current WHDLoad `apply_circuit_setup` path likewise copies only the fields present in that `$68` layout. A custom circuit can therefore inherit these pit-control values from its selected retail structural template even when the visible pitlane and pit records have been moved.

## Grid/start placement

The four established grid-car local offsets are:

```text
(-5,  -2.125)
(-5,  +2.125)
(-13, -2.125)
(-13, +2.125)
```

Equivalent fixed-point constants:

```text
(-$00050000, -$00022000)
(-$00050000, +$00022000)
(-$000D0000, -$00022000)
(-$000D0000, +$00022000)
```

These local 16.16 values are applied before the race origin at `+$62/+$66` is added.

`race+$6A.w` is settled as **Grid X direction**, not a free-angle field:

```text
$0000          +X
$8000/negative -X
```

The game implements `-X` by negating the local grid X offsets before adding the shared race origin at `+$62/+$66`. This determines which X direction the four-car starting formation extends from the origin. The settled semantic label is **Grid X direction (+X/-X)**. Do not return this field to an unresolved “Start orient” state.

## Pit-pickup region

A previously unmapped race-level pit-entry region is now code-proven.

The game compares the car's projected/screen coordinates against:

```text
race+$2C.w  centre X
race+$2E.w  top Y
race+$30.w  horizontal half-width
```

The vertical height is hard-coded as `$1E` = 30 screen pixels.

The positional tests are equivalent to:

```text
race+$2E <= car screen Y < race+$2E + 30
abs(car screen X - race+$2C) < race+$30
```

Relevant live car fields in this path are:

```text
car+$216.w  projected/screen X used by the pit-zone test
car+$218.w  projected/screen Y used by the pit-zone test
car+$2DE    state flags; bit 1 is set while the Y test is inside the pit band
car+$2EA.l  pointer to this car's selected $16-byte pit record
```

Code evidence:

- around runtime `$A33E..$A362`, `car+$218` is compared with `race+$2E` and `race+$2E + $1E`;
- around `$A3B8..$A3D8`, `car+$216` is compared with `race+$2C` using `race+$30` as the absolute horizontal tolerance;
- the same path then loads `car+$2EA`, takes the selected pit record's service X, and pairs it with `race+$60` as a pit approach/guide target.

The exact additional state/speed gating that turns presence in this region into an automatic pit commitment remains a narrow unresolved item on [[Further Investigation]]. The positional region itself and its fields are established.

### Retail values

Retail race records contain the following pit-control values:

| Circuit | `+$2C` centre X | `+$2E` top Y | `+$30` half-width | `+$60` approach Y |
|---|---:|---:|---:|---:|
| Illinois | 160 | 123 | 78 | -14 |
| New Jersey | 154 | 142 | 32 | -15 |
| West Canada | 192 | 120 | 36 | -2 |
| South California | 125 | 149 | 32 | -19 |
| East Canada | 220 | 130 | 36 | -12 |
| Indianapolis | 134 | 130 | 70 | -9 |
| Michigan | 178 | 158 | 32 | -24 |
| Colorado | 73 | 188 | 32 | -38 |
| North California | 128 | 138 | 48 | -18 |
| Kentucky | 164 | 140 | 32 | -14 |

Championship event 11 reuses the Indianapolis values.

For example, the Illinois positional pickup region is approximately:

```text
X: 160 ± 78
Y: 123 .. 152
```

with the horizontal comparison using the strict `< half-width` test.

### Custom circuit 14 diagnostic evidence

The current `circuit_14` uses Illinois as structural template 0, while the current `$68` `race_setup.bin` cannot override the Illinois pit-pickup fields.

Several current custom Route-A branch records project inside the inherited Illinois region, including:

```text
A41  sequence 35  screen about (178,148)
A42  sequence  0  screen about (191,148)
A43  sequence 32  screen about (132,148)
A44  sequence 33  screen about (149,148)
A45  sequence 34  screen about (165,148)
```

This gives a direct technical explanation for the observed custom-track behaviour where a slowly moving car on the normal road can be treated as entering the pits: the normal road/branch is physically passing through the inherited invisible Illinois pit-pickup region.

## Pit records

The pit block contains four `$16`-byte records:

```text
+00.l  service X       signed 16.16
+04.l  service Y       signed 16.16
+08.l  PIT-board X     signed 16.16
+0C.l  PIT-board Y     signed 16.16
+10.w  crew screen X
+12.w  crew screen Y
+14.w  Pit Side selector
```

`pit+$14` is settled. It selects the two 32-frame normal `$05` pit-crew presentations:

```text
frame = colour * 76 + (pit+$14) * 32 + animationPhase
```

Values `0` and `1` are the two settled Pit Side states used by the retail presentation. Do not return this field to an “unknown slot/side word” state.

Pit-crew accident frames are selected by a separate path and do not use the normal `+$14 * 32` sequence. See [[Race Presentation and Graphics Resources]].

## Pit target and pit-box movement

During car initialisation, the race pit pointer at `race+$32` is combined with the car's pit-slot offset and stored as the selected pit pointer at:

```text
car+$2EA.l
```

Once the pit-state path is active, the selected pit record is used as real gameplay target data rather than presentation-only coordinates.

Around runtime `$A55E..$A59E`, the game compares the selected pit's full 16.16 service coordinates with the car's live position, advances towards them in reduced steps, and finally writes the exact service X/Y into the live car position when the target is reached.

This proves that the visible “jump” or snap onto the pit box is an intentional part of the game's pit routine. By itself it does not indicate a corrupt waypoint. If it occurs on the main circuit, the important question is why pit mode was activated there.

## Test-34 active custom pit storage

For `circuit_10+`, the complete four-record pit block is copied into the reusable custom arena at:

```text
$95000
```

The active race record's pit pointer is repointed there. Each later custom event overwrites the same active slot; there is no permanent per-race pit allocation.

The current custom pit loader copies the four pit records from `race_setup.bin +$10`, but the race-level pit-pickup fields at `race+$2C/+2E/+30/+60` remain inherited from the structural retail template.

## Driver/car presentation state used by PIT-board graphics

The PIT-board attendant variant is not selected by the circuit pit record.

Established relative fields in the live driver/car state:

```text
+$16.b  chosen driver / portrait index
+$17.b  transient state/override used by one nearby path
+$1B.b  PIT-board attendant variant selector
```

Retail `$08` PIT-board selection is:

```text
familyBase = carColour * 16
frame      = familyBase + (driver+$1B ? 8 : 0) + animationPhase
```

Therefore `+$1B = 0` selects the male 8-frame sequence and `+$1B = 1` selects the female 8-frame sequence.

The code adjacent to the `"Choose Driver"` screen uses the chosen driver ID to index a 44-byte 0/1 lookup and populate `+$1B`.

Lookup entries with value **1** are:

```text
03 04 05 08 09 13 19 22 28 37 40 43
```

The correctly coloured portrait sheet on [[Race Presentation and Graphics Resources]] provides the visual cross-check. The project owner has confirmed that these zero-based IDs are the female drivers, so `+$1B` is treated as the **female-driver / PIT-board presentation flag** rather than an unresolved hypothesis.

A nearby transient path can copy `+$17` into `+$1B` and then clear `+$17`. Its broader purpose remains unresolved.

## Racing-car graphic selection

The actual racing-car frames live in resource `$38`, not `$10/$11`.

Normal driving selection combines three independent values:

```text
rotation    = ((heading + 4) & $FF) >> 3
perspective = projected screen Y band
colour      = car/player colour 0..3
```

Normal frame ranges:

```text
far       $38 frames  40..71
middle    $38 frames 152..183
near      $38 frames 264..295
```

Perspective thresholds:

```text
screen Y < $38   far
screen Y < $7E   middle
else             near
```

Colour order:

```text
0 red
1 grey/white
2 yellow
3 blue
```

The graphical descriptor/data format is documented in detail on [[Race Presentation and Graphics Resources]].

## Route descriptors

Each race contains three route descriptors.

For active custom routes, test 34 repoints the descriptors to compacted records in the `$94000` arena only after the complete IHWP file has decoded and relative links have validated.

The selected retail structural template's descriptor `+$0A` words remain inherited.

Custom routes retain each authored route's independent point 0 and explicit boundary record; they do not require the retail shared-boundary byte alias between A/B or B/C.

## Waypoint stored/runtime conversion

Custom route records use the established stored/runtime bytewise complement:

```text
stored XOR $FF = runtime
```

Field form:

```text
X        NOT.W
progress NOT.B
Y        NOT.B
link     NOT.W
```

This superseded the earlier experimental NEG/ADD-13 hypothesis.

## Current limits

Current runtime contract:

```text
championship events  11
circuit IDs           0..99
custom race length    1..20 laps
```

The playlist file contains a count word, but current runtime support remains fixed at 11 events.
