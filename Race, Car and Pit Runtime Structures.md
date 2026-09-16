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

`race+$32.l` points to four contiguous `$16`-byte pit records:

```text
+00.l  service world X, 16.16
+04.l  service world Y, 16.16
+08.l  pit-board world X, 16.16
+0C.l  pit-board world Y, 16.16
+10.w  direct screen/service X
+12.w  direct screen/service Y
+14.w  slot/side/control word
```

Block size: `$58`.

## Start/grid origin

`+$62.l` and `+$66.l` define the 16.16 start-grid origin; `+$6A.w` controls orientation/mirroring.

Code-derived local car offsets:

```text
(-5,  -2.125)
(-5,  +2.125)
(-13, -2.125)
(-13, +2.125)
```

A negative orientation mirrors local X before adding the origin.

## Flagman

`+$5C.w` / `+$5E.w` are direct flagman screen coordinates. Authentic flagman graphics are in resource `$0F`.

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
