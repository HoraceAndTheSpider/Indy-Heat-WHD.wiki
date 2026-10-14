# Race Presentation and Graphics Resources

Updated: 6 October 2026

This page is the canonical reverse-engineering reference for Indy Heat race and presentation graphics. It records resource identities, binary layouts, palettes, frame ranges and the selectors used by the original game so that later work does not need to re-extract or re-identify the same data.

See also [[Race, Car and Pit Runtime Structures]] for the live structures that select these graphics, and [[Further Investigation]] for the small set of identities or consumer semantics that remain unresolved.

## Race graphic resource catalogue

Current established meanings:

| ID | Interpretation | Frames | Current confidence / notes |
| --- | --- | ---: | --- |
| `$05` | Pit crew | 304 | established; four 76-frame colour families |
| `$06` | Car damage/debris effects | 64 | strong data/visual evidence |
| `$07` | Smoke, including native Turbo-use spawn | 11 | `$A99E->$B520` original producer proven; additional smoke contexts may exist |
| `$08` | PIT-board attendants | 64 | established; four 16-frame colour families |
| `$09` | Grass / gravel tyre spray | 56 | established; eight directional seven-frame groups, generated from tyre-contact processing on slowdown surfaces |
| `$0A` | High-damage car-on-fire overlay | 33 | user-confirmed in game |
| `$0B` | Out-of-fuel overlay | 26 | user-confirmed in game; primary out-of-fuel presentation bank |
| `$0C` | Out-of-fuel smoke / effect bank | 25 | project-owner confirmed; companion effect bank to `$0B` |
| `$0D` | Speedometer | 17 | user-confirmed in game |
| `$0E` | PIT notice boards / HUD refresh | 6 | established; frames 0..2 are CAR OK / PIT NOW! / GAS'N CAR notices, frames 3..5 are solid refresh blocks |
| `$0F` | Flag man / starting gun | 36 | established |
| `$10` | Driver / face presentation bank A | 44 | established; five planes |
| `$11` | Driver / face presentation bank B | 44 | established; five planes; corresponding opposite-facing companion to `$10` |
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

`$10` and `$11` are corresponding opposite-facing presentation portraits for the same 44 driver IDs. Most pairs are exact horizontal mirrors. A small number are hand-redrawn on the opposite-facing bank to accommodate the artwork rather than being mechanically mirrored; they remain directly comparable paired portraits and do not represent a separate driver state.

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
source 1        shared black tyre/detail pixels
source 2..3     selected body-colour shades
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

Each contains exactly 32 rotations. The contact sheet below shows actual decoded `$38` frames in the verified race palette; every fourth rotation is shown from each normal band, followed by the four established colour selections. The corrected decode preserves the shared black tyre/detail pixels.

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

### Original normal-car selector

The original-game selector is now traced directly. The main car update path calls the selector at runtime `$AB24` from `$A728`. In the ordinary race-camera path it operates on these live car-object fields:

```text
car+$218.w  projected screen Y used for perspective
car+$21E.w  selected `$38` frame index
car+$272.b  heading byte used for normal rotation
```

The effective code is:

```text
frame = (((car+$272.b + 4) & $FF) >> 3) + 40

if car+$218.w >= $38:
    frame += 112
if car+$218.w >= $7E:
    frame += 112

car+$21E.w = frame
```

This proves that the ordinary car handler selects only `40..71`, `152..183` or `264..295`. The two remaining 40-frame ranges in each perspective block (`+0..39` and `+72..111`) are **not** a small offset or alternate branch inside the normal heading selector. They belong to alternate car-representation/animation state paths which bypass or replace this normal frame choice. Static appearance alone can therefore look like an ordinary car at another angle even when the frame belongs to a special state.

The exact state-to-range mapping for those two 40-frame groups remains the only open `$38` classification. Collision/bump/spin/recovery use is plausible from their appearance and separation from the normal selector, but is not yet labelled as code-proven.

The following neutral review sheet samples matching relative slots across far/middle/near perspectives from both non-normal ranges. It is an identification aid only; no gameplay labels are baked into the image.

![Representative non-normal $38 far/middle/near triplets](images/cars_38_non_normal_sample_triplets.png)

### Car colour selection

Colour is independent of the 32-way rotation/perspective frame:

```text
0  red
1  grey/white
2  yellow
3  blue
```

The two-plane sprite supplies source values `0..3`. Source `0` is transparent. Source `1` is the shared black tyre/detail colour and must remain race-palette index `1` (`$000`). Only source values `2` and `3` use the selected player body-colour family. The corresponding family bases used by the renderer are:

```text
red         28   ; source 2/3 -> palette 30/31
grey/white   4   ; source 2/3 -> palette 6/7
yellow      20   ; source 2/3 -> palette 22/23
blue        12   ; source 2/3 -> palette 14/15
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


## `$0E` PIT notice boards / HUD refresh

Resource `$0E` contains six generic BOB frames. Their practical meanings are now settled from the in-game presentation:

```text
frame 0  CAR OK      ; pitting not required
frame 1  PIT NOW!    ; fuel/damage condition requires a pit stop
frame 2  GAS'N CAR   ; car is in the pits being serviced
frame 3  solid red refresh block
frame 4  solid grey refresh block
frame 5  solid blue refresh block
```

The three solid-colour frames are presentation refresh/fill objects used with the HUD rather than separate gameplay messages. The decoded sheet is retained as visual evidence.

![Decoded resource $0E frames](images/resource_0e_speedometer_pit_status.png)

## `$0F` flag man / starting-gun bank

`$0F` is a **36-frame** generic four-plane BOB bank. The complete decoded bank is shown below with its original zero-based frame numbers.

![Actual decoded flag-man / starting-gun frames from resource $0F](images/flag_man_0f_frames.png)

The frame sequence visibly contains the flag-man/start presentation and the smaller later states used by the same race-presentation object. The complete bank is retained here as visual evidence rather than reducing it to a guessed textual animation description.

## `$09` grass / gravel tyre spray

Resource `$09` is now identified as the small tyre-spray effect generated while a car runs over the two slowdown surfaces:

```text
Surface class 2  Slowdown A - Grass
Surface class 3  Slowdown B - Gravel Trap
```

The 56 frames are not one long animation. Runtime selection divides the bank into eight directional groups of seven frames:

```text
direction  = ((heading + $10) & $FF) >> 5
firstFrame = direction * 7
frames     = firstFrame .. firstFrame+6
```

The trigger sits in the car's tyre/wheel contact processing. The four contact structures are the four wheel/tyre contact points; the effect is emitted periodically while the relevant tyre contact is on Grass or Gravel Trap. This matches the practical in-game behaviour, including the grass circuit edge and top gravel trap on Illinois.

![Decoded resource $09 grass / gravel tyre-spray frames](images/resource_09_grass_gravel_tyre_spray.png)

## `$0B/$0C` out-of-fuel presentation

The out-of-fuel presentation uses two related generic BOB banks. `$0B` is the established primary out-of-fuel overlay and `$0C` is the companion smoke/effect bank. The latter had drifted back to an unresolved label in an earlier Wiki revision; project-owner visual confirmation restores the settled interpretation.

![Decoded resource $0C out-of-fuel smoke/effect frames](images/resource_0c_out_of_fuel_smoke.png)

## Other identified race-object banks

The following identities are already useful enough to retain even though not every internal animation phase has been named:

| ID | Frames | Established interpretation |
| --- | ---: | --- |
| `$06` | 64 | car damage/debris effects |
| `$07` | 11 | damaged-car smoke plume |
| `$0A` | 33 | high-damage car-on-fire overlay |
| `$0D` | 17 | speedometer |
| `$0E` | 6 | speedometer / pit-status overlay |

## Original graphical-effect producers and native event lifecycle (13 October 2026)

Earlier palette, frame and BOB-format identifications on this page remain valid. The following are *source-proven task-producing callsites*, not yet a promise that Pass 58 renders the original effects. The detailed original instruction windows and source hashes are retained in [[Stage 3B - Original Race Effects and Event Tasks]].

| Bank / event | Retail production path | Original event context and presentation boundary |
|---|---|---|
| `$05` pit crew | `$A640 -> $B1A8`, direct `$C790` allocation | crew gfx descriptor `$42C4`; service owner pointer `event+$232` |
| `$06` collision debris | `$ACA8 -> $B4A0` via `$C780` | graphic descriptor `$42A0`; impact/cooldown producer, reachable from original wall and opponent collision branches; not wall-exclusive |
| `$07` smoke | `$A99E -> $B520` via `$C780` | `$42D0` bank 07 descriptor is **directly Turbo-linked**; not exclusively a damage-smoke identifier |
| `$08` warning attendant | `$ACE4 -> $B33E` | `$427C` attendant producer, distinct from `$0E` status notice boards |
| `$09` grass/gravel spray | `$AFA4 -> $B4F0`, selector `$B4FE` | `$4288` rough-contact effect, subject to speed/pit gate |
| `$0A` fire | severe damage `$AC44 -> $B3EA` | `$4294` fire descriptor, original damage-reserve producer |
| `$0B` overlay | severe damage `$AC38 -> $B534` | `$42B8` task in this native path; visual out-of-fuel identity does not prove an exclusive fuel-only caller |
| `$0C` related smoke/fuel effect | `$B52A` selector identified | independent origin/production and exact `$0B/$0C` interplay require further runtime proof |
| `$0E` HUD/PIT notice | descriptor `$4390` established | complete native status/notice trigger and animation timing still need integration |
| `$38` car art | normal `$AB24` car rotation selector established | two extra 40-frame families per 112-frame perspective block need source-proven selection; do **not** call both 'shake' |

The shared original `$C780` routine wraps `$C790/$C7BE` event allocation. `$C790` records the event code entry, requests a new **`$244`-byte coroutine context**, and yields through `$CD0C` and retries when allocation fails. `$C780` additionally copies spawning-car projected X/Y (`car+$216/+$218`) into the event's screen-position slots; many callers set `event+$232.l = A5` as the owner. These allocations are **not** the four `$31A` car contexts, and cannot be replaced with synchronous host draws without altering the original lifecycle. Preserve the original event frame timing, owner association, task retirement and original graphics descriptor selection in later bounded passes.

The original warning `$ACE4` and pit-crew `$A640` pathways have dependencies on event admission/scheduler state, so owner-tested fuel depletion or physical pit commitment is **not** evidence that attendant/crew animations are working. Do not create independent host animations or assert original screen effects without observing their native tasks.

## Settled findings that should not be re-researched

Unless new runtime/source evidence directly contradicts them, treat the following as established:

```text
$38      actual racing-car bank
$10/$11  driver/face banks, not cars
$05      four 76-frame pit-crew families with two 6-frame accident sequences
$08      four 16-frame PIT-board families: +0..7 male, +8..15 female
$09      grass / gravel tyre-spray bank; 8 directions x 7 frames
$0B/$0C out-of-fuel overlay + companion smoke/effect banks
$0F      flag man / starting-gun bank
+$1B     female-driver presentation flag used by $08 selection
```

Future work should start from these mappings rather than repeating resource-location, palette or frame-family identification.
