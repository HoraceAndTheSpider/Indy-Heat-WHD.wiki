# Race Presentation and Graphics Resources

This page records the non-track graphics banks used for race presentation and service activity. It is separate from the circuit background/foreground/surface/recovery resources because these are object/frame banks loaded and animated by runtime object descriptors.

The current investigation is incomplete: confirmed banks are documented as findings, while unresolved candidate banks remain clearly marked.

## Object descriptor structure

The decompressed main contains small object descriptors which point into the resource directory. Confirmed examples use a 12-byte layout of the form:

```text
+00.l  currently zero in the examined descriptors
+04.w  frame count
+06.w  zero / unresolved
+08.w  runtime pointer to resource-directory entry +2
+0A.w  zero / unresolved
```

Examples:

| Resource | Main descriptor | Runtime descriptor | Frame count | Directory pointer |
|---:|---:|---:|---:|---:|
| `$08` | `$327C` | `$427C` | 64 | `$4D1C` |
| `$0F` | `$339C` | `$439C` | 36 | `$4DB6` |
| `$10` | `$330C` | `$430C` | 44 | `$4DCC` |
| `$11` | `$3318` | `$4318` | 44 | `$4DE2` |

The resource-directory pointer above targets the entry's sector field rather than the entry's ID word, which is why it is `entry+2`.

## Self-describing frame format

Several object resources parse exactly into the descriptor's stated frame count using a repeated frame structure.

For the confirmed 4-plane service bank (`$08`):

```text
+00.w  pixel width
+02.w  pixel height
+04.w  X anchor / hotspot field        exact rendering semantic still being named
+06.w  Y anchor / hotspot field        exact rendering semantic still being named
+08.w  frame metadata                  unresolved
+0A.w  frame metadata                  unresolved
+0C... plane data
```

Rows are word-aligned to 16 pixels. For a 4-plane frame:

```text
rowBytes  = ceil(width / 16) × 2
planeSize = rowBytes × height
frameSize = 12 + planeSize × 4
```

The 64 frames in resource `$08` parse from byte 0 to the exact decompressed end (`$1760` / 5984 bytes), which strongly validates this structure.

Resource `$10` also parses exactly into its stated 44 frames when treated as a **5-plane** frame bank. This is an important warning that object banks do not all use the same plane count.

## Resource `$08` — pit crew / PIT-sign bank

**Status: code-context + visual extraction confirmed.**

Resource directory entry:

```text
resource ID     $08
first sector    595
sectors         4
decompressed    $1760 = 5984 bytes
object frames   64
bitplanes       4
```

The bank divides visually into four groups of 16 frames. Each group contains the same service/pit animation family in a different car colour, including clearly readable **PIT** boards and pit-crew figures.

The descriptor is runtime `$427C`. Gameplay code writes this descriptor into the active object's graphics field in the service/pit control path, independently supporting the visual identification.

The four 16-frame groups align naturally with the four logical cars. Exact group-to-HAM/NOZ/CPU/LIZ palette assignment is still being checked and should not be frozen into the editor until confirmed.

See the graphics checkpoint ZIP for `resource08_contact.png`.

## Resource `$0F` — flag man

**Status: code + visual extraction confirmed.**

Resource directory entry:

```text
resource ID     $0F
first sector    614
sectors         3
decompressed    $0A90 = 2704 bytes
object frames   36
```

The 36 extracted frames visibly show the race flag man in multiple flag/body positions.

Race setup performs the equivalent of:

```asm
MOVE.W  race+$5C, object X
MOVE.W  race+$5E, object Y
MOVE.L  #$0000439C, object graphics descriptor
```

Runtime descriptor `$439C` is the 36-frame descriptor pointing to resource `$0F`. This closes the earlier uncertainty around `race+$5C/+5E`: they are the circuit-specific **flag-man position**.

The values are therefore legitimate future editor furniture coordinates rather than generic or unexplained object coordinates.

See the graphics checkpoint ZIP for `resource15_flagman_contact.png`.

## Resource `$06` — unresolved 64-frame small-object bank

**Status: extracted; identity unresolved.**

```text
resource ID     $06
first sector    592
sectors         2
decompressed    $08F0 = 2288 bytes
object frames   64
```

The extracted frames are mostly tiny, narrow objects and fragments. They do not resemble the complete racing-car bank and should not be labelled as cars merely because the descriptor contains 64 frames.

Current visual evidence also does not support interpreting this bank as the lap-number set.

## Resource `$07` — unresolved 11-frame bank

**Status: extracted; lap-number hypothesis rejected.**

```text
resource ID     $07
first sector    594
sectors         1
decompressed    $0254 = 596 bytes
object frames   11
```

The frame count initially made `0-9 + extra` an attractive lap-digit hypothesis. Extraction does **not** show a conventional numeric glyph set, so that hypothesis is now rejected.

The bank remains unresolved and is retained in the checkpoint for comparison.

## Resource `$10` — unresolved 44-frame, 5-plane bank

**Status: structure confirmed; identity unresolved.**

```text
resource ID     $10
first sector    617
sectors         15
decompressed    $2916 = 10518 bytes
object frames   44
bitplanes       5
```

The frame parser reaches the decompressed end exactly when using five planes. The first frames are roughly car-sized (`14×17`, `15×17`, etc.), making this a high-priority candidate in the search for the racing-car graphics, but the visual identity has not yet been signed off.

Do not call it the car bank yet.

## Resource `$11` — unresolved matching 44-frame bank

**Status: candidate; extraction still to be completed in the next research pass.**

```text
resource ID     $11
first sector    632
sectors         15
decompressed    $2916 = 10518 bytes
object frames   44
```

The identical decompressed size and frame count strongly suggest a paired relationship with resource `$10`. The exact role of the pair remains open pending extraction/consumer tracing.

## Cars — current status

The actual racing-car graphics have **not yet been conclusively identified**.

Useful constraints now established:

- resource `$06` is not a plausible complete car bank;
- resource `$08` is the pit-service bank, not cars;
- resource `$10/$11` are paired 44-frame banks and are strong candidates requiring visual confirmation;
- car runtime records contain per-car graphics/pointer-like fields around `car+$20/+28/+2C`, giving a static route for tracing the eventual car bank without relying only on visual similarity.

## Lap numbers — current status

The lap-number graphics remain unresolved.

Resource `$07` can now be removed from the candidate list because its 11 extracted frames are not a straightforward number set. The next search should follow the lap-counter draw routine/resource descriptor rather than scanning frame counts alone.

## Editor implications

No editor controls for grid/pits/flag furniture should be implemented until the required graphics are available in a stable decoded form.

The eventual presentation layer should be able to render at least:

- the four cars at the calculated starting-grid slots;
- pit crew/PIT board at each service slot;
- flag man at `race+$5C/+5E`;
- lap-number display once its resource and placement are proved.

The positions and the graphics should remain independently editable where the game stores them independently.

## Verification checkpoint

The accompanying graphics ZIP intentionally includes contact sheets before the full graphics catalogue is complete. This allows visual confirmation without risking loss of the research state during a long reverse-engineering thread.
