# Disk Image, Loader and Runtime Resource Map

This page documents the stable disk/resource-loader model and how the WHDLoad development path applies edited data without rebuilding the retail ADF.

See also [[Track Data and Runtime Setup]] for circuit/event organisation and [[Race, Car and Pit Runtime Structures]] for race-record fields.

## Retail disk baseline

The authoritative retail image in the repository is:

```text
whdload/data/Disk.1
size: 901,120 bytes
Amiga DD sectors: 1,760 × 512 bytes
Git blob: not treated as invariant; championship/save writes may legitimately change the image
```

Although it is a standard-size ADF, the game treats it largely as a raw-sector resource store.

The current WHDLoad slave deliberately preserves the original game's sector write path. A write request reaches `resload_SaveFileOffset` against `Disk.1`, using a byte length of `sectorCount * 512` and a byte offset of `sector * 512`. Championship/result persistence can therefore change the repository/user copy of `Disk.1` without changing executable or resource content.

For reverse-engineering comparisons, do **not** use the whole-file Git SHA as a structural fingerprint. Compare the relevant sector range, resource-directory entry or decompressed resource instead. A future Slave refinement may redirect the saved block to a separate high-score/results file, but that is not the current implementation.


Sector geometry is conventional Amiga DD:

```text
80 cylinders × 2 sides × 11 sectors × 512 bytes
```

The WHDLoad sector-loader wrapper converts the game's sector requests as:

```text
byte offset = sector * 512
byte length = sector count * 512
```

Resource-directory sector fields are therefore sector numbers, not byte offsets.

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


The main block has the additional proved File Imploder values:

```text
Imploder endOff    $8CBE
packed frame size  $8CF0
bootstrap read     $8E00 bytes
staging address    $30600
original decrunch  $30316
```

The sector-aligned `$8E00` bootstrap read is deliberately larger than the actual `$8CF0` Imploder frame.

## File Imploder parser baseline

The checked-in parser/decrunch implementation is `app/indyheat.js`; the full-disk regression is `app/test_node.js`.

Recognised File Imploder magics are:

```text
IMP!  ATN!  BDPI  CHFI  Dupa  EDAM  FLT!  M.H.  PARA  RDC9
```

For a block at offset zero:

```text
+00  4 bytes  magic
+04  long     decompressed output length
+08  long     endOff

packedSize = endOff + $32
```

The current retail regression expects **96 discoverable Imploder blocks**. There are 108 resource-directory entries because entries can alias/re-use compressed blocks.

Use the existing `explode()` / `makeDiskModel()` path rather than creating a new decruncher or locating known resources by raw magic scanning. Whole-disk scanning is diagnostic only; the resource directory is authoritative for known resource IDs.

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

## Located music and sound resources

Audio is resource-backed rather than absent from the Disk.1 model. Current narrow findings are:

```text
$01  182,004 bytes  starts "BIGRUN"
$51   26,308 bytes  starts "BIGRUNHISCORE"
```

Both contain tracker-style instrument/sample names (`ST-..`, drum/hat/bass-style labels), making them the strong leads for the main and high-score music data respectively. Their exact player/module format has not yet been documented because no current editor/runtime task depends on it.

The original executable also contains an audio resource table adjacent to runtime `$D0D0` which references resources `$24..$37` with playback values; resource `$30` appears twice with different values. This is the main sound-effect/sample family. Storage is mixed: many entries begin with a `KLUD` header followed by an output length matching the resource entry, while others in the same audio table use the normal Imploder resource path.

This settles **where** the main music and sound-effect data live. Individual `$24..$37` effect names and the exact `$01/$51` music format remain optional identification work on [[Further Investigation]], not a reason to rescan Disk.1.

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

## Historical v1.2 background override — runtime-proven stepping stone (superseded)

The earlier development slave background mechanism was:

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

This path was confirmed in the game with an editor-exported modified background. It is retained here because it proved the required post-decrunch timing, but it is **not** the current custom-circuit storage architecture.

That historical development path used filenames such as:

```text
indyheat_res39_background.bin
indyheat_res4D_background.bin
```

The final user-facing convention should be track-centric (`track01_background.bin`, etc.); resource IDs should remain an implementation detail.


## Current custom-resource architecture

The v1.2 deferred replacement above was superseded after allocator corruption was isolated to custom writes into retail-owned destinations.

The current architecture retains the proved direct high-memory loading for active `circuit_10+` graphical resources:

```text
$80000  background
$8D000  foreground
$90000  surface
$92000  recovery
```

Four private resource-directory entries at `$95500` point at those payloads. The reusable active `$82` race record now lives at `$95600`; only that disposable record is repointed. The global retail resource directory and the ten built-in source race records remain unchanged. Known retail allocator/load/free call sites are bypassed only while the private entries refer to the dedicated custom range.

This is the current answer to deterministic +0/+1/+2/+3 replacement. Do **not** restart the old “how do we replace foreground/surface/recovery?” investigation from the v1.2 state.

See [[WHDLoad Runtime Overrides and Custom Track Loading]] for the complete active-arena map.

## WHDLoad implementation

The development slave now contains enough custom runtime behaviour to deserve its own canonical page:

[[WHDLoad Runtime Overrides and Custom Track Loading]]

That page documents:

- `patch_boot` compact setup application;
- patched sector loader behaviour;
- the historical post-decrunch `$C800` background proof and the current fixed high-memory replacement;
- the exact native event pointer/advance/sentinel code and the count-driven custom replacement;
- playlist/custom-package insertion;
- the reusable high-memory asset arena and `$95600` active race record.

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

## Unresolved loader/runtime work

All genuinely unresolved loader/runtime questions are tracked **only** on [[Further Investigation]]. The former v1.2 list of foreground/surface/recovery replacement and Track-11+ staging tasks is intentionally removed because test 34 has already supplied the current implementation.

For the user-facing save/import model built on these structures, see [[Editor and Track Package Workflow]].
