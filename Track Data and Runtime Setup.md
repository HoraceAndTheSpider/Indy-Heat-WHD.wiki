# Track Data and Runtime Setup

Updated: 24 September 2026

This page is the quick reference for physical circuit templates and the main per-track resources/race setup data. Loader details are on [[Disk Image, Loader and Runtime Resource Map]]; routes and race structures have their own dedicated pages.

## Physical templates

| ID | Circuit | Direction |
|---:|---|---|
| 1 | Illinois | Anticlockwise |
| 2 | New Jersey | Anticlockwise |
| 3 | West Canada | Clockwise |
| 4 | South California | Clockwise |
| 5 | East Canada | Clockwise |
| 6 | Indianapolis | Anticlockwise |
| 7 | Michigan | Anticlockwise |
| 8 | Colorado | Clockwise |
| 9 | North California | Anticlockwise |
| 10 | Kentucky | Clockwise |

Event 11 reuses Indianapolis.

Retail championship records:

```text
first race record  $5902
record advance     +$82
end/sentinel       $5E98
active pointer     A6+$3DD6
retail count       11
```

In custom playlist mode these ten unique physical circuits are treated as immutable source templates. The runtime copies the complete selected `$82` record into the reusable active record at `$95600`; `A6+$3DD6` points there for every active event. Custom `circuit_10..99` packages use the same source-template step, then replace/repoint their active assets in the high-Chip arena. The retail records remain available for later reuse in the same playlist. See [[WHDLoad Runtime Overrides and Custom Track Loading]].

## Track resources

Canonical base resource IDs:

```text
39 3D 41 45 49 4D 5A 5E 62 66
```

Each physical template owns four consecutive resources:

```text
base+0  320×256, 5-plane Backdrop/background
base+1  320×256, 1bpp foreground/occlusion bitmap
base+2  $1180 packed 2bpp Surface map = 160×112 logical cells
base+3  $0460 Recovery heading field = 40×28 bytes
```

Spatial scale:

```text
Surface cell    2×2 gameplay pixels
Recovery cell   8×8 gameplay pixels
```

Surface classes:

```text
0  Normal
1  Edge / collision response
2  Slowdown A
3  Slowdown B
```

The Recovery byte is the proved recovery/collision heading for that 8×8 cell. It is not the normal route-driving heading source for the `$38` car graphics.

## Race-record resource links

The four longs at race offsets:

```text
+$36
+$3A
+$3E
+$42
```

point at `+2.w` inside the four consecutive resource-directory entries for the selected track. This links a race record directly to its Backdrop/Foreground/Surface/Recovery set.

## Race setup is more than the current `$68` package

The existing `race_setup.bin` is `$68` bytes and carries the current legacy authoring subset:

```text
race+$28          laps
race+$5C/+5E      flag position
race+$62/+66       start/grid origin
race+$6A          Grid X direction (+X/-X)
four pit records   $58 bytes total, referenced by race+$32
```

New pit-entry tracing proves that a complete relocated race setup also needs race-level pit-control data which the `$68` file does **not** currently contain:

```text
race+$2C.w  pit-pickup screen-X centre
race+$2E.w  pit-pickup screen-Y top
race+$30.w  pit-pickup horizontal half-width
race+$60.w  pit approach/guide Y
```

The pit-pickup vertical height is hard-coded by the retail game as 30 screen pixels.

The current WHDLoad loader mirrors the `$68` limitation: it copies laps, flag, start/grid data and the four pit records, but does not overwrite `+$2C/+2E/+30/+60`. Consequently a custom circuit can retain the invisible pit-entry region and pit guide from its structural retail template.

This is particularly important when the visible pitlane has been moved. A custom road passing through the inherited template's region can activate genuine pit behaviour in the wrong place.

Exact consumers, retail values and runtime addresses are on [[Race, Car and Pit Runtime Structures]].

## Start/finish and lap progression

Do not treat the flag position or start-grid origin as the gameplay lap-counting line.

The current disassembly evidence shows that human lap progression is driven by waypoint progress/sequence wrapping. The flag at `race+$5C/+5E` is presentation position; start data at `+$62/+66` places the grid and `+$6A` supplies the settled Grid X direction (`+X/-X`).

The newly identified `+$2C/+2E/+30` rectangle is a **pit-pickup** region, not a lap checkpoint.

See [[Waypoint, AI and Car Behaviour]] for the established sequence-wrap mechanism.

## Regional maps

Runtime replacement is proved through resource `$16`, frame payload at `+$177C`, size `$093A`.

Known map IDs:

```text
0 USA
1 World
2 North America
3 South America
4 Europe
5 Africa
6 Asia
7 Australasia
```

The earlier runtime test selecting map ID 4 visibly displayed Europe in game.

## Lap range

Earlier work established that retail live values immediately above lap 12 are special states. Custom mode relocates those states and the currently supported complete race-length contract is:

```text
1..19  numeric current lap
20     final lap shown as retail F
```

Do not advertise 21–99 as gameplay-supported merely because the total-lap compositor can draw larger two-digit values.

## Custom circuit staging

The custom runtime retains fixed high-memory Backdrop, Foreground, Surface, Recovery, preview, route and pit slots and uses a reusable active `$82` race record at `$95600`. Built-in circuits can point from that active record to their original resident assets; custom circuits replace/repoint the active assets on demand. The complete map is on [[WHDLoad Runtime Overrides and Custom Track Loading]].
