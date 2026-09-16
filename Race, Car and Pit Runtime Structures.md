# Race, Car and Pit Runtime Structures

This page documents the `$82` race/event structure, event selector state, track/grid/pit fields and their editor/WHDLoad implications.

For physical resources and package organisation see [[Track Data and Runtime Setup]]. For route records see [[Waypoint, AI and Car Behaviour]]. For visible race graphics see [[Race Presentation and Graphics Resources]]. For slave implementation see [[WHDLoad Runtime Overrides and Custom Track Loading]].

## Race/event table

The retail table is:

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

Physical Track IDs in the current editor/resource order are:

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

The transition path calls `$6508` from runtime `$63FE`.

There is also a code-proven sentinel predicate at `$6524`, called from `$6402` and `$641E`, and a next-record test at `$63B8`:

```text
MOVEA.L $3DD6(A6),A0
TST.W   $82(A0)
```

So the retail championship is a straightforward contiguous `$82` walk terminated by a negative first word.

A separate native playlist table is not required and none has been found.

## Current field map

| Offset | Size | Meaning | Status |
|---:|---:|---|---|
| `+$00` | `$0C` | Route A descriptor | code/data proven |
| `+$0C` | `$0C` | Route B descriptor | code/data proven |
| `+$18` | `$0C` | Route C descriptor | code/data proven |
| `+$28` | word | event lap count | code/data proven |
| `+$2A` | word | displayed event/race ordinal | code/data proven |
| `+$32` | long | pointer to four pit records | code/editor proven |
| `+$36` | long | background resource-directory sector-field pointer | data/code proven |
| `+$3A` | long | +1 foreground resource sector-field pointer | data/code proven |
| `+$3E` | long | +2 surface resource sector-field pointer | data/code proven |
| `+$42` | long | +3 recovery resource sector-field pointer | data/code proven |
| `+$5C` | word | flagman screen X | editor/runtime proven |
| `+$5E` | word | flagman screen Y | editor/runtime proven |
| `+$62` | long | start/grid world X, 16.16 | code/editor proven |
| `+$66` | long | start/grid world Y, 16.16 | code/editor proven |
| `+$6A` | word | start orientation/mirroring word | code/editor proven |
| `+$70..+$81` | 18 bytes | display-name field | data/code proven |

Unlisted fields remain unnamed until their consumers are proved.

## `+$2A` is the race ordinal

This field was previously left unresolved. The consumer is now traced.

Around runtime `$75BC`, the race-intro path:

1. loads the active event pointer from `A6+$3DD6`;
2. reads `+$2A.w`;
3. formats it into the race-intro presentation;
4. loads the pointer again and reads `+$28.w` laps;
5. then reads the display name from `+$70`.

The retail values are exactly 1–11.

Therefore `+$2A` is event/race identity/presentation state, not reusable physical-track data.

## Indianapolis event 2 versus event 11

The two `$82` records have been compared byte-for-byte.

They differ only in:

```text
+$28.w  laps          8 vs 12
+$2A.w  race ordinal  2 vs 11
```

Their entire physical-track body is otherwise identical, including all three route descriptors and all resource/pit/grid/name fields.

This gives an unusually strong separation rule for playlist remapping:

> Copy/reuse the source track body, but preserve the destination event's `+$28` and `+$2A` unless laps are explicitly overridden.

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

The current editor/slave format is:

```text
$00.w   lap count
$02.w   flag X
$04.w   flag Y
$06.l   start X
$0A.l   start Y
$0E.w   start orientation
$10..$67 four raw pit records
```

It is useful for development and has been implemented in the v1.2 slave, but it mixes event and track layers.

The final reusable `trackNN_setup.bin` should exclude laps and race ordinal and retain only track-local setup.

## Playlist implications

For built-in Track 01–10, the new selector evidence means a playlist can be applied safely **before normal execution**:

1. preserve a canonical copy of the original race table before rewriting it;
2. for each destination event, choose the source physical Track ID;
3. copy the source track's `$82` body into the destination event slot;
4. restore the destination event's original `+$28.w` laps;
5. restore the destination event's original `+$2A.w` race ordinal;
6. if the playlist specifies a lap override, apply it after step 4;
7. let the original active pointer continue from `$5902` by `$82` to the `$5E98` sentinel.

This is safer and less invasive than replacing the native progression routine merely to reorder built-in tracks.

Track 11+ needs an external track body/routes/resource staging strategy and remains an implementation task; see [[WHDLoad Runtime Overrides and Custom Track Loading]] and [[Further Investigation]].

## Unknown fields

The remaining unlabelled region between the resource-pointer block and the proved flag/grid fields should stay raw.

The lap tower, lap digits, timer and speedometer positioning must be traced from their real consumers before those values are promoted into the reusable track setup.
