# Race, Car and Pit Runtime Structures

This page documents the main `$82` race/event structure, the proved track/grid/pit fields and their editor/WHDLoad implications.

For circuit resources and event ordering see [[Track Data and Runtime Setup]]. For route records see [[Waypoint, AI and Car Behaviour]]. For visible race graphics see [[Race Presentation and Graphics Resources]].

## Race/event table

The retail game contains eleven records beginning at:

```text
main image $4902
runtime    $5902
record size $82
record count 11
```

Record order:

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

The resource base linked by each record is:

```text
$39, $4D, $3D, $41, $45, $49, $5A, $5E, $62, $66, $4D
```

The repeated `$4D` is direct evidence that an event record and a physical track are distinct objects.

## Current field map

The following offsets are sufficiently established for editor/runtime use:

| Offset | Size | Meaning | Status |
|---:|---:|---|---|
| `+$00` | `$0C` | Route A descriptor | code/data proven |
| `+$0C` | `$0C` | Route B descriptor | code/data proven |
| `+$18` | `$0C` | Route C descriptor | code/data proven |
| `+$28` | word | event lap count | code/editor proven |
| `+$2A` | word | unresolved event/race field | open |
| `+$32` | long | pointer to four pit records | code/editor proven |
| `+$36` | long | background resource-directory reference/pointer | data/code proven |
| `+$3A` | long | +1 foreground resource reference | data/code proven |
| `+$3E` | long | +2 surface resource reference | data/code proven |
| `+$42` | long | +3 recovery resource reference | data/code proven |
| `+$5C` | word | flagman screen X | editor/runtime proven |
| `+$5E` | word | flagman screen Y | editor/runtime proven |
| `+$62` | long | start/grid world X, 16.16 | code/editor proven |
| `+$66` | long | start/grid world Y, 16.16 | code/editor proven |
| `+$6A` | word | start orientation/mirroring word | code/editor proven |
| `+$70..+$81` | 18 bytes | display-name field in retail build | data-derived/editor parsed |

Bytes/words not listed here must not be assigned friendly semantics merely to make the editor appear complete.

## Lap counts and repeated Indianapolis

The event lap counts (`+$28.w`) are:

| Event | Track | Laps |
|---:|---|---:|
| 1 | Illinois | 8 |
| 2 | Indianapolis | 8 |
| 3 | New Jersey | 10 |
| 4 | West Canada | 10 |
| 5 | South California | 11 |
| 6 | East Canada | 10 |
| 7 | Michigan | 9 |
| 8 | Colorado | 10 |
| 9 | North California | 11 |
| 10 | Kentucky | 12 |
| 11 | Indianapolis | 12 |

The second Indianapolis therefore cannot safely be modelled as “the same race record appears again”. It is a second **event configuration** which reuses the same physical track.

For future packaging, this is the reason lap count should remain event-level rather than be inseparably stored in a reusable Track 02 setup file.

## Pit block

`race+$32.l` points to four contiguous pit records.

```text
pit record size  $16
record count     4
block size       $58
```

Current field interpretation:

```text
+00.l  service world X, 16.16
+04.l  service world Y, 16.16
+08.l  pit-board world X, 16.16
+0C.l  pit-board world Y, 16.16
+10.w  direct screen/service X
+12.w  direct screen/service Y
+14.w  slot/side/control word (exact friendly semantic not fully named)
```

The world coordinates use the same projection family as other race positions. Direct screen coordinates are used by pit animation/presentation handling.

## Start/grid origin

`+$62.l` and `+$66.l` define the 16.16 start-grid origin. `+$6A.w` controls orientation/mirroring used when constructing the four starting car positions.

The four code-derived local offsets are:

```text
(-5,  -2.125)
(-5,  +2.125)
(-13, -2.125)
(-13, +2.125)
```

A negative orientation mirrors local X before the origin is added.

The start grid should therefore be edited as one origin/orientation plus its derived cars, not four unrelated coordinates.

## Flagman

`+$5C.w` and `+$5E.w` are direct screen coordinates for the flagman/starting-gun presentation. The authentic flagman graphics are in resource `$0F`; see [[Race Presentation and Graphics Resources]].

## Current `$68` compact setup file

The current editor/development slave uses a compact `$68` payload:

```text
$00.w   lap count
$02.w   flag X
$04.w   flag Y
$06.l   start X
$0A.l   start Y
$0E.w   start orientation
$10..$67 four raw $16-byte pit records
```

This format round-trips the currently editable race/grid/pit fields and has a simple WHDLoad loader.

It is a useful **development format**, but it should not become the final reusable-track contract unchanged because it mixes event-level laps with physical-track setup.

## Proposed versioned reusable setup

For track packages, `trackNN_setup.bin` should contain physical-track-local setup, including:

- flagman screen position;
- start/grid origin and orientation;
- pit/service records;
- any subsequently proved track-local lap-tower/timer/speedometer anchors.

Event lap count should be resolved separately:

- no playlist → preserve the retail event slot's `+$28.w`;
- playlist without lap override → preserve the retail destination event's lap count;
- playlist with lap override → apply that event-specific value.

This keeps Track 02 Indianapolis reusable while preserving event 2 = 8 laps and event 11 = 12 laps by default.

## Playlist implementation implications

A playlist which only changes external resource filenames is insufficient for reordering **built-in** tracks, because an event record also owns route descriptors, pit pointer, grid/presentation fields and resource references.

The safest target is therefore to hook the point where the active `$82` race record has been selected. For a playlist-selected original track, WHDLoad can redirect to or populate the active track-specific structures from that original track's canonical event record, while preserving destination-event state such as lap count unless overridden.

For a Track 11+ external track, the same hook provides the moment to install external routes/setup and arrange the four external circuit resources.

Exactly how the original game advances/selects the current record is still open; do not hard-code an assumed global race-index variable until the code path is proved.

## Display name

The retail parser finds an 18-byte printable display field at `+$70..+$81`; `<` and `@` are used as alignment/fill glyphs in the retail strings.

When a playlist selects a different built-in/custom physical track for an event slot, the displayed track name should follow the selected track, not the destination event's old name. The editor/package manifest can provide a custom display name for Track 11+ while the original names can be derived from their retail records.

## Unknown fields

The record still contains unresolved areas, particularly between the resource-pointer block and the proved flag/grid fields. Do not assume these are lap-tower/timer coordinates simply because they are nearby.

The lap tower, lap digits and speed/timer presentation must be traced from their real draw/update consumers before those fields are promoted into `trackNN_setup.bin`. See [[Further Investigation]].
