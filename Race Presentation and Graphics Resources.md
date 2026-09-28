# Race Presentation and Graphics Resources

Updated: 27 September 2026

This page is the canonical reverse-engineering reference for Indy Heat race and presentation graphics. It records resource identities, binary layouts, palettes, frame ranges and the selectors used by the original game so that later work does not need to re-extract or re-identify the same data.

See also [[Race, Car and Pit Runtime Structures]] for the live structures that select these graphics, and [[Further Investigation]] for the small set of identities or consumer semantics that remain unresolved.

## Race graphic resource catalogue

Current established meanings:

| ID | Interpretation | Frames | Current confidence / notes |
| --- | --- | ---: | --- |
| `$05` | Pit crew | 304 | established; four 76-frame colour families |
| `$06` | Car damage/debris effects | 64 | strong data/visual evidence |
| `$07` | Damaged-car smoke plume | 11 | strong data/visual evidence; exact consumer link still narrow/unresolved |
| `$08` | PIT-board attendants | 64 | established; four 16-frame colour families |
| `$09` | unresolved race-object bank | 56 | unresolved; tracked only on [[Further Investigation]] |
| `$0A` | High-damage car-on-fire overlay | 33 | user-confirmed in game |
| `$0B` | Out-of-fuel overlay | 26 | user-confirmed in game; exact internal grouping not fully named |
| `$0C` | unresolved race-object bank | 25 | unresolved; tracked only on [[Further Investigation]] |
| `$0D` | Speedometer | 17 | user-confirmed in game |
| `$0E` | Speedometer / pit-status overlay | 6 | user-confirmed association; exact default/restoration role remains partly inferred |
| `$0F` | Flag man / starting gun | 36 | established |
| `$10` | Driver / face presentation bank A | 44 | established; five planes |
| `$11` | Driver / face presentation bank B | 44 | established; five planes; mostly mirrored companion to `$10` |
| `$38` | Racing cars | 336 | established; descriptor-driven two-plane frames |

The earlier interpretation of `$10/$11` as racing-car banks is wrong. The actual racing cars are resource `$38`.

## Generic race-object BOB format

Resources such as `$05`, `$06`, `$07`, `$08`, `$09`–`$11` and `$0D`–`$0F` use the same self-describing BOB frame structure.

Each frame begins with a 12-byte big-endian header:

```text
+00.w  width
+02.w  height
+04.w  signed X origin
+06.w  signed Y origin
+08.w  transparent SOURCE palette index
+0A.w  plane count
+0C    plane-major pixel payload
```

Payload sizing is:

```text
rowBytes   = ceil(width / 16) * 2
planeBytes = rowBytes * height
frameBytes = 12 + (planeBytes * planes)
```

The payload is plane-major: all rows of plane 0, then all rows of plane 1, and so on. Transparency is tested in **source-index space** before display-palette remapping.

A compact decoder can therefore walk a complete bank without a separate frame table:

```text
offset = 0
while offset < resourceLength:
    read 12-byte header
    rowBytes   = ceil(width / 16) * 2
    planeBytes = rowBytes * height
    frameBytes = 12 + planeBytes * planes
    decode plane-major pixels
    offset += frameBytes
```

### Generic BOB-bank loader descriptor

The runtime object loader at `$4432` receives a separate 12-byte descriptor for a bank. This is distinct from the 12-byte header embedded at the start of each BOB frame:

```text
descriptor+$00.l  runtime pointer to converted `$1C`-byte objects
descriptor+$04.w  object/frame count
descriptor+$06.l  pointer to +2 of the resource-directory entry
descriptor+$0A.w  conversion flags
```

Before loading, `+$00.l` is zero. The loader follows `+$06`, loads/decompresses the raw resource, allocates `count * $1C` bytes, stores that converted-object-array pointer at `+$00`, and converts each raw BOB frame into one `$1C` runtime object.

The flag path is now source-proven. The converter copies the **high byte** of descriptor `+$0A.w` through `A6+$42AC.b` into each converted object's `+$1A.b`. The checked descriptors use `$0000` or `$0200`; `$0200` therefore presents as object flag byte `$02`.

When bit 1 is set, the converter allocates an auxiliary one-bit mask and stores its pointer at object `+$16.l`. For every source word the mask is:

```text
mask = plane2 AND NOT plane3 AND NOT plane4
```

Lower source planes are deliberately ignored, so the mask marks exactly source palette indices `4..7`. During drawing, the object flag and mask pointer are copied to `A6+$42AD.b` / `A6+$42A8.l`. If bit 1 is set, the renderer performs an extra blitter pass on the fifth screen bitplane (`destination + $7E00`) using minterm `$FA` (`A OR C`). This sets palette bit 4 for the masked pixels:

```text
source 4..7  -> display 20..23
```

So descriptor flag `$0200` is a **palette-family remap flag**, not track geometry or gameplay data. It asks the generic object renderer to remap source colours `4..7` into display family `20..23`.

All ten miniature circuit-preview descriptors use `+$0A.w = $0000`, so circuit previews do **not** request this auxiliary mask/remap.

WHDLoad test 49/50 now uses that generic contract directly for `circuit_10+`. The Slave builds a private descriptor at `$95570` with `+$00.l = 0`, `+$04.w = 1`, `+$06.l` pointing to the private preview resource entry at `$95558+2`, and `+$0A.w = 0`. `race+$46.l` points to this descriptor. The preview resource entry itself contains the known `$0A02` decompressed length and resident `$93000` payload pointer, so the custom MiniMap no longer borrows a retail descriptor or performs the old retail-preview load/copy step.

### Four-plane race-object colour remap

For the four-plane race objects, the source nibble does not directly equal the final 32-colour palette entry. The established mapping is:

```text
displayIndex = source + 4 * ((source >> 2) + 1)
```

The frame's transparent source index must be tested **before** applying this mapping.

### Five-plane presentation objects

The `$10/$11` driver/face banks are five-plane objects and use the source index directly with the Gasoline Alley/presentation palette.

## Palette reference

The race/circuit and Gasoline Alley/presentation palettes are different and must not be interchanged.

![Race and presentation palette reference](images/palette_reference.png)

### Verified 32-colour race/circuit palette

```text
888 000 FDC FFF 333 666 999 CCC
954 F81 FA6 FFA 449 77B 66C 88F
AAF CCF F99 FCA C74 CB2 C90 DD0
080 1B0 6D0 9F0 900 C00 B33 F00
```

Useful four-shade colour families are:

```text
4..7    grey / white
12..15  blue
20..23  yellow
24..27  green
28..31  red
```

### Gasoline Alley / presentation palette

```text
000 EB9 D95 FFF 900 B33 C00 F00
4C4 EA1 292 C82 444 666 888 AAA
731 EA8 510 FDB 01B 14C 36C 48D
FFA 5AF F99 F81 954 C74 C90 ED2
```

## `$10/$11` driver / face banks

Both resources decompress to **10,518 bytes** and parse strictly to **44 frames**.

```text
frame count                 44
planes                       5
transparent source index     8
indices                      0..43
palette                      Gasoline Alley / presentation palette
```

The following is the single canonical driver reference. `$10` and `$11` are shown side-by-side for every **zero-based** driver ID. `F` marks the IDs now confirmed as female by both the retail 44-byte lookup and visual inspection.

![Driver and face banks 00-43 with confirmed female IDs](images/driver_faces_00_43_female.png)

Confirmed female IDs:

```text
03 04 05 08 09 13 19 22 28 37 40 43
```

Earlier tentative manual visual annotations used a different count and are superseded by the confirmed zero-based table above.

### Relationship between `$10` and `$11`

For **38 of the 44 IDs**, `$11` is an exact horizontal pixel mirror of `$10`.

The six non-simple-mirror IDs are:

```text
04 05 13 15 26 37
```

The exact presentation/state distinction represented by those six differences remains unresolved and is kept on [[Further Investigation]]. The identity of the resources themselves does not: `$10/$11` are driver/face graphics.

### Driver-sex selector link

The chosen driver ID is used by a 44-byte 0/1 lookup that populates live driver/car byte `+$1B`. The IDs listed above contain lookup value `1`; this is now confirmed as the female-driver presentation flag. In race presentation it selects the female `$08` PIT-board sequence by adding 8 to the colour-family base. Full live-field details are on [[Race, Car and Pit Runtime Structures]].

## `$38` racing-car graphics

Resource `$38` is the actual racing-car graphics bank.

Established data facts:

```text
resource decompressed size   $32A8 = 12,968 bytes
frame descriptors            decrunched main +$2D30
frame descriptor size        4 bytes
frames                       336 drawable + zero sentinel
```

Descriptor layout:

```text
+0.b  width        ; 1..16 in the current bank
+1.b  height
+2.b  signed X origin
+3.b  signed Y origin
```

Unlike the generic BOB banks, `$38` does not contain a 12-byte header per frame. Each car is a compact two-plane object no wider than one 16-bit word:

```text
bytes per row   4          ; 2 bytes × 2 planes
frame bytes     height * 4
source 0        transparent
source 1..3     three visible shades
```

Walking all 336 descriptors and consuming `height * 4` bytes per frame reaches **exactly `$32A8`**. The next descriptor is the zero sentinel.

A minimal decoder is therefore:

```text
dataOffset = 0
for descriptor in 0..335:
    width, height, xOrigin, yOrigin = main[$2D30 + descriptor*4]
    decode height rows of two 16-bit planes from resource[$38 + dataOffset]
    dataOffset += height * 4
assert dataOffset == $32A8
```

### Perspective blocks and normal driving rotations

The complete bank consists of three 112-frame perspective blocks:

```text
far       frames   0..111
middle    frames 112..223
near      frames 224..335
```

The normal driving bands are:

```text
far       40..71
middle   152..183
near     264..295
```

Each contains exactly 32 rotations. The contact sheet below shows actual decoded `$38` frames in the verified race palette; every fourth rotation is shown from each normal band, followed by the four established colour selections.

![Actual decoded racing-car frames from resource $38](images/cars_38_normal_examples.png)

Retail rotation selection is:

```text
rotation = ((heading + 4) & $FF) >> 3
```

Perspective is selected from projected screen Y:

```text
screen Y < $38   -> far
screen Y < $7E   -> middle
otherwise        -> near
```

The other 80 frames in each 112-frame perspective block are real `$38` data but their precise gameplay grouping is not yet classified; that is retained only on [[Further Investigation]].

### Car colour selection

Colour is independent of the 32-way rotation/perspective frame:

```text
0  red
1  grey/white
2  yellow
3  blue
```

The two-plane sprite supplies source values `0..3`; 0 is transparent and `1..3` are mapped to the selected three visible shades. The corresponding race-palette family bases are:

```text
red         28
grey/white   4
yellow      20
blue        12
```

Normal racing direction comes from the car/route heading used by the vehicle renderer. The separate recovery-direction grid is not the normal `$38` rotation source.

## `$05` pit-crew bank

`$05` contains **304 frames**, arranged as four 76-frame colour families:

```text
Red          0..75
Grey/white  76..151
Yellow     152..227
Blue       228..303
```

Inside each family:

```text
+00..+31  normal pit presentation / side 0
+32..+63  normal pit presentation / side 1
+64..+69  crew/jack man struck by car travelling left -> right
+70..+75  crew/jack man struck by car travelling right -> left
```

The following sheet uses the actual decoded frames. It shows sample normal-animation frames, both complete six-frame accident sequences and the four colour-family equivalents.

![Actual decoded pit-crew frames from resource $05](images/pit_crew_05_sequences.png)

User visual confirmation established:

```text
64..69  hit left -> right
69      final chalk-outline image for that direction
70..75  hit right -> left
75      final chalk-outline image for that direction
```

Equivalent chalk endpoints repeat at `145/151`, `221/227` and `297/303` for the other colour families.

The normal retail selector is:

```text
frame = colour * 76 + (pit+$14) * 32 + animationPhase
```

The two six-frame accident sequences use a separate path and are not ordinary extensions of the 32-frame pit animation.

## `$08` PIT-board attendants

`$08` contains **64 frames**, arranged as four 16-frame colour families in the same colour order as `$05`:

```text
Red          0..15
Grey/white  16..31
Yellow      32..47
Blue        48..63
```

Within each family:

```text
+0..+7   male PIT-board attendant
+8..+15  female PIT-board attendant
```

The complete red-family male/female sequences and equivalent colour-family starts are shown below from the actual decoded bank.

![Actual decoded PIT-board attendant frames from resource $08](images/pit_board_08_male_female.png)

Runtime selection is:

```text
familyBase = carColour * 16
frame      = familyBase + (driver+$1B ? 8 : 0) + animationPhase
```

`driver+$1B = 1` is now confirmed to correspond to the female-driver table documented above. It is a driver presentation property, not a circuit or pit-location parameter.

## `$0F` flag man / starting-gun bank

`$0F` is a **36-frame** generic four-plane BOB bank. The complete decoded bank is shown below with its original zero-based frame numbers.

![Actual decoded flag-man / starting-gun frames from resource $0F](images/flag_man_0f_frames.png)

The frame sequence visibly contains the flag-man/start presentation and the smaller later states used by the same race-presentation object. The complete bank is retained here as visual evidence rather than reducing it to a guessed textual animation description.

## Other identified race-object banks

The following identities are already useful enough to retain even though not every internal animation phase has been named:

| ID | Frames | Established interpretation |
| --- | ---: | --- |
| `$06` | 64 | car damage/debris effects |
| `$07` | 11 | damaged-car smoke plume |
| `$0A` | 33 | high-damage car-on-fire overlay |
| `$0B` | 26 | out-of-fuel overlay |
| `$0D` | 17 | speedometer |
| `$0E` | 6 | speedometer / pit-status overlay |

Resources `$09` and `$0C` remain intentionally unnamed until their consumers or in-game identity are proved. They are listed only on [[Further Investigation]] rather than being given speculative labels here.

Their decoded review contact sheets have **not yet been produced**. The next graphics task is to render correctly coloured zero-based sheets for `$09` (56 frames) and `$0C` (25 frames) from the original resource data for project-owner visual identification before assigning names.

## Settled findings that should not be re-researched

Unless new runtime/source evidence directly contradicts them, treat the following as established:

```text
$38      actual racing-car bank
$10/$11  driver/face banks, not cars
$05      four 76-frame pit-crew families with two 6-frame accident sequences
$08      four 16-frame PIT-board families: +0..7 male, +8..15 female
$0F      flag man / starting-gun bank
+$1B     female-driver presentation flag used by $08 selection
```

Future work should start from these mappings rather than repeating resource-location, palette or frame-family identification.
