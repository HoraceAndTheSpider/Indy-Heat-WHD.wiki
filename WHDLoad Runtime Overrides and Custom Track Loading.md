# WHDLoad Runtime Overrides and Custom Track Loading

This page is the canonical description of what the development WHDLoad slave patches, what has been runtime-proved, and how the custom-track extension should be enabled without disturbing the retail game.

For the raw disk/resource map see [[Disk Image, Loader and Runtime Resource Map]]. For the `$82` race structure see [[Race, Car and Pit Runtime Structures]]. For physical track assets see [[Track Data and Runtime Setup]]. For editor packaging see [[Editor and Track Package Workflow]].

## Principle

The original `Disk.1` remains untouched.

```text
Disk.1 -> original load/decrunch -> WHDLoad override -> game uses edited data
```

Normal users should not need a rebuilt ADF or replacement `main.bin`.

## Current repository baseline and development proofs

The checked-in repository baseline at the latest continuity point is the v1.2 development source:

```text
whdload/IndyHeatHD (1.2).asm
```

That source already proves:

- compact per-race setup writes at `patch_boot`;
- post-decrunch background replacement using external `$C800` data.

A later **v1.3 playlist proof** was produced as a source handoff and runtime-tested before being treated as the next stable feature. Whether that exact source has been merged into current `master` must be checked at the start of a new implementation thread.

## Existing v1.2 compact setup override

At `patch_boot`, `load_race_setups` iterates all eleven records from `$5902`, stride `$82`, and optionally loads:

```text
indyheat_r01_setup.bin
...
indyheat_r11_setup.bin
```

Each `$68` file writes event laps, flag position, grid origin/orientation and four pit records. Missing/wrong-size files leave retail data unchanged.

This format is now **development/legacy** because it mixes event laps with reusable track-local setup.

## Existing v1.2 background override — runtime-proven

A raw editor background is `$C800` decompressed bytes. It cannot replace the compressed disk read directly because the game would try to File-Imploder-decrunch the raw bitmap.

The current slave therefore arms an override during the resource disk read and applies the raw background after the game's normal in-place decompression. This has been confirmed working in-game.

The current filenames are resource-centric, such as `indyheat_res39_background.bin`; final user-facing files should be `trackNN_background.bin`.

## Native event selector — exact code

The active event pointer is stored at:

```text
A6+$3DD6
```

The native sequence is:

```text
first record $5902
11 records × $82
end sentinel $5E98
```

Key runtime code:

```text
$631C  initialise active pointer to $5902
$6508  advance active pointer by $82
$651A  clamp to $5E98 sentinel
$6524  test sentinel
$63B8  test next record at active+$82
```

Therefore the retail championship is a contiguous record walk; no native playlist array needs replacing.

## Playlist v1 format

The development proof uses a `$34`-byte big-endian payload:

```text
+00.l  'IHPL'
+04.w  version = 1
+06.w  event count = 11
+08    eleven entries, four bytes each

entry:
+00.w  physical Track ID 1..10
+02.w  lap override, $FFFF = inherit destination event
```

Physical Track IDs use editor/resource order:

```text
01 Illinois
02 New Jersey
03 West Canada
04 South California
05 East Canada
06 Indianapolis
07 Michigan
08 Colorado
09 North California
10 Kentucky
```

Retail sequence:

```text
01, 06, 02, 03, 04, 05, 07, 08, 09, 10, 06
```

## Playlist insertion strategy — runtime-proven for retail tracks

The proof does not patch `$6508`.

At boot it:

1. captures canonical physical-track templates from the eleven current `$82` records;
2. rebuilds each destination event from its selected Track ID;
3. restores destination `+$28.w` laps;
4. restores destination `+$2A.w` race ordinal;
5. applies the optional lap override;
6. lets the original game progression continue untouched.

Runtime testing confirms track remapping works. A reverse test produced **Kentucky** for Race 1 then **North California** for Race 2. Their Gasoline Alley preview and map marker also followed the selected track.

Lap-count override also affects gameplay. The separate small total-laps graphic is a retail 8–12 frame lookup and therefore requires its own renderer fix; see [[Race Presentation and Graphics Resources]].

## Mandatory normal behaviour

The simple existing mode must not be lost:

> **No custom mode / no playlist means no event-table transformation.**

One-for-one retail Track 01–10 replacement remains valid even after richer custom support exists.

## Custom-mode gate

The current slave already retrieves `CUSTOM1`, historically labelled `trainer`; do not repurpose it without auditing compatibility.

WHDLoad defines:

- `Custom/K` as a string option;
- `Custom1`–`Custom5` as integer options.

The preferred extension gate is therefore:

```text
CUSTOM2=1
```

When `CUSTOM2` is absent/zero, the **final** custom-track layer should not probe for custom playlists, Track 11+ components, regional maps or other optional support assets.

This gate has not yet been wired into the v1.2 development paths; migrating the existing background/setup checks under the final policy is implementation work.

Official WHDLoad option reference: https://whdload.de/docs/en/opt.html

## Named playlist via `CUSTOM=<filename>`

WHDLoad's standard `CUSTOM` option is a string and is retrievable with `resload_GetCustom`. This makes named bespoke playlists viable without inventing another numeric selector.

Target behaviour:

```text
CUSTOM2=1
CUSTOM=my_championship.bin
```

- `CUSTOM2=1` enables the custom-track extension;
- non-empty `CUSTOM` is treated as the playlist filename;
- empty `CUSTOM` can fall back to a conventional default such as `indyheat_playlist.bin`;
- playlist absence should not corrupt or partially transform the event table.

Official `resload_GetCustom` documentation is in the WHDLoad autodoc: https://www.whdload.de/docs/autodoc.html

## Common regional-map support

Custom tracks need a selectable Gasoline Alley region map. The planned common set is:

```text
North America (cleaned; no static location dots)
South America
Europe
Asia
Africa
World
```

These are common installation assets, not per-track files. A track selects its region-map ID and supplies marker X/Y/orientation/visibility in `trackNN_setup.bin`.

Because custom Track 11+ packages may depend on these graphics, the custom-support install should ship the complete set. With `CUSTOM2=1`, WHDLoad should validate the required common assets early and report a clear missing/invalid-file error rather than fail during a race transition.

## Circuit preview support

Every custom physical track needs a 78×51 five-plane Gasoline Alley preview (`trackNN_preview.bin`). Retail event remapping already proves the preview follows the selected physical track.

For Track 11+, WHDLoad will need to provide/redirect the preview descriptor instead of copying a raw retail `race+$46` pointer.

## Track 11+ — preserving all originals

Track 11+ remains the next major runtime extension after the editor/file-format contract catches up.

The target is:

1. retain all ten retail Track IDs unchanged;
2. keep the native eleven event slots initially;
3. allow playlist entries to select Track 11+;
4. stage external A/B/C routes and pit/setup data safely;
5. use a retail resource group only as an allocation/decompression template;
6. deterministically replace +0/+1/+2/+3 after normal load/decrunch;
7. provide custom preview/map presentation;
8. allow repeated custom tracks and transitions back to untouched originals.

Do not make variable championship length a dependency of the first Track 11+ implementation.

## Final filename direction

Track-local files:

```text
trackNN_background.bin
trackNN_foreground.bin
trackNN_surface.bin
trackNN_recovery.bin
trackNN_waypoints.bin
trackNN_setup.bin
trackNN_preview.bin
```

Common custom-support assets contain the regional-map set. Playlist filenames may be arbitrary when selected through `CUSTOM=<filename>`.

`main.bin` is research/debug only.

## Implementation sequencing

The implementation plan is maintained only on [[Further Investigation]]. The important policy is to **bring the editor/package contract up to the already-proved runtime concepts before adding more Track 11+ complexity**.
