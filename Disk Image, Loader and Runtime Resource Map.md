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

## WHDLoad implementation

The development slave now contains enough custom runtime behaviour to deserve its own canonical page:

[[WHDLoad Runtime Overrides and Custom Track Loading]]

That page documents:

- `patch_boot` compact setup application;
- patched sector loader behaviour;
- the runtime-proven `$C800` background override;
- the exact native event pointer/advance/sentinel code;
- optional playlist insertion;
- Track 11+ staging design.

This page retains only the disk/resource-loader facts needed to understand those patches.

## `main.bin` versus derived files

The browser editor edits some authored structures directly inside its decompressed `model.main` buffer and can export the complete `$1206A` modified image.

That is a useful **Advanced/Research** artefact, not the intended normal deployment unit.

The target model is:

```text
Disk.1 supplies untouched original executable/resources
track package supplies authored overrides
WHDLoad inserts those overrides into proved destinations
```

Main-resident structures such as routes and race setup therefore need compact standalone track components.

## Race record resource references

The four longs at race offsets `+$36/+$3A/+$3E/+$42` point to the `+2.w` first-sector field in four consecutive resource-directory entries.

This directly links a `$82` race record to its +0/+1/+2/+3 physical track resources.

The user-facing mapping is documented in [[Track Data and Runtime Setup]].

## Native event progression

The active event pointer is now code-proven; it is **not** an unresolved loader question.

The game keeps it at `A6+$3DD6`, starts at `$5902`, advances by `$82`, and terminates at the negative-word sentinel at `$5E98`.

See [[Race, Car and Pit Runtime Structures]] for the code trace and [[WHDLoad Runtime Overrides and Custom Track Loading]] for playlist implications.

## Remaining loader work

Still open:

- deterministic raw replacement for +1 foreground;
- +2 surface replacement;
- +3 recovery replacement;
- standalone waypoint loading;
- versioned reusable track setup;
- Track 11+ resource staging.

These are tracked only on [[Further Investigation]].

For the user-facing save/import model built on these structures, see [[Editor and Track Package Workflow]].
