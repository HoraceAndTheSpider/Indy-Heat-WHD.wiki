# Disk Image, Loader and Runtime Resource Map

This page is the **mandatory binary/data starting point** for Indy Heat Amiga reverse-engineering work.

Its purpose is to stop new threads from spending time rediscovering how `Disk.1` is laid out, how the main program is unpacked, how the resource directory works, or how the already-proven race/track formats are reached. It is a stable technical reference, not a chronological research log.

If current `master` still matches the invariants on this page, **inherit them and continue from the actual open question**. Re-open them only if current code/data produces contradictory evidence.

---

## 1. Working authority

Use, in this order:

1. current `master` of `HoraceAndTheSpider/Indy-Heat-WHD`;
2. `AGENTS.md`;
3. this page;
4. the task-specific wiki page;
5. current implementation/tests under `app/`;
6. current WHDLoad source under `whdload/`.

The repository-root `README.md` is an early viewer-era document and contains superseded statements. Do not use it to override the current wiki, `AGENTS.md`, `app/README.md`, tests, or source.

### Baseline when this page was written

- repository `master`: `c9b2d1d1a2ed3c0b2ca7cbca97ce5efc55ae0936`
- authoritative disk image: `whdload/data/Disk.1`
- size: **901,120 bytes**
- current Git blob SHA: `c072bbacb3dd1d7ee5759e2ecdce2df7cca3cb61`

The Git blob SHA is the Git object identity for the file, not a plain-file SHA-1. Future agents should compare the current blob/size with this baseline rather than assuming the recorded commit must remain current.

If the `Disk.1` blob is unchanged, do **not** reconstruct it from GitHub connector/Base64 fragments and do **not** repeat a whole-disk discovery pass.

---

## 2. Disk geometry and loader units

`Disk.1` is a normal 901,120-byte Amiga DD image:

- 1,760 sectors;
- 512 bytes per sector;
- 80 cylinders × 2 sides × 11 sectors × 512 bytes.

The WHDLoad slave confirms that game load requests are sector-based. Its `Load` wrapper converts:

```text
byte offset = sector * 512
byte length = sector count * 512
```

before calling `resload_DiskLoad`.

This sector/byte distinction matters throughout the reverse engineering. Resource-directory sector values are **not byte offsets** until multiplied by 512.

Relevant source:

```text
whdload/IndyHeatHD (1.1).asm
```

---

## 3. Main executable / data image

The main File Imploder block is already identified.

```text
disk sector        22
disk byte offset   $2C00
Imploder magic     EDAM
decompressed size  $1206A
Imploder endOff    $8CBE
packed frame size  $8CF0
```

The packed frame size follows the parser's proven rule:

```text
packedSize = endOff + $32
```

The WHDLoad bootstrap deliberately reads a slightly larger sector-aligned region:

```text
source offset      $2C00
read size          $8E00
staging address    $30600
original decrunch  $30316
```

Do not confuse the `$8E00` disk read with the actual `$8CF0` File Imploder frame length.

After the game's boot copy, decompressed main-image file offset zero corresponds to runtime address `$1000`:

```text
runtime address = main file offset + $1000
main file offset = runtime address - $1000
```

This rule is already used by the editor for runtime pointers such as waypoint descriptors. Do not re-infer a new base from individual pointer examples unless current code/data contradicts it.

---

## 4. Existing File Imploder implementation

The current executable specification is:

```text
app/indyheat.js
```

The current full-disk regression is:

```text
app/test_node.js
```

The parser recognises these File Imploder magics:

```text
IMP!  ATN!  BDPI  CHFI  Dupa  EDAM  FLT!  M.H.  PARA  RDC9
```

For a block beginning at offset zero:

```text
+0   4 bytes   magic
+4   long      decompressed output length
+8   long      endOff
```

and:

```text
packedSize = endOff + $32
```

The current retail-disk regression expects **96 discoverable Imploder blocks**.

### Mandatory rule

Use the checked-in `explode()` / `makeDiskModel()` implementation or an exact port of it.

Do **not** write another decruncher merely because a new thread has started. If a new decoder disagrees with the existing one, treat the disagreement as a bug to resolve, not as permission to discard the existing model.

In particular, do not rebuild `Disk.1` from partial Base64 chunks exposed by a connector. A truncated/corrupted reconstruction can produce plausible-looking but invalid decrunch output.

---

## 5. Resource directory

The resource directory is in the decompressed main image at:

```text
main file offset   $3C6A
runtime address    $4C6A
entry size         22 bytes ($16)
entry count        108
resource IDs       $00–$6B
```

The current parser layout for each entry is:

| Offset | Size | Meaning used by current code |
|---|---:|---|
| `+$00` | word | sequential resource ID |
| `+$02` | word | disk sector |
| `+$04` | word | sector count |
| `+$06` | long | decompressed/output length |
| `+$0A` | long | read size |
| `+$0E` | long | runtime pointer |
| `+$12` | long | allocation size |

The table begins at ID `$00` and advances in 22-byte records. The current regression requires 108 entries.

To fetch a resource:

```text
disk byte offset = entry.sector * 512
```

then parse/decompress the File Imploder block beginning there.

There are more resource-directory entries than unique Imploder blocks. Do not assume "108 resources" means "108 different compressed blocks"; aliases/re-use are possible and the current whole-disk scan finds 96 blocks.

### Mandatory rule

For known resources, use the resource directory.

A raw whole-disk magic scan is useful as a diagnostic/manifest, **not** as the normal way to rediscover where resource `$05`, `$0F`, `$39`, etc. live.

---

## 6. Circuit resource groups

The ten established circuit base resource IDs are:

```text
$39  $3D  $41  $45  $49  $4D  $5A  $5E  $62  $66
```

Each circuit uses four consecutive resources:

| Relative ID | Decompressed size | Proven representation |
|---|---:|---|
| `base+0` | `$C800` | 320×256, 5-plane circuit artwork |
| `base+1` | `$2800` or `$2804` | 320×256, 1bpp foreground/occlusion bitmap |
| `base+2` | `$1180` | 160×112 packed 2bpp surface map |
| `base+3` | `$0460` | 40×28 byte heading/recovery field |

### `base+1`

For `$2804` variants:

```text
bytes $0000–$27FF   320×256 1bpp bitmap
bytes $2800–$2803   trailing non-bitmap data
```

The bitmap starts at byte zero. Do not apply the old four-byte leading-offset interpretation.

### `base+2`

`$1180 = 4480` bytes encodes a **160×112** grid of 2-bit cells, four cells per byte, high pair first. Each logical cell covers 2×2 gameplay pixels over 320×224.

Do not reinterpret this as a 1bpp mask.

### `base+3`

`$0460 = 1120` bytes is a **40×28 byte grid**, one value per 8×8 gameplay cell over 320×224.

Do not reinterpret this as a bitmap mask.

---

## 7. Race/event records and resource-group link

The retail main image contains the current race/event record table at:

```text
main file offset   $4902
record size        $82
records parsed     11
```

The first ten correspond to the playable circuit/event set used by the editor.

The current code proves that race-record field `+$36` points to `+$02` inside the first resource-directory entry for that circuit. The base resource ID is therefore derived from the pointer and the 22-byte directory stride, rather than guessed from visual order.

Equivalent current-code relationship:

```text
resourceTableRuntimeBase = $4C6A

baseResourceId =
    (raceRecord[+$36].l - (resourceTableRuntimeBase + 2)) / 22
```

Use the dedicated waypoint/AI wiki page for the three route descriptors and six-byte waypoint semantics. Do not duplicate that investigation here.

---

## 8. Race palette: authoritative rendering reference

The authoritative 32-colour race palette is the exact CMAP from the original Illinois `r1.iff` rip.

Amiga `$0RGB` words:

```text
888 000 FDC FFF 333 666 999 CCC
954 F81 FA6 FFA 449 77B 66C 88F
AAF CCF F99 FCA C74 CB2 C90 DD0
080 1B0 6D0 9F0 900 C00 B33 F00
```

This is already embedded in `app/indyheat.js` as `VERIFIED_TRACK_PALETTE_WORDS`.

The current editor searches decompressed data for an **exact** 64-byte copy of this sequence and otherwise retains the verified `r1.iff` CMAP as the rendering reference.

Do not return to "looks like a palette" heuristics or silently quantise/reorder these colours.

---

## 9. Proven four-plane race-object rendering

This is now a stable graphics-format fact and should not be re-derived in every graphics thread.

For the four-plane race-object format:

- frame header `+$08` is the transparent **source colour index**;
- that source index is transparent regardless of its otherwise mapped display colour;
- opaque 4-bit source pixels are mapped into the 5-plane race display palette by colour bank.

Mapping:

```text
source  0–3   -> display  4–7
source  4–7   -> display 12–15
source  8–11  -> display 20–23
source 12–15  -> display 28–31
```

Equivalent formula for an opaque source index `s`:

```text
display = s + 4 * ((s >> 2) + 1)
```

### Flag Man ground truth

The user-supplied `FlagMan.iff` is the rendering ground truth:

```text
dimensions          22×20
planes              5
transparent colour  0
palette             exact 32-colour race palette above
```

Resource `$0F`, frame 26, matches the supplied IFF exactly at placement `(7,4)` when decoded using the proven transparency/palette mapping.

The following `$0F` frames have been identified as the starting-gun animation.

### Rendering path

The race objects under current investigation use the game's BOB/blitter path. The sprite-vs-BOB question is closed for this strand.

Do **not** restart a hardware-sprite register hunt merely because the actual racing-car frames remain to be located.

---

## 10. Graphics identifications that must be preserved

These corrections are established and should survive thread changes:

- `FlagMan.iff` is the reference image described above.
- resource `$0F` frame 26 is an exact Flag Man match.
- `$0F` frames 26 onward belong to the starting-gun animation.
- the final 12-frame sequences already identified in resource `$05` are pit-crew death/chalk aftermath material.
- resource `$12` is **Gasoline Alley artwork**, not the racing-car bank.
- graphical identity must not be assigned from frame count or vague resemblance alone; use exact image comparison, data structure, and/or a traced consumer.

At the current checkpoint, the actual normal racing-car graphics and the real lap-number/lap-counter graphics are still open targets. Their being unresolved is **not** evidence that the established disk/resource/object-format work should be reopened.

---

## 11. Things a new thread must not redo

Unless current `master` contradicts this page, do not spend a new thread on any of the following:

1. rediscovering that `Disk.1` is 1,760 × 512-byte sectors;
2. reconstructing the committed disk from connector/Base64 fragments;
3. locating the main program by another blind disk sweep;
4. writing another File Imploder decoder;
5. rediscovering main output size `$1206A`;
6. rediscovering the resource directory at main `+$3C6A`;
7. rediscovering its 22-byte entry layout or 108-entry count;
8. rediscovering the ten four-resource circuit groups;
9. treating `+$1180` as a 1bpp mask;
10. treating `+$0460` as a bitmap;
11. reintroducing the old `+$2804` leading-offset error;
12. guessing a race palette instead of using the verified CMAP;
13. reopening race BOBs as a hardware-sprite question;
14. identifying graphics purely from frame counts or loose resemblance.

The correct next step is always to start from the **specific unresolved consumer/data question**.

---

## 12. Minimal startup procedure for a new thread

A fresh thread should be able to begin with:

1. inspect current `master` and read `AGENTS.md`;
2. compare current `Disk.1` size/blob with the baseline above;
3. read this page;
4. read only the task-specific wiki page(s);
5. inspect the relevant current source/tests;
6. inherit all matching stable facts;
7. work only on the remaining open question;
8. integrate any newly proved result into the owning wiki page and remove it from `Further Investigation` if closed.

A disk/blob mismatch, failing regression, or concrete contradictory runtime evidence is a valid reason to re-open a settled item. A new conversation is not.

---

## 13. Executable evidence in the repository

Future work should prefer these checked-in sources over old chat prose:

```text
AGENTS.md
app/README.md
app/indyheat.js
app/test_node.js
app/test_waypoints.js
app/research-notes.md
whdload/IndyHeatHD (1.1).asm
whdload/data/Disk.1
```

Key current regression expectations in `app/test_node.js` include:

```text
96 Imploder blocks
main decompressed size $1206A
resource table main +$3C6A
108 resource entries
track background $C800
track +1 $2800/$2804
track +2 $1180
track +3 $0460
```

If these pass, use them as the foundation and move on.
