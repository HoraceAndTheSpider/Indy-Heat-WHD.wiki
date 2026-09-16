# WHDLoad Runtime Overrides and Custom Track Loading

This page is the canonical description of what the development WHDLoad slave patches, when it does so, and how the optional playlist/custom-track architecture should be layered on top of the retail game.

For the raw disk/resource map see [[Disk Image, Loader and Runtime Resource Map]]. For the `$82` race structure see [[Race, Car and Pit Runtime Structures]]. For physical track assets see [[Track Data and Runtime Setup]].

## Principle

The original `Disk.1` remains untouched.

The slave supplies **derived decompressed assets and small track/event structures at runtime**. The normal user should not need a rebuilt ADF or a replacement `main.bin`.

```text
Disk.1 -> original load/decrunch -> WHDLoad override -> game uses edited data
```

## Current v1.2 development slave

The checked-in source is:

```text
whdload/IndyHeatHD (1.2).asm
```

The relevant current additions are:

1. `patch_boot` calls `load_race_setups`;
2. the normal boot patch then replaces the original sector loader at `$BDE4` with slave `Load`;
3. compact race setup files are scattered into main-resident race/pit data;
4. circuit backgrounds can be overwritten after normal decompression.

These are real implemented development paths; the final track-centric filenames/package format are not implemented yet.

## Current compact race-setup patch

At `patch_boot`, `load_race_setups` iterates all eleven records starting at runtime `$5902`, stride `$82`.

Current filenames:

```text
indyheat_r01_setup.bin
...
indyheat_r11_setup.bin
```

Each must be exactly `$68` bytes.

The loader writes:

```text
+$00..01 -> race+$28.w      laps
+$02..05 -> race+$5C/+5E   flag X/Y
+$06..09 -> race+$62.l     grid X
+$0A..0D -> race+$66.l     grid Y
+$0E..0F -> race+$6A.w     orientation
+$10..67 -> four pit records via race+$32.l
```

Missing/wrong-size files leave retail data unchanged.

This proves that main-resident authored structures can be safely overridden without distributing a whole main image.

The format is now considered **development/legacy** because laps are event-local while the remaining setup is reusable track-local data.

## Current background override — runtime-proven

A raw editor background is `$C800` decompressed bytes. It cannot replace the compressed disk read directly because the game would then try to File-Imploder-decrunch raw bitmap data.

The current loader therefore:

1. intercepts the original resource disk read;
2. identifies a circuit background from the resource directory;
3. remembers its destination and external filename;
4. lets the game perform the original in-place decrunch;
5. on the next `Load` call, overwrites the now-decompressed `$C800` bitmap.

This has been confirmed working in-game with an editor-exported modified track.

Current filenames are resource-centric, for example:

```text
indyheat_res39_background.bin
indyheat_res4D_background.bin
```

They should eventually become `trackNN_background.bin`.

## Why +1/+2/+3 need a stronger post-decrunch hook

The “apply on next `Load`” technique is adequate for a background because more track-support resources immediately follow it.

It is not a complete general solution for all four resources: the final +3 recovery resource may not have another immediate `Load` on which to flush a pending replacement.

The final loader should therefore provide a reliable post-decrunch application point for each selected resource, or otherwise patch the common track-load sequence so all four raw outputs are applied deterministically.

This remains open implementation work.

## Native event selector — exact code

The selector/progression is now code-proven.

### State

```text
A6+$3DD6 = pointer to active $82 race/event record
```

The table is:

```text
first record $5902
11 records × $82
end sentinel $5E98
```

The sentinel starts with a negative word (`$FFFF`).

### Initialise/reset

Runtime `$631C` directly writes:

```asm
MOVE.L  #$5902,$3DD6(A6)
```

A second path at `$634E` calls `$6364`, whose essential operation is:

```asm
LEA     $5902(PC),A0
RTS
```

and stores that pointer into `A6+$3DD6`.

### Advance

Runtime `$6508` is the native advance routine:

```asm
MOVEA.L $3DD6(A6),A0
TST.W   (A0)
BMI.S   $651A
ADDI.L  #$82,$3DD6(A6)
RTS
```

It is called from runtime `$63FE`.

### Force/end clamp

Runtime `$651A`:

```asm
MOVE.L  #$5E98,$3DD6(A6)
RTS
```

The transition path can call this from `$63EC`.

### End predicate

Runtime `$6524` loads the active pointer, tests its first word and returns condition codes distinguishing a normal record from the negative sentinel. It is called from `$6402` and `$641E`.

### Next-record check

Runtime `$63B8` does:

```asm
MOVEA.L $3DD6(A6),A0
TST.W   $82(A0)
```

so the game also explicitly tests whether the following record is the sentinel.

### Conclusion

The retail championship is a native contiguous-record walk. No separate playlist/index array is needed.

This is useful because an external playlist does **not** need to replace the progression mechanism simply to reorder built-in tracks.

## Indianapolis proves the event/track split

Event 2 and event 11 both use Indianapolis.

The records are byte-identical except:

```text
+$28.w  8 vs 12   lap count
+$2A.w  2 vs 11   displayed race ordinal
```

All three route descriptors and every other byte are identical.

The race-intro code around `$75BC` independently reads:

```text
active+$2A.w   race ordinal
active+$28.w   laps
active+$70     name
```

so `+$2A` is explicitly event-level/presentation data.

## Recommended playlist insertion for Track 01–10

For built-in physical tracks, do **not** patch `$6508` merely to add a playlist.

A safer first implementation is a boot-time event-table transformation.

### Required preparation

Before modifying the table, preserve a canonical copy of the original records. This avoids corruption when a playlist reorders tracks cyclically.

Physical Track IDs use the existing editor/resource order:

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

Canonical source records are therefore:

```text
Track 01 -> retail event 1
Track 02 -> retail event 3
Track 03 -> retail event 4
Track 04 -> retail event 5
Track 05 -> retail event 6
Track 06 -> retail event 2
Track 07 -> retail event 7
Track 08 -> retail event 8
Track 09 -> retail event 9
Track 10 -> retail event 10
```

Event 11 is not a separate physical-track template.

### Per destination event

For each of the eleven destination slots:

1. read the playlist Track ID;
2. copy that source track's canonical `$82` record into the destination slot;
3. restore the destination slot's original `+$28.w` lap count;
4. restore the destination slot's original `+$2A.w` race ordinal;
5. apply an optional playlist lap override if present.

The source track's name, descriptors, pit pointer, resource pointers, grid and other track-local values then follow automatically.

After this preparation the original game still:

```text
starts at $5902
adds $82 per event
terminates at $5E98
```

No change to native progression is necessary.

## Mandatory no-playlist behaviour

If the playlist file is absent:

```text
do not transform the event table
```

Normal one-for-one track overrides remain fully supported.

This preserves the simple current use case even after richer playlist support exists.

## Suggested initial playlist payload

A compact aligned format suitable for 68000 code is:

```text
+00.l  'IHPL'
+04.w  version = 1
+06.w  event count = 11
+08    eleven entries, 4 bytes each

entry:
+00.w  physical Track ID
+02.w  lap override, $FFFF = inherit destination event
```

Total version-1 size:

```text
$08 + 11*$04 = $34 bytes
```

This is a **design recommendation**, not yet implemented. Keeping a header/version allows Track 11+ metadata or future variable event counts without breaking version 1.

## Programmatic filenames/mapping

The final slave should not maintain eleven race-filename strings and ten resource-filename strings by hand.

Track IDs can be derived from:

- the event record's `+$36` resource-directory pointer for retail Track 01–10; or
- the playlist entry for an externally selected Track 11+.

The slave can construct names from a small `trackNN_` template plus component suffixes.

This also means one Track 06 setup/waypoint package naturally applies to both Indianapolis events.

## Track 11+ — preserving all originals

The selector trace makes Track 11+ feasible without extending the retail championship table or deleting an original Track ID, but this part is not implemented yet.

A practical direction is:

1. retain all ten retail physical Track IDs unchanged;
2. keep the native eleven event slots;
3. use the playlist to identify a Track 11+ package for the active event;
4. materialise that package's track-local race body/routes into safe runtime staging storage;
5. point the active event's descriptors/pit/setup at that staging data;
6. use one normal retail resource group as an allocation/decrunch template;
7. after each normal resource decrunch, replace +0/+1/+2/+3 with the selected Track 11+ raw files;
8. on a later original event, allow the normal Disk.1 loads to restore the original resources.

Track 01/Illinois is a promising resource-allocation template because its +1 allocation is the larger `$2804` form, but this must be runtime-tested before becoming a contract.

The remaining engineering questions are route/pit staging-memory lifetime, a deterministic post-decrunch hook for all four resources, and variable route sizes.

## App/package relationship

The editor should eventually export:

```text
trackNN_background.bin
trackNN_foreground.bin
trackNN_surface.bin
trackNN_recovery.bin
trackNN_waypoints.bin
trackNN_setup.bin
```

inside a complete Track Package ZIP.

`main.bin` should be Advanced/Research only.

The app has not yet been updated to this package model; do not confuse the intended architecture with the current v0.11/v0.15-era UI exports.

## Implementation order

Recommended next steps:

1. implement standalone complete waypoint BIN round-trip;
2. define the reusable track-local setup format;
3. generalise runtime replacement to +1/+2/+3;
4. implement version-1 optional playlist for Track 01–10 using boot-time table transformation;
5. add editor Track Package import/export;
6. prototype Track 11+ staging while retaining Track 01–10;
7. only then consider variable championship length.
