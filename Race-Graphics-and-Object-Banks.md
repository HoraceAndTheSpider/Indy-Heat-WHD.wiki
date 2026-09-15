# Race Graphics and Object Banks

This page documents the common race graphics formats and the identified graphics banks that the circuit editor can decode directly from the user's original `Disk.1`.

The editor should treat the disk image as the source of the graphics. Extracted PNGs and other commercial game assets should not be required or committed to the repository.

## Common race palette

The verified 32-colour race palette is stored in the decrunched main image at main `+$5534`.

```text
index  $RGB
00     $888
01     $000
02     $FDC
03     $FFF
04     $333
05     $666
06     $999
07     $CCC
08     $954
09     $F81
0A     $FA6
0B     $FFA
0C     $449
0D     $77B
0E     $66C
0F     $88F
10     $AAF
11     $CCF
12     $F99
13     $FCA
14     $C74
15     $CB2
16     $C90
17     $DD0
18     $080
19     $1B0
1A     $6D0
1B     $9F0
1C     $900
1D     $C00
1E     $B33
1F     $F00
```

These values are Amiga 12-bit `$0RGB` colour words.

## Standard headered race-object BOB format

Most common in-race object banks use the now-proven headered format.

Each frame begins with a 12-byte header:

| Offset | Size | Meaning |
|---:|---:|---|
| `+$00` | word | width in pixels |
| `+$02` | word | height in pixels |
| `+$04` | word | signed X origin |
| `+$06` | word | signed Y origin |
| `+$08` | word | transparent **source** colour index |
| `+$0A` | word | source bitplane count |

Rows are word padded:

```text
rowBytes = ceil(width / 16) * 2
planeBytes = rowBytes * height
```

Pixel data is plane-major:

```text
all rows of plane 0
all rows of plane 1
...
```

Transparency must be tested against the source colour index **before** palette remapping.

The user-supplied `FlagMan.iff` established the renderer ground truth: resource `$0F`, frame 26 matches the reference exactly at the proved origin when decoded using this format.

## Four-plane source to five-plane display mapping

Four-plane race-object graphics do not map directly to display colours 0–15.

The proven source-to-display mapping is:

```text
source  0..3   -> display  4..7
source  4..7   -> display 12..15
source  8..11  -> display 20..23
source 12..15  -> display 28..31
```

Equivalently:

```text
display = source + 4 * ((source >> 2) + 1)
```

Five-plane source frames use their source colour index directly.

## Identified common race-object resources

The current identification table is:

| Resource | Identification | Status / notes |
|---:|---|---|
| `$05` | pit crew, including injured-pit-crew animation | established |
| `$06` | car damage/debris effects | established visually/data-consistent |
| `$07` | smoke plume associated with car state | graphics established; exact consumer/state naming should remain cautious |
| `$08` | PIT-board attendants | established and consumer/placement traced |
| `$09` | unresolved race-object bank | unresolved |
| `$0A` | car-on-fire / high-damage overlay | user-confirmed |
| `$0B` | out-of-fuel overlay/family | user-confirmed |
| `$0C` | second out-of-fuel overlay/family | user-confirmed; current source metadata still needs updating |
| `$0D` | speedometer graphics | user-confirmed |
| `$0E` | speedometer/pit-status related graphics | association established; exact restoration/status role not fully named |
| `$0F` | flagman / starting-gun animation | established |
| `$10` | driver/character faces | user-confirmed; mirrored counterpart `$11` |
| `$11` | driver/character faces, mirrored | user-confirmed |
| `$12` | Gasoline Alley / upgrade-shop icons | user-confirmed |
| `$15` | alphanumeric/shop/HUD glyph bank | user-confirmed; includes digit glyphs |
| `$53` | podium trophies | user-confirmed |
| `$54` | podium driver bodies | user-confirmed |
| `$55` | mirrored podium driver bodies | user-confirmed |

The editor implementation should not infer identities from frame count alone. Only established visual matches and/or consumer traces should receive friendly names.

## Resource `$38`: racing cars

Resource `$38` is the normal in-race car graphics bank.

This is code-proven, but it does **not** use the standard 12-byte BOB header format. Earlier header scanning therefore correctly found no BOB headers but incorrectly suggested the resource was non-graphics.

### Load and metadata path

Race initialisation around main `+$362A` / runtime `$462A` explicitly loads resource `$38`.

Its frame metadata is held separately in the main executable:

```text
metadata table:
main     +$2D30
runtime   $3D30

record size: 4 bytes
records:     337
```

Each record is:

| Offset | Size | Meaning |
|---:|---:|---|
| `+0` | byte | width |
| `+1` | byte | height |
| `+2` | byte | X origin |
| `+3` | byte | Y origin |

The 337th record is the all-zero sentinel, leaving 336 drawable frames.

### `$38` pixel format

Every drawable frame is at most 16 pixels wide.

Each frame uses two source bitplanes, with one 16-bit word per row per plane:

```text
frame bytes = height * 4

plane 0 = height * 2 bytes
plane 1 = height * 2 bytes
```

The loader also creates the runtime transparency/mask information from the two source planes.

The 336 drawable records consume exactly:

```text
$32A8 bytes
```

which is exactly the full decompressed size of resource `$38`.

This exact size match is part of the proof that the metadata table and resource belong together.

## Normal car rotations

The normal car selector at main `+$9B22` / runtime `$AB22` converts the 8-bit heading to one of 32 direction buckets:

```text
direction = ((heading + 4) & $FF) >> 3
```

The normal car occupies 32 frames in each of three perspective bands.

| Screen Y | Frames | Meaning |
|---|---:|---|
| `Y < $38` | 40–71 | small / far |
| `$38 <= Y < $7E` | 152–183 | medium |
| `Y >= $7E` | 264–295 | large / near |

The three bands are exactly 112 frames apart.

This means the apparent change in car size down the circuit is not generated scaling. The game chooses one of three hand-drawn sizes according to the car's **screen Y coordinate**.

It is not selected from Y velocity.

## `$38` 112-frame band structure

Each perspective band contains 112 frames:

```text
local  0..39
local 40..71   normal 32-direction rotating car
local 72..111
```

The same 112-frame organisation is repeated at all three perspective sizes.

The outer `40 + 40` frames are clearly additional car-state graphics, but their precise gameplay state selectors should remain unnamed until their consumers are traced. Do not label them as "bumped", "banked" or "spinning" solely from appearance.

## Runtime car recolouring

The `$38` source artwork is only two bitplanes.

Source values are therefore:

```text
0  transparent
1  visible colour 1
2  visible colour 2
3  visible colour 3
```

The game supplies upper display-palette bits during drawing so that the same two-plane artwork can represent four differently coloured cars. The two source bits are **not** simply mapped to three consecutive colours in the selected four-colour bank. The proved mapping is:

```text
source 0 -> transparent
source 1 -> display palette $01 = $000 black (tyres / dark outline)
source 2 -> selected four-colour bank + 2
source 3 -> selected four-colour bank + 3
```

The colour-control table at main `+$36FC` contains twelve blitter control words arranged as three upper display planes × four car selectors. `$0FCA` performs the normal masked source copy; `$0B0A` preserves the destination outside the mask but clears that plane inside it. The resulting three upper palette bits for selectors 0..3 are `111,001,101,011`, selecting four-colour groups 7,1,5,3 respectively. Crucially, those upper bits are copied from source bit 1, so source value 1 leaves all upper bits clear and remains palette index 1 (black).

The resulting visible colour sets are therefore:

| Car selector | Display group | Visible palette indices |
|---:|---|---|
| 0 | red | `$01,$1E,$1F` |
| 1 | grey | `$01,$06,$07` |
| 2 | ochre/yellow | `$01,$16,$17` |
| 3 | blue | `$01,$0E,$0F` |

Source value 0 remains transparent.

For editor rendering, do not create four separate extracted car banks. Decode `$38` once and apply this mapping at render time.

## Common runtime graphics descriptor table

Many common race-object banks are represented at runtime by a compact graphics-descriptor table beginning around main `+$3270`.

The descriptors are 12 bytes and contain, at minimum:

```text
+0.l   runtime/loaded graphics pointer
+4.w   frame count
+6.l   resource-directory reference
+A.w   options/flags
```

Relevant examples are:

| Main descriptor | Runtime descriptor | Resource | Frames |
|---:|---:|---:|---:|
| `+$327C` | `$427C` | `$08` PIT-board attendants | 64 |
| `+$32C4` | `$42C4` | `$05` pit crew | 304 |
| `+$32DC` | `$42DC` | `$15` glyph bank | 48 |
| `+$3384` | `$4384` | `$0D` speedometer | 17 |
| `+$3390` | `$4390` | `$0E` speedometer/pit status | 6 |
| `+$339C` | `$439C` | `$0F` flagman | 36 |

The editor does not need to emulate the entire runtime descriptor system merely to show the artwork. It can use the resource directory plus the proved decoders directly.

The descriptor mapping is nevertheless useful when tracing the in-game consumer of a bank.

## Graphics needed by the next circuit-editor implementation

### Starting cars

Use resource `$38`.

For the first implementation, the editor needs:

- the special `$38` decoder;
- one of the normal 32 heading frames;
- the appropriate perspective size for the displayed Y coordinate;
- the four runtime recolour groups.

The car position itself comes from the race/grid model described on **Race Setup, Start Grid, Pits and Trackside Objects**.

Do not ship rendered car PNGs.

### PIT-board markers

Use resource `$08`.

The bank uses the standard headered BOB decoder.

Position is not stored as direct screen X/Y. It comes from pit-record `+$08/+0C`, projected through `$B082`.

A representative `$08` frame can be used for the first editor marker if complete animation-state selection is not yet exposed.

### Flagman

Use resource `$0F`.

The bank uses the standard headered BOB decoder.

Position is direct race-record screen/object X/Y at:

```text
race+$5C.w
race+$5E.w
```

### Lap-count text

The editable value is `race+$28.w`.

Resource `$15` contains alphanumeric/HUD/shop glyphs, including visually established decimal digit frames.

If native game-style lap-count text is desired, the editor should render the relevant `$15` glyphs from the loaded disk. The exact complete HUD number-to-frame draw path is separate from the validity of the editable `race+$28` field.

A simple editor numeric label is also safe if native glyph mapping is not required for the first pass.

## Front-end full-screen resources

The following previously suspicious `$C800` resources are now identified and are not car atlases:

| Resource | Screen |
|---:|---|
| `$02` | title screen |
| `$03` | credits screen |
| `$04` | Gasoline Alley / shop / garage |

Each needs its own correct front-end palette treatment if rendered, but they are unrelated to the in-race car bank.

## In-browser ripping/rendering model

The editor should derive the required artwork each time it loads an original `Disk.1`.

Recommended flow:

```text
Disk.1
  -> makeDiskModel()
  -> decrunch main + resources
  -> read verified race palette
  -> standard BOB decoder for $08/$0F/$15/etc.
  -> special $38 decoder using main+$2D30 metadata
  -> render into transient RGBA/canvas/ImageBitmap
  -> use those images as editor markers
```

No extracted image needs to be committed to the repository.

This also ensures that graphical representation and edited binary data come from the same loaded disk image.

## App implementation requirements

The current `indyheat_race_graphics.js` already implements:

- verified race palette extraction;
- standard headered BOB decoding;
- four-plane source-to-display remapping;
- five-plane direct palette indexing;
- source-space transparency.

The next implementation needs to add or pair it with a **special `$38` car decoder** rather than trying to pass `$38` through the standard frame-header parser.

The current race-object metadata should also be corrected so resource `$0C` is no longer labelled unresolved; its out-of-fuel identity has been visually confirmed.

## Editor-safe graphics boundary

The following is sufficiently established for editor use now:

```text
$08  PIT-board attendant bank and its position consumer
$0F  flagman bank and its direct position fields
$38  normal rotating cars, perspective bands and four recolour groups
$15  alphanumeric/digit graphics as an optional native display source
```

Do not block the position editor on unresolved animation semantics elsewhere in the banks.

The unidentified `$38` outer state frames, resource `$09`, the exact remaining `$07` state consumer and any unproved best-lap-record-time display path belong in the single **Further Investigation** page rather than being given speculative names here.
