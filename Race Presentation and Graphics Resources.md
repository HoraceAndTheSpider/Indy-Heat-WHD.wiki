# Race Presentation and Graphics Resources

## Gasoline Alley regional map

Resource `$16` is structurally resolved:

- resource ID `$16`;
- decompressed size `$20B6` / 8374 bytes;
- frame 0 at `+$0000`: 80×120, 5-plane;
- frame 1 at `+$177C`: **78×47, 5-plane regional map**;
- frame-1 size `$093A` / 2362 bytes including its 12-byte BOB header;
- `+$177C + $093A = $20B6`.

Map frame contract:

```text
width                     78
height                    47
x origin                  40
y origin                  64
transparent source index  29
planes                     5
row bytes                 10
plane bytes              470
payload                  2350
complete BOB             2362 / $093A
```

Pixel payload is plane-major.

Resource `$17` is a **separate four-frame location-marker/arrow bank** and must not be merged into the map graphics.

## Gasoline Alley presentation palette

Regional-map ILBMs use the Gasoline Alley/presentation palette:

```text
000 EB9 D95 FFF 900 B33 C00 F00
4C4 EA1 292 C82 444 666 888 AAA
731 EA8 510 FDB 01B 14C 36C 48D
FFA 5AF F99 F81 954 C74 C90 ED2
```

The palette is not stored in the game-native regional-map `.bin` BOB.

## Regional-map set

Current fixed IDs:

| ID | Region |
|---:|---|
| 0 | USA original |
| 1 | World |
| 2 | North America |
| 3 | South America |
| 4 | Europe |
| 5 | Africa |
| 6 | Asia |
| 7 | Australasia |

The test-5 pack uses one independent `$093A` BOB per ID. The user runtime-tested ID 4 and confirmed **Europe appears correctly in game**, so the external map replacement mechanism is proven.

Artwork remains independently replaceable. The specific Test-5 Australasia BOB is a temporary labelled placeholder; do not mistake that particular reference asset for final art.

## Regional marker/arrow metadata

The existing race record carries the marker independently from the regional backdrop:

- `race+$4A` — marker X;
- `race+$4C` — marker Y;
- `race+$4E` — marker frame/direction from resource `$17`.

Test 5 changes only the regional-map frame. The user has not yet visually reconciled marker X/Y against arbitrary custom maps. Final editor work must expose **map selection + marker X + marker Y + marker direction together** and store them with the circuit's presentation metadata.

Gasoline Alley track preview remains associated with `race+$46` and is separate from the regional backdrop.

## Total-laps value — Gasoline Alley

A runtime read watchpoint proved Gasoline Alley reads the active race record directly:

```asm
$75CA  MOVEA.L $3DD6(A6),A0
$75CE  MOVE.W  $28(A0),D0
$75D2  LEA     $7647,A0
$75D6  BSR.B   $75F8
...
$75F8  EXT.L   D0
$75FA  MOVE.L  #2,D1
$75FC  MOVE.L  #$3C,D2
$75FE  BRA.W   $6F24
```

Therefore arbitrary lap totals do **not** need a Gasoline Alley graphics patch.

## Total-laps value — on-track display

The on-track display uses race-record positioning and total fields:

- `race+$24` — display X contribution;
- `race+$26` — display Y contribution;
- `race+$28` — total laps.

Retail path:

```asm
$66B2  MOVEA.L $3DD6(A6),A0
$66B6  MOVE.L  #-$04,D0
$66B8  MOVE.L  #$2B,D1
$66BA  ADD.W   $24(A0),D0
$66BE  ADD.W   $26(A0),D1
$66C2  MOVE.W  $28(A0),D2
$66C6  MOVE.B  $0A(PC,D2.W),D2
$66CA  LEA     $4270,A0
$66CE  BRA.W   $48E4
```

Retail lookup bytes at `$66D2`:

```text
04 04 04 04 04 04 04 04 00 01 02 03 04
```

That means 0–7 select frame 4/`12`, while 8–12 select frames 0–4. Values beyond 12 index unrelated bytes and are unsafe.

## Retail lap-object descriptor path

At `$48E4` the game resolves the fixed object bank and selects descriptors in `$1C`-byte steps:

```asm
$48FA  MOVEA.L (A0),A0
$48FC  MULU.W  #$1C,D2
$4900  ADDA.L  D2,A0
$4902  MOVE.L  #1,D2
$4904  BSR.B   $4916
```

Observed during the race:

```text
$4270 -> $0003EEE0
frame 0 descriptor $3EEE0  = 8 laps
frame 1 descriptor $3EEFC  = 9
frame 2 descriptor $3EF18  = 10
frame 3 descriptor $3EF34  = 11
frame 4 descriptor $3EF50  = 12
```

Descriptor `+$0E.l` is the live drawable payload pointer. Observed payload pointers:

```text
8  -> $3ECE4
9  -> $3ED22
10 -> $3ED60
11 -> $3ED9E
12 -> $3EDDC
```

They are `$3E` bytes apart. Do not confuse these with the unrelated low-memory `$0000ECxx` area.

## Runtime-proven 0–99 replacement

Test 13 proved that writing directly to the frame-0 payload replaces the visible retail `8` while keeping the normal renderer intact.

Test 14 then writes the supplied 3×5 digit masks into that same existing 9×5 object footprint:

- 5 planes;
- 5 rows;
- 2 bytes per row per plane;
- 50-byte payload;
- plane-major;
- frame index forced to 0 after composition;
- original `$66CA -> $48E4 -> $4916` drawing path unchanged.

The user confirmed the test-14 digit compositor works in game. This is the implementation to carry forward.

The custom renderer defensively clamps presentation to 99. Playlist overrides above 99 are also clamped before writing the race record. Authoring range should be 1–99.

## Digit artwork

The working compositor derives its masks from the user-supplied `digits.iff`:

`SHA-256 98838b2e0c5a625ec7c9ff37b4056be48ad786e36edc371a80bf4d5b78c44f38`

The source uses two foreground source shades over the existing field and a blank leading-tens glyph for values below 10.

## Race graphics notes retained

The established race-object decoder remains based on 12-byte frame headers and plane-major payloads. For four-plane race objects, transparency is tested in source-colour space and opaque source indices are remapped into the five-plane race display palette. Existing settled racing-car graphics work must not be reopened merely because this presentation work moved on.
