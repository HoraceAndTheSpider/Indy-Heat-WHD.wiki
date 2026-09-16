# Race Presentation and Graphics Resources

This page documents graphics used during a race: the shared race palette, BOB/race-object banks, authentic racing cars, flagman and currently identified status/pit graphics.

For positions and race setup see [[Race, Car and Pit Runtime Structures]]. For car movement/route data see [[Waypoint, AI and Car Behaviour]].

## Rendering model

Race presentation uses planar bitmap objects/BOBs and the blitter path rather than treating all moving elements as Amiga hardware sprites.

### Standard headered race-object format

Resources `$05–$0F` use a common self-describing object stream. Each frame begins with a 12-byte big-endian header:

| Offset | Size | Meaning |
|---:|---:|---|
| `+$00` | word | width in pixels |
| `+$02` | word | height in pixels |
| `+$04` | word | horizontal origin/alignment |
| `+$06` | word | vertical origin/alignment |
| `+$08` | word | transparent **source-colour index** |
| `+$0A` | word | plane count |

Rows are word padded:

```text
row_bytes = ceil(width / 16) * 2
```

Pixel payload is **plane-major**: all rows of plane 0, then all rows of plane 1, and so on. The origin words should be retained as signed 16-bit values.

For four-plane records, transparency is tested in source-colour space first. An opaque source pixel `s` maps to the five-plane race-display index:

```text
display = s + 4*((s >> 2) + 1)
```

Equivalent groups are:

```text
source  0–3   -> display  4–7
source  4–7   -> display 12–15
source  8–11  -> display 20–23
source 12–15  -> display 28–31
```

Five-plane records already contain the final display index `0–31`.

These rules are established and should not be re-inferred from screenshots.

## Racing palette

The verified 32-colour race palette is present in the decompressed main image at main offset `$5534` in the current retail build. Its Amiga `$0RGB` words are:

```text
888 000 FDC FFF 333 666 999 CCC
954 F81 FA6 FFA 449 77B 66C 88F
AAF CCF F99 FCA C74 CB2 C90 DD0
080 1B0 6D0 9F0 900 C00 B33 F00
```

The original Illinois `r1.iff` CMAP is the external rendering ground truth which first validated the palette.

## Race-object banks `$05–$0F`

Current strict whole-bank frame counts and semantic status:

| Resource | Frames | Current role | Confidence |
|---:|---:|---|---|
| `$05` | 304 | pit crew | established |
| `$06` | 64 | car damage/debris effects | strong data/visual evidence |
| `$07` | 11 | damaged-car smoke plume | strong; exact consumer linkage still being completed |
| `$08` | 64 | PIT-board attendants | established |
| `$09` | 56 | unresolved race-object bank | open |
| `$0A` | 33 | high-damage car-on-fire overlay | user-confirmed in-game identity |
| `$0B` | 26 | out-of-fuel overlay | user-confirmed association |
| `$0C` | 25 | unresolved race-object bank | open |
| `$0D` | 17 | speedometer | user-confirmed in-game identity |
| `$0E` | 6 | speedometer / pit-status overlay | user-confirmed association; exact restoration/state role incomplete |
| `$0F` | 36 | flagman / starting gun | established |

Do not identify the unresolved banks solely from frame count or loose visual resemblance.

Resource `$05` is organised as four colour families of 76 frames. The last 12 frames within each family are the previously identified run-over/death/chalk-outline aftermath sequence.


## Flagman ground truth

The user-supplied original `FlagMan.iff` established an exact renderer check. Resource `$0F`, frame 26 matches the supplied IFF at the proved placement/origin relationship.

Frame 26 metadata:

```text
stored width        10
stored height       5
x origin            5
y origin            4
planes              4
transparent source  4
```

The displayed object is reconstructed through the established race-object mapping above.

The race record's `+$5C.w/+$5E.w` fields provide the screen position used by Race-mode placement.

## Authentic racing cars — resource `$38`

Resource `$38` is the normal in-race car graphics bank. It is **not** encoded with the standard 12-byte BOB header above, which is why early generic-header scans did not identify it.

### Load and metadata path

Race initialisation around main `+$362A` / runtime `$462A` explicitly loads resource `$38`.

Frame metadata is held separately in the decompressed main:

```text
metadata table  main +$2D30 / runtime $3D30
record size     4 bytes
records         337
drawable        336
final record    all-zero sentinel
```

Each metadata record is:

```text
+0.b  width
+1.b  height
+2.b  X origin
+3.b  Y origin
```

### Pixel format

Every drawable frame is at most 16 pixels wide and uses two source bitplanes with one 16-bit word per row per plane:

```text
frame bytes = height * 4

plane 0 = height * 2 bytes
plane 1 = height * 2 bytes
```

The 336 drawable records consume exactly `$32A8` bytes, exactly matching the decompressed resource size. The runtime loader creates the required mask/transparency information from the two source planes.

### Heading and perspective selection

The normal-car selector at main `+$9B22` / runtime `$AB22` reduces the 8-bit heading to 32 directions:

```text
direction = ((heading + 4) & $FF) >> 3
```

The game chooses one of three hand-drawn perspective/size bands from **screen Y**, not velocity:

| Screen Y | Normal-car frames |
|---|---:|
| `Y < $38` | 40–71 |
| `$38 <= Y < $7E` | 152–183 |
| `Y >= $7E` | 264–295 |

The bands are exactly 112 frames apart. Each 112-frame band is organised as:

```text
local  0..39
local 40..71   normal 32-direction rotating car
local 72..111
```

The outer 40+40 frames are additional car states whose exact gameplay selectors remain unnamed until their consumers are traced.

### Runtime recolouring

The two source planes yield source values 0–3. The runtime combines them with upper display-palette bits so one source bank produces all four car colours:

```text
source 0 -> transparent
source 1 -> display $01 (black tyres/dark outline)
source 2 -> selected colour group + 2
source 3 -> selected colour group + 3
```

The colour-control table at main `+$36FC` contains twelve blitter-control words: three upper display planes × four car selectors. The resulting visible colour sets are:

| Car selector | Colour family | Display indices |
|---:|---|---|
| 0 | red | `$01,$1E,$1F` |
| 1 | grey | `$01,$06,$07` |
| 2 | ochre/yellow | `$01,$16,$17` |
| 3 | blue | `$01,$0E,$0F` |

Decode `$38` once and apply this recolouring at render time; do not create four independent extracted car banks.

### Editor implication

The current Race-mode editor still draws custom `drawCarFootprint()` polygons for grid and pit cars. Those are temporary positional markers, not authentic game graphics.

Finished Race mode should:

1. decode `$38` and its external metadata table;
2. select the perspective band from projected screen Y;
3. map heading to one of 32 directions;
4. apply the real car recolour rule;
5. draw the authentic frame at the derived grid/pit position;
6. retain foreground/occlusion interaction where appropriate.

## Pit crew and PIT board

Resource `$05` supplies pit-crew graphics and `$08` supplies PIT-board attendants/presentation. The pit record contains both world/service coordinates and direct screen coordinates; these two coordinate classes should not be conflated.

The editor currently uses a proved `$05` frame as a positional preview and `$08` for the pit board. Exact animation-state selection can be refined independently of the position editor.


### Common graphics descriptors

Many common race-object banks have compact 12-byte runtime descriptors beginning around main `+$3270`:

```text
+0.l  loaded/runtime graphics pointer
+4.w  frame count
+6.l  resource-directory reference
+A.w  options/flags
```

Useful proved examples:

| Main descriptor | Runtime | Resource | Frames |
|---:|---:|---:|---:|
| `+$327C` | `$427C` | `$08` PIT-board attendants | 64 |
| `+$32C4` | `$42C4` | `$05` pit crew | 304 |
| `+$32DC` | `$42DC` | `$15` glyph bank | 48 |
| `+$3384` | `$4384` | `$0D` speedometer | 17 |
| `+$3390` | `$4390` | `$0E` speedometer/pit status | 6 |
| `+$339C` | `$439C` | `$0F` flagman | 36 |

The editor does not need to emulate this descriptor system merely to render resources; the table is primarily useful when tracing in-game consumers.

## Damage, fire, smoke and out-of-fuel overlays

The current graphics work identifies:

- `$06` — damage/debris effects;
- `$07` — damaged-car smoke plume;
- `$0A` — high-damage car-on-fire overlay;
- `$0B` — out-of-fuel overlay.

These are overlays/effects associated with the car state rather than the normal base racing-car frame bank.

## Speedometer / status graphics

Resource `$0D` is the speedometer bank; `$0E` is associated with speedometer/pit-status presentation.

This proves the graphic source, but **does not yet prove the per-track screen anchor(s) or all update/state semantics**.

## Total-laps mini-display — traced

The retail race HUD does **not** render an arbitrary numeric total from a font. It selects one of five pre-drawn graphics from resource `$00`.

Resource `$00` contains five 9×5 five-plane frames representing retail totals:

```text
frame 0 = 8
frame 1 = 9
frame 2 = 10
frame 3 = 11
frame 4 = 12
```

The draw path reads the active race record's `+$28.w` lap count and uses a small lookup table. Retail values 8–12 select the five frames above. Values below the retail range fall back to the same terminal frame used for 12; values outside the expected table are not safe to rely on.

This explains the runtime playlist test where lowering the actual race to fewer laps worked but the small total-laps graphic did not change correctly.

The per-track position is supplied by:

```text
race+$24.w   X anchor
race+$26.w   Y anchor
```

The final custom system therefore needs two separate concepts:

- event lap count / optional playlist override;
- a renderer capable of displaying that arbitrary value at the track-local `+$24/+26` anchor.

Until that renderer is replaced, playlist lap overrides should be treated as gameplay-proven but presentation-limited.


Resource `$15` is a 48-frame alphanumeric/HUD/shop glyph bank and includes established decimal digit glyphs. It is a plausible source for an authentic arbitrary-total replacement renderer, but the final number-to-frame implementation still needs to be chosen and tested rather than assumed from appearance alone.

## Gasoline Alley circuit preview

The small circuit image shown before a race is track-specific.

Each retail track uses a separate one-frame preview resource with the established shape:

```text
78 × 51 pixels
5 bitplanes
one frame
resource length $0A02
```

Current physical Track-ID mapping:

| Track | Preview resource |
|---:|---:|
| 01 Illinois | `$1B` |
| 02 New Jersey | `$1D` |
| 03 West Canada | `$18` |
| 04 South California | `$19` |
| 05 East Canada | `$1E` |
| 06 Indianapolis | `$22` |
| 07 Michigan | `$1A` |
| 08 Colorado | `$21` |
| 09 North California | `$20` |
| 10 Kentucky | `$1F` |

`race+$46.l` points through the graphics descriptor used by the Gasoline Alley draw path.

Runtime playlist testing confirms that the preview follows the selected physical track when event records are remapped.

### Custom-track requirement

Every Track 11+ package should therefore provide:

```text
trackNN_preview.bin
```

The editor should generate a first-pass 78×51 preview automatically from the 320×256 background, using the established game palette, while also allowing manual replacement/cleanup.

## Gasoline Alley map and dynamic arrow

The retail North America map and the moving arrow are separate graphics.

The relevant retail map artwork is in resource `$16`; the Gasoline Alley map frame occupies a 78×47 five-plane slot. Resource `$17` supplies four arrow orientations.

The selected track supplies:

```text
race+$4A.w   marker X
race+$4C.w   marker Y
race+$4E.w   arrow frame/direction 0..3
```

The reverse-playlist runtime test visibly moved the map arrow with Kentucky and then North California, confirming these fields travel with the physical track.

## Regional map set for custom tracks — design

The retail North America artwork contains static location dots/marks. The custom system should use a **clean** North America base with those static markers removed so the dynamic arrow is the only current-location indicator.

The planned common regional-map set is:

```text
North America
South America
Europe
Asia
Africa
World
```

All should initially target the same 78×47 five-plane display slot and established palette so the existing Gasoline Alley layout can be retained.

Regional maps are shared support assets, not duplicated into every track package. A custom track's setup should contain a region-map ID plus marker X/Y/orientation and a marker-visible flag.

The core custom-support installation should ship the full regional map set. When custom mode is enabled, WHDLoad should validate the required common assets early rather than fail part-way through a championship.

A World map is particularly useful for mixed-continent playlists. Because the arrow is already independently positioned, it can remain dynamic rather than being baked into each map image.

## Speedometer / timer positioning — still open

Resource `$0D` is the speedometer bank and `$0E` is associated with speedometer/pit-status presentation, but the remaining per-track speed/timer anchor fields are not yet sufficiently proved.

Do not infer them merely from nearby unlabelled race-record words. Once traced, they belong in the reusable `trackNN_setup.bin` alongside the already proved total-laps anchor and map marker.

## Front-end full-screen resources

Three `$C800` resources which were once considered possible graphics atlases are now identified as front-end screens, not racing-car data:

| Resource | Screen |
|---:|---|
| `$02` | title screen |
| `$03` | credits screen |
| `$04` | Gasoline Alley / shop / garage |

They require their own correct front-end palette treatment if rendered. They are unrelated to the `$38` in-race car bank.

## Editor graphics extraction policy

The editor should derive required commercial artwork transiently from the user's original `Disk.1` rather than ship pre-ripped PNG assets:

```text
Disk.1
  -> makeDiskModel()
  -> decrunch main/resources
  -> read verified race palette
  -> standard BOB decoder for $05-$0F/$15/etc.
  -> special $38 decoder using main+$2D30 metadata
  -> transient canvas/RGBA/ImageBitmap
  -> editor markers/previews
```

`indyheat_race_graphics.js` already covers the verified race palette and standard headered BOB path. Resource `$38` must use its special metadata-driven decoder rather than being forced through the standard frame-header parser.

Review PNGs/IFFs are validation artefacts only; the finished editor should not depend on them.

## Foreground/occlusion interaction

Resource base+1 is a full-resolution one-bit foreground mask used by the drawing path around the car/BOB rendering routines. It enables moving objects to be masked by foreground scenery such as bridges and gantries.

This is separate from the +2 collision/surface map. A bridge can therefore affect visual layering without necessarily being a collision boundary, and vice versa.
