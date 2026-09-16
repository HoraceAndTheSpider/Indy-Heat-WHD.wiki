# Race, Car and Pit Runtime Structures

This page documents the `$82` race/event structure, event selector state, track/grid/pit fields and proved presentation fields.

For physical resources and package organisation see [[Track Data and Runtime Setup]]. For route records see [[Waypoint, AI and Car Behaviour]]. For visible graphics see [[Race Presentation and Graphics Resources]]. For slave implementation see [[WHDLoad Runtime Overrides and Custom Track Loading]].

## Race/event table

```text
main image   $4902
runtime      $5902
record size  $82
record count 11
table end    $5E98
```

The first word at `$5E98` is negative (`$FFFF`), forming the end sentinel used by the native progression code.

## Retail event order

```text
1  Illinois
2  Indianapolis
3  New Jersey
4  West Canada
5  South California
6  East Canada
7  Michigan
8  Colorado
9  North California
10 Kentucky
11 Indianapolis
```

Physical Track IDs in editor/resource order are:

```text
01, 06, 02, 03, 04, 05, 07, 08, 09, 10, 06
```

## Native active-event pointer

The active `$82` record pointer is stored at:

```text
A6+$3DD6
```

Code-proven selector/progression behaviour:

```text
$631C  MOVE.L #$5902,$3DD6(A6)     ; initialise
$6364  LEA     $5902(PC),A0         ; alternate reset helper
$6350  MOVE.L  A0,$3DD6(A6)

$6508  advance routine
        MOVEA.L $3DD6(A6),A0
        TST.W   (A0)
        BMI.S   $651A
        ADDI.L  #$82,$3DD6(A6)
        RTS

$651A  MOVE.L #$5E98,$3DD6(A6)     ; force/end clamp
        RTS
```

The transition path calls `$6508` from runtime `$63FE`. There is also a sentinel predicate at `$6524`, called from `$6402` and `$641E`, and a next-record test at `$63B8` using `TST.W $82(A0)`.

The retail championship is therefore a contiguous `$82` walk. No separate native playlist table is required.

## Current field map

| Offset | Size | Meaning | Status |
|---:|---:|---|---|
| `+$00` | `$0C` | Route A descriptor | code/data proven |
| `+$0C` | `$0C` | Route B descriptor | code/data proven |
| `+$18` | `$0C` | Route C descriptor | code/data proven |
| `+$24` | word | total-laps mini-display X anchor | code-proven |
| `+$26` | word | total-laps mini-display Y anchor | code-proven |
| `+$28` | word | event lap count | code/data proven |
| `+$2A` | word | displayed event/race ordinal | code/data proven |
| `+$32` | long | pointer to four pit records | code/editor proven |
| `+$36` | long | background resource-directory sector-field pointer | data/code proven |
| `+$3A` | long | +1 foreground resource sector-field pointer | data/code proven |
| `+$3E` | long | +2 surface resource sector-field pointer | data/code proven |
| `+$42` | long | +3 recovery resource sector-field pointer | data/code proven |
| `+$46` | long | track-preview graphics descriptor pointer | code/data proven |
| `+$4A` | word | Gasoline Alley map-marker X | code/runtime proven |
| `+$4C` | word | Gasoline Alley map-marker Y | code/runtime proven |
| `+$4E` | word | map-marker direction/frame `0–3` | code/runtime proven |
| `+$5C` | word | flagman screen X | editor/runtime proven |
| `+$5E` | word | flagman screen Y | editor/runtime proven |
| `+$62` | long | start/grid world X, 16.16 | code/editor proven |
| `+$66` | long | start/grid world Y, 16.16 | code/editor proven |
| `+$6A` | word | start orientation/mirroring word | code/editor proven |
| `+$70..+$81` | 18 bytes | display-name field | data/code proven |

Unlisted fields remain unnamed until their consumers are proved.

## Event-local fields

### `+$28` — lap count

This is the actual event lap count used by race logic and race-intro presentation.

### `+$2A` — displayed race ordinal

Around runtime `$75BC`, the race-intro path reads the active event pointer, then `+$2A.w`, then `+$28.w`, then the name at `+$70`. Retail values are exactly 1–11.

This is event identity/presentation state, not reusable physical-track data.

## Track-local presentation fields

### `+$24/+26` — total-laps mini-display anchor

The race HUD draw path uses these words as the per-track position for the small total-laps graphic. The renderer applies its own small constant offset before drawing.

These coordinates belong in the reusable track setup even though the lap **value** itself remains event-local.

### `+$46` — Gasoline Alley track preview

This long points to the graphics descriptor used for the small circuit preview in Gasoline Alley. Retail tracks use separate 78×51 five-plane one-frame preview resources.

A custom track package should not expose the raw runtime pointer. It should carry a `trackNN_preview.bin`; WHDLoad/editor code should create or resolve the required runtime descriptor.

### `+$4A/+4C/+4E` — map marker

These fields control the dynamic arrow on the Gasoline Alley map:

```text
+$4A.w   marker X
+$4C.w   marker Y
+$4E.w   marker direction/frame 0..3
```

Runtime playlist testing confirms the marker travels with the selected physical track. The final setup format should also allow the marker to be hidden for tracks where a geographic marker is not wanted.

## Indianapolis event 2 versus event 11

The two `$82` records differ only in:

```text
+$28.w  laps          8 vs 12
+$2A.w  race ordinal  2 vs 11
```

Every track-local byte is identical, including A/B/C descriptors, pit/resource pointers, presentation fields, grid/flag setup and name.

This proves the playlist separation rule:

> reuse the physical-track body; preserve the destination event's `+$28` and `+$2A` unless laps are explicitly overridden.

## Pit block

`race+$32.l` points to four contiguous `$16`-byte pit/service records:

```text
record size   $16
record count  4
block size    $58
```

Layout:

```text
+00.l  primary service/approach world X, 16.16
+04.l  primary service/approach world Y, 16.16
+08.l  PIT-board world X, 16.16
+0C.l  PIT-board world Y, 16.16
+10.w  direct service/object screen X
+12.w  direct service/object screen Y
+14.w  pit animation/side/control word
```

These are deliberately **three different coordinate classes**. Do not collapse `+$00/+04`, `+$08/+0C` and `+$10/+12` into one generic “pit position”.

The PIT-board attendant graphics are resource `$08`. The game projects pit `+$08/+0C` through the normal world/local-to-screen routine at runtime `$B082`; the resulting screen coordinate is used for the attendant object. Therefore the visible PIT-board marker is a representation of those world/local fields, not an independent screen-coordinate table.

Human pit/service entry also checks speed; the known threshold is approximately `$0100` in the game's speed representation. Route-C diversion behaviour is described in [[Waypoint, AI and Car Behaviour]].

## Start/grid origin

`+$62.l` and `+$66.l` define the 16.16 start-grid origin; `+$6A.w` controls the orientation/mirroring transform.

The game does **not** store four independent per-circuit start positions. It applies fixed local offsets to the shared track origin:

| Slot | Local X | Local Y | Stored X | Stored Y |
|---:|---:|---:|---:|---:|
| 0 | -5.000 | -2.125 | `$FFFB0000` | `$FFFDE000` |
| 1 | -5.000 | +2.125 | `$FFFB0000` | `$00022000` |
| 2 | -13.000 | -2.125 | `$FFF30000` | `$FFFDE000` |
| 3 | -13.000 | +2.125 | `$FFF30000` | `$00022000` |

The proved transformation is:

```text
localX = fixed slot X

if race+$6A is negative:
    localX = -localX

worldX = race+$62 + localX
worldY = race+$66 + fixed slot Y
```

The resulting world/local coordinates can then be projected through `$B082`.

Editor consequence: edit/drag the **shared grid origin and orientation** while displaying all four derived cars. Do not silently invent four independent stored positions unless a future extended format explicitly chooses to do so.

## Flagman

`+$5C.w` / `+$5E.w` are direct flagman screen/object coordinates. They are not world coordinates and are not passed through `$B082`.

Authentic flagman graphics are in resource `$0F`; the initialisation path around main `+$A100` / runtime `$B100` copies the two race-record words directly into the race object.

Retail positions are:

| Track | X | Y |
|---|---:|---:|
| Illinois | 201 | 176 |
| Indianapolis | 175 | 172 |
| New Jersey | 195 | 88 |
| West Canada | 191 | 102 |
| South California | 83 | 201 |
| East Canada | 269 | 119 |
| Michigan | 215 | 209 |
| Colorado | 49 | 174 |
| North California | 159 | 199 |
| Kentucky | 165 | 122 |

The editor can therefore treat the flagman as a directly draggable screen object.

## Coordinate classes

The portable editor/runtime model must retain these distinctions:

| Data | Stored representation | Display/consumer conversion |
|---|---|---|
| Start-grid origin | 16.16 world/local | derive four fixed slot offsets, then `$B082` |
| Pit `+$00/+04` | 16.16 world/local | service/approach consumer |
| Pit `+$08/+0C` | 16.16 world/local | `$B082`; drives PIT-board marker |
| Pit `+$10/+12` | direct service/object words | direct consumer |
| Flagman `+$5C/+5E` | direct screen/object words | none |
| Total-laps anchor `+$24/+26` | direct presentation words | HUD draw routine applies its own small offset |
| Map marker `+$4A/+4C` | direct Gasoline Alley presentation words | map/arrow draw path |
| Waypoint X/Y | complemented six-byte route record | waypoint/world projection path |

These should be different data types in the editor model, not merely differently coloured markers.

## Current `$68` development setup file

The v1.2 development format is:

```text
$00.w   lap count
$02.w   flag X
$04.w   flag Y
$06.l   start X
$0A.l   start Y
$0E.w   start orientation
$10..$67 four raw pit records
```

It mixes event and track layers. The final reusable `trackNN_setup.bin` should exclude laps and race ordinal and include the proved track-local presentation fields as versioned data rather than raw pointers.

## Playlist implications

The retail-track playlist proof applies a boot-time table transform, then leaves native progression untouched. Runtime testing confirms that remapped event records carry the selected track's name, preview and map marker while retaining destination event numbering/laps unless explicitly overridden.

Track 11+ needs external track-body/routes/resource staging; see [[WHDLoad Runtime Overrides and Custom Track Loading]] and [[Further Investigation]].

## Remaining unknown fields

Unlabelled fields remain raw. Speedometer/timer anchors and several race-presentation values still need exact consumer traces before promotion into `trackNN_setup.bin`.
