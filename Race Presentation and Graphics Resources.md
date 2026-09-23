# Race Presentation and Graphics Resources

Updated: 23 September 2026

This page is the canonical graphics/resource mapping. It deliberately records frame ranges, palettes and decoder layouts in enough detail that future editor work does not need to rediscover them from `Disk.1`.

See also [[Race, Car and Pit Runtime Structures]] for the runtime fields that select these graphics and [[Further Investigation]] for the small number of identities/consumer semantics that remain unresolved.

## Race graphic resource catalogue

Current established meanings:

| ID | Interpretation | Current confidence / notes |
| --- | --- | --- |
| `$05` | Pit crew | established; 304 frames, four 76-frame colour families |
| `$06` | Damage/debris | strong data/visual evidence |
| `$07` | Damaged-car smoke plume | strong data/visual evidence |
| `$08` | PIT-board attendants | established; 64 frames, four 16-frame colour families |
| `$09` | unresolved race-object bank | unresolved; tracked only on [[Further Investigation]] |
| `$0A` | High-damage car-on-fire overlay | user-confirmed identity |
| `$0B` | Out-of-fuel overlay | user-confirmed identity |
| `$0C` | unresolved race-object bank | unresolved; tracked only on [[Further Investigation]] |
| `$0D` | Speedometer | user-confirmed identity |
| `$0E` | Speedometer / pit-status graphics | user-confirmed association |
| `$0F` | Flag man / starting gun | established |
| `$10` | Driver / face presentation bank A | established; 44 BOBs, five planes |
| `$11` | Driver / face presentation bank B | established; 44 BOBs, five planes; mostly mirrored companion to `$10` |
| `$38` | Racing cars | established; 336 descriptor-driven two-plane frames |

The earlier v0.102 editor label that described `$10/$11` as car banks is incorrect. **Do not preserve or reintroduce that interpretation.**

## Generic race-object BOB format

Resources such as `$05`, `$08`, `$0F`, `$10` and `$11` use the decoder format now implemented in `app/indyheat_race_graphics.js`.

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

Payload sizing:

```text
rowBytes   = ceil(width / 16) * 2
planeBytes = rowBytes * height
frameBytes = 12 + (planeBytes * planes)
```

Transparency is tested in **source-index space before any display-palette remapping**.

Four-plane race objects use the established display-bank remap:

```text
display index = source + 4 * ((source >> 2) + 1)
```

Five-plane presentation objects (`$10/$11`) use their source index directly with the Gasoline Alley presentation palette.

## Palette reference

The Backdrop/race and Gasoline Alley/presentation palettes are different and must not be interchanged.

![Race and presentation palette reference](images/palette_reference.png)

### Verified 32-colour race/circuit palette

```text
888 000 FDC FFF 333 666 999 CCC
954 F81 FA6 FFA 449 77B 66C 88F
AAF CCF F99 FCA C74 CB2 C90 DD0
080 1B0 6D0 9F0 900 C00 B33 F00
```

Useful four-shade Backdrop families:

```text
4..7    grey
12..15  blue
20..23  yellow
24..27  green
28..31  red
```

Index 0 is also a common dark/base circuit colour and is one of the Auto Foreground road candidates.

### Gasoline Alley / presentation palette

The driver/face banks and MiniMap/presentation work use:

```text
000 EB9 D95 FFF 900 B33 C00 F00
4C4 EA1 292 C82 444 666 888 AAA
731 EA8 510 FDB 01B 14C 36C 48D
FFA 5AF F99 F81 954 C74 C90 ED2
```

This is the palette exported by `PRESENTATION_PALETTE_WORDS` in `app/circuit-package.js`.

## `$10/$11` driver / face banks

Both resources decompress to **10,518 bytes** and parse strictly to **44 frames**.

Established frame properties:

```text
frame count                 44
planes                       5
transparent source index     8
indices                      0..43
palette                      Gasoline Alley / presentation palette
```

A clean contact sheet from the current master `Disk.1` is included below. `$10` and `$11` are displayed side-by-side for each ID.

![Driver and face banks 00-43](images/driver_faces_00_43.png)

### Relationship between `$10` and `$11`

For **38 of the 44 IDs**, `$11` is an exact horizontal pixel mirror of `$10`.

The six exceptions are:

```text
04 05 13 15 26 37
```

The following research sheet marks those exceptions and the separate `$1B` code lookup discussed on [[Race, Car and Pit Runtime Structures]].

![Annotated driver face banks](images/driver_faces_00_43_annotated.png)

Legend used on the annotated sheet:

```text
L        code lookup gives driver/car +$1B = 1
F?       earlier tentative visual female identification
≠ mirror $11 differs from a simple horizontal mirror of $10
```

The `F?` marks are retained only as research annotation; they are not the canonical driver-sex table. The exact consumer-state distinction between the two banks, especially the six non-mirror cases, remains on [[Further Investigation]].

## `$38` racing-car graphics

Resource `$38` is the actual racing-car bank.

Established data facts:

```text
resource decompressed size   $32A8 = 12,968 bytes
frame descriptors            main image +$2D30
frame descriptor size        4 bytes
frames                       336 drawable + zero sentinel
```

Descriptor layout:

```text
+0.b  width        (1..16 in the current bank)
+1.b  height
+2.b  signed X origin
+3.b  signed Y origin
```

Every frame is a compact two-plane object no wider than 16 pixels. The resource carries no per-frame BOB header: descriptor `height` determines the data consumed.

```text
bytes per row   4      ; 2 bytes × 2 planes
frame bytes     height * 4
transparent     source colour 0
```

Walking all 336 descriptors and consuming `height * 4` bytes per frame reaches **exactly `$32A8`**, then the main-image descriptor table contains the zero sentinel.

### Perspective blocks and normal driving rotations

The complete bank consists of three 112-frame perspective blocks:

```text
far       frames   0..111
middle    frames 112..223
near      frames 224..335
```

The normal driving rotation bands are:

```text
far       40..71
middle   152..183
near     264..295
```

Each is exactly 32 rotations.

![Resource $38 frame range map](images/car38_frame_map.png)

Retail rotation selection is:

```text
rotation = ((heading + 4) & $FF) >> 3
```

This yields 32 steps around the byte-angle circle.

Perspective is chosen from projected screen Y:

```text
screen Y < $38   -> far
screen Y < $7E   -> middle
otherwise        -> near
```

The remaining 80 frames in each 112-frame perspective block are real `$38` data but their precise gameplay identities are not yet classified; that classification is kept only on [[Further Investigation]].

### Player/car colour selection

Car colour is selected separately from the 32-way rotation/perspective frame:

```text
0  red
1  grey/white
2  yellow
3  blue
```

The compact two-plane car provides source values 0..3, with 0 transparent and 1..3 mapped into the relevant three visible shades of the selected race-palette family.

For editor preview purposes the established race-palette family bases are:

```text
red         28
white/grey   4
yellow      20
blue        12
```

Normal route-driving previews should therefore select `$38` perspective/rotation from projected position/heading and apply the player colour separately. **Recovery `+3` direction bytes are not the normal driving-direction source.**

## `$05` pit-crew bank

`$05` contains **304 frames**: four 76-frame colour families.

Colour-family order:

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

![Pit graphics frame family map](images/pit_graphics_frame_map.png)

User visual confirmation established:

```text
64..69  hit left -> right
69      final chalk-outline image for that direction
70..75  hit right -> left
75      final chalk-outline image for that direction
```

The equivalent chalk endpoints repeat at `145/151`, `221/227` and `297/303` for the other colour families.

The two six-frame accident sequences are separate from ordinary 32-frame pit animation and should not be treated as extra normal animation frames.

## `$08` PIT-board attendants

`$08` contains **64 frames**: four 16-frame colour families in the same colour order as `$05`.

```text
Red          0..15
Grey/white  16..31
Yellow      32..47
Blue        48..63
```

Inside each family:

```text
+0..+7   male PIT-board attendant
+8..+15  female PIT-board attendant
```

User visual confirmation established the male/female artwork split. Runtime selection of `+8` is controlled by driver/car state rather than a circuit/pit parameter; see [[Race, Car and Pit Runtime Structures]].

## Circuit Backdrop palette and extracted editor brushes

The 320×256 circuit Backdrop uses the verified 32-colour indexed race palette shown above.

Current extracted fixed HUD artwork is stored as external IHBR files rather than embedded JavaScript:

- `HUD_Red.ihbrush`
- `HUD_White.ihbrush`
- `HUD_Blue.ihbrush`

Retail Backdrop top-left positions:

| Brush | X | Y |
| --- | ---: | ---: |
| Red | 8 | 212 |
| White | 112 | 212 |
| Blue | 216 | 212 |

The source brushes are 97×28 pixels. Editor transparency metadata must not be confused with a claim about the game's own transparency rules.

The red arrow artwork is circuit-direction-specific; the supplied extracted red artwork is retained as-is rather than automatically mirrored by fixed-placement metadata.

## Lap Tower

`LapTower.ihbrush` is an external IHBR catalogue file.

The current editor metadata associates it with a Foreground effect. Runtime/editor testing established the required Foreground polarity for the Lap Tower placement as value **0**, not 1.

## Foreground, Surface and occlusion

Foreground is a one-bit 320×256 mask associated with the circuit Backdrop. Surface is a separate 160×112 classification grid.

Current Surface classes:

```text
0  Normal
1  Edge
2  Slowdown A
3  Slowdown B
```

Foreground and Surface should not be inferred generically from Backdrop colour during normal brush placement. A brush definition may explicitly declare Foreground/Surface behaviour.

Auto Foreground is a separate circuit-analysis aid. It uses track-colour areas plus waypoint geometry and is not a generic colour-to-mask rule.

## Maps and MiniMap

Regional championship maps and the small circuit MiniMap are presentation assets separate from the full 320×256 Backdrop.

The custom runtime replaces the selected circuit's MiniMap and name rather than displaying the retail host presentation.

Editor MiniMap drawing shares generic brush primitives with Backdrop but uses its own presentation palette and resource encoding.
