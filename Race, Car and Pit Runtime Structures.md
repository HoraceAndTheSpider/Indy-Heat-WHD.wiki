# Race, Car and Pit Runtime Structures

Updated: 23 September 2026

This page records established race, grid-car, driver and pit runtime structures. It is a data reference, not an editor-controls page.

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

### Established race fields used by the editor/runtime

The full `$82` record contains additional fields, but the currently authored/consumed setup subset is:

```text
race+$28.w  lap total
race+$32.l  pointer to four pit records ($58 bytes total)
race+$36.l  pointer to +2 field of first track resource-directory entry
race+$3A.l  pointer to second track resource entry
race+$3E.l  pointer to third track resource entry
race+$42.l  pointer to fourth track resource entry
race+$5C.w  flag screen X
race+$5E.w  flag screen Y
race+$62.l  start/grid origin X (signed 16.16)
race+$66.l  start/grid origin Y (signed 16.16)
race+$6A.w  orientation/mirror field; negative mirrors grid local X
race+$70..+$81  Gasoline Alley display-name field ($12 bytes)
```

Compact `race_setup.bin` (`$68` bytes) serialises the established setup subset as:

```text
+00..+01  race+$28.w laps
+02..+05  race+$5C/+5E flag X/Y
+06..+0F  race+$62/+66/+6A start data
+10..+67  four raw $16-byte pit records
```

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

`race+$6A.w` has one code-proven effect relevant to this placement:

- when negative, the local X component is mirrored before the race origin is added.

Do not silently promote `+$6A` to a complete start-angle field. Any broader semantic interpretation remains on [[Further Investigation]].

## Pit records

The pit block contains four `$16`-byte records:

```text
+00.l  service X       signed 16.16
+04.l  service Y       signed 16.16
+08.l  PIT-board X     signed 16.16
+0C.l  PIT-board Y     signed 16.16
+10.w  crew screen X
+12.w  crew screen Y
+14.w  normal pit-crew presentation/side selector
```

The last word was previously labelled simply “unknown”. Consumer tracing has now established its normal `$05` pit-crew effect:

```text
frame = colour * 76 + (pit+$14) * 32 + animationPhase
```

Therefore `pit+$14` selects the two 32-frame normal pit-crew presentations (`0` or `1`). The exact physical left/right naming of those two normal presentations has not yet been promoted to a settled semantic label.

Pit-crew accident frames are selected by a separate path and do not use the normal `+$14 * 32` sequence. See [[Race Presentation and Graphics Resources]].

## Test-34 active custom pit storage

For `circuit_10+`, the complete four-record pit block is copied into the reusable custom arena at:

```text
$95000
```

The active race record's pit pointer is repointed there. Each later custom event overwrites the same active slot; there is no permanent per-race pit allocation.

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

The correctly coloured portrait sheet on [[Race Presentation and Graphics Resources]] provides the visual cross-check. Current visual evidence strongly supports interpreting this as a driver-sex/gender presentation flag, but that semantic name remains a documented interpretation rather than a code-labelled field; final semantic confirmation stays on [[Further Investigation]].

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

Custom route records use the same established bytewise complement as the editor:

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
