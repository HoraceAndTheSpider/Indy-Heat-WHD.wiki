# Disk Image, Loader and Runtime Resource Map

This page documents the stable disk/resource-loader model and how the WHDLoad development path applies edited data without rebuilding the retail ADF.

See also [[Track Data and Runtime Setup]] for circuit/event organisation and [[Race, Car and Pit Runtime Structures]] for race-record fields.

## Retail disk baseline

The authoritative retail image in the repository is:

```text
whdload/data/Disk.1
size: 901,120 bytes
Amiga DD sectors: 1,760 × 512 bytes
Git blob: c072bbacb3dd1d7ee5759e2ecdce2df7cca3cb61
```

Although it is a standard-size ADF, the game treats it largely as a raw-sector resource store.

## Main executable image

The principal File Imploder block begins at:

```text
disk sector       22
disk byte offset  $2C00
magic             EDAM
decompressed size $1206A
```

The decompressed main image is copied to runtime address `$1000`, therefore:

```text
runtime address = main-image offset + $1000
main-image offset = runtime address - $1000
```

This conversion is fundamental when comparing pointers stored in race records with offsets in the editor's decompressed `model.main` buffer.

## Resource directory

The retail resource directory is at:

```text
main offset $3C6A
runtime     $4C6A
entries     108
entry size  22 bytes
```

Each entry is:

```text
+00.w  resource ID
+02.w  first disk sector
+04.w  sector count
+06.l  decompressed size
+0A.l  disk/read size
+0E.l  runtime pointer/state
+12.l  allocation size
```

The current parser also has a structural fallback locator, but `$3C6A/$4C6A` is the stable retail-build location.

## Relevant original loader addresses

The current WHDLoad slave patches the original sector loader at runtime `$BDE4` with its `Load` routine. The original File Imploder decrunch path is around runtime `$BB4C`.

A resource read is therefore not equivalent to a decompressed-resource write:

```text
compressed block is read from Disk.1
        |
        v
original loader/decrunch path
        |
        v
final decompressed resource in game memory
```

This distinction matters to all external editor exports.

## Why a raw editor BIN cannot simply replace the compressed disk read

The editor exports decompressed runtime payloads. For example, a circuit background is exactly `$C800` bytes of plane-major bitmap data.

If that raw `$C800` data is copied over the destination **before** the game executes its normal decrunch step, the original decruncher will interpret the bitmap as an Imploder stream. The replacement must therefore happen only after the original compressed block has been decrunched, or at another proved post-decrunch point.

## Current v1.2 background override — runtime-proven

The development slave's current background mechanism is:

```text
game requests a compressed circuit background
        |
patched Load identifies the matching resource read
        |
normal Disk.1 block is loaded
        |
normal game code performs in-place Imploder decrunch
        |
next resource Load begins
        |
slave replaces the now-decompressed background with external $C800 BIN
        |
normal track setup continues
```

Track setup loads the associated support resources after the background, providing a safe subsequent loader call on which the pending background replacement can be applied.

This path has been confirmed in the game with an editor-exported modified background.

The current source still uses development filenames such as:

```text
indyheat_res39_background.bin
indyheat_res4D_background.bin
```

The final user-facing convention should be track-centric (`track01_background.bin`, etc.); resource IDs should remain an implementation detail.

## Current compact race setup loader

`patch_boot` currently calls `load_race_setups` before the main game patches are installed. The v1.2 source iterates all eleven `$82` race records at runtime `$5902` and looks for `$68` compact setup files.

The current `$68` format scatters selected values back into the original main image/race-linked pit blocks:

```text
$00..$01  race+$28.w        lap count
$02..$05  race+$5C/+5E     flagman screen X/Y
$06..$09  race+$62.l        start/grid world X
$0A..$0D  race+$66.l        start/grid world Y
$0E..$0F  race+$6A.w        orientation/mirror
$10..$67  four $16-byte pit records
```

This mechanism is useful proof that small derived files can safely replace main-resident authored data. It should not be mistaken for the final package architecture: the duplicate Indianapolis event proves that lap count is event-specific and should not remain inseparably baked into a reusable physical-track setup.

## `main.bin` versus derived files

The browser editor currently edits waypoints directly in its decompressed `model.main` buffer and can export the complete `$1206A` modified main image. That export is valuable for reverse-engineering and byte comparison, but the intended normal user workflow is different.

The final model should be:

```text
Disk.1 supplies untouched original executable/resources
track package supplies only authored overrides
WHDLoad inserts those overrides into their proved destinations
```

Therefore `main.bin` should become an **Advanced/Research** export rather than the normal save/deployment mechanism.

Main-resident authored structures such as waypoints and race setup should have compact standalone BIN formats. Importing those files in the editor modifies the in-memory model and reparses it; WHDLoad applies equivalent data to the correct runtime structures.

## User-facing track IDs versus internal resource IDs

The original resource IDs are not naturally numbered in championship order. Final project filenames should therefore use a user-facing track ID rather than `resXX` or race-record numbers.

The intended mapping is documented in [[Track Data and Runtime Setup]]. At runtime, the slave can derive or table-map the original resource/race structures internally; users should not have to know `$39`, `$4D`, or `$5902`.

Where possible, the loader should derive names and mappings from data already present in the game rather than maintain duplicated human-readable name tables. Race names are present in the race records themselves, and resource pointers are present at race-record offsets `+$36`, `+$3A`, `+$3E`, `+$42`.

## Optional playlist architecture

No separate native retail “playlist table” has yet been proved. The current evidence establishes eleven contiguous event/race records for ten physical tracks, but the exact original selector/advance routine remains open.

This does **not** block an external WHDLoad playlist feature.

The clean target architecture is:

```text
native event slot N
        |
        +-- no playlist --> original race record / original behaviour
        |
        +-- playlist --> resolve external track ID for slot N
                              |
                              +--> built-in track 01..10
                              |      reuse its original track structures
                              |
                              +--> extra track 11+
                                     apply external track package data
```

The correct implementation hook should be at, or immediately before, the point where the game has selected the active `$82` race record and begins track setup. Once that pointer/selector is proved, WHDLoad can redirect or populate the active track structures without requiring new permanent entries in the original 108-entry resource directory.

### Mandatory fallback rule

**Absence of `playlist.bin` must preserve the game's normal event sequence and event-local data.**

This is more than a convenience rule. The retail data already demonstrates event-local variation: Indianapolis is event 2 and event 11, using the same physical resources but lap counts 8 and 12 respectively. A no-playlist run must preserve that distinction automatically.

## Additional external components still to implement

The current in-game proof is strongest for the background. The remaining final deployment path still needs:

- post-decrunch replacement for +1 foreground/occlusion;
- replacement for +2 surface data;
- replacement for +3 recovery/heading data;
- standalone waypoint loading;
- versioned reusable track setup separated from event-only overrides;
- optional playlist resolution.

These are tracked only on [[Further Investigation]].
