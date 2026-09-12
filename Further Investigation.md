# Further Investigation

This page is the research ledger for **open questions and future work only**. Stable findings belong in the other wiki pages.

## 1. Identify the exact pre-race waypoint decode routine

Live captures have bracketed the transformation tightly enough for editor modelling but not yet identified the writer itself.

Known boundaries:

```text
first $6230 startup execution       stored/encoded waypoints
$6292                               stored/encoded
$6296                               stored/encoded
$62A2                               stored/encoded
$62A8                               stored/encoded
...
first $58A6 track-setup execution   decoded/runtime waypoints
```

The remaining target is to trace the menu-to-race preparation path leading to the `$65AC -> $58A6` track-setup call and locate the pass that complements the route bytes.

Useful pre-race call sequence around runtime `$6570-$65B0`:

```text
$657C -> $BA4E
$6580 -> $B5B8
$6584 -> $7202
$6594 -> $B6D8
$65A0 -> $BB1A
$65A4 -> $B744
$65AC -> $58A6
$65B0 -> $66B2
```

Static tracing should first determine which of these routines can reach or iterate the waypoint range, then use at most one or two emulator breakpoints to confirm the writer.

## 2. Prove the exact decode scope and zero-sentinel handling

The ordinary six-byte records are proven to decode with bytewise XOR `$FF`.

The end of Indianapolis Route C has a zero six-byte value at runtime address `$3D24` in the stored/decompressed image. Its treatment should be established explicitly before a general-purpose writer assumes that every six-byte slot in the whole `$1108-$3D24` region is complemented.

Questions to close:

- Is `$3D24` outside the complemented range?
- Is it a special terminator/reset value restored after a larger complement pass?
- Are there any non-route bytes inside the apparent contiguous region that must be excluded?

Until this is proved, the editor should keep special/sentinel entries read-only and should encode only descriptor-owned ordinary records.

## 3. Resolve descriptor count/end iteration semantics

Every principal descriptor satisfies:

```text
end - start == count * 6
```

However, the nearest-point and route-setup code load descriptor `+8.w` and use `DBF`, which normally implies `count + 1` loop iterations.

The exact meaning of the `end` pointer and the relationship between adjacent route descriptors must be established before the editor is allowed to resize routes or rewrite descriptor boundaries.

Required proof:

- trace one complete descriptor scan with live pointer/count values;
- establish whether the end point is shared, inclusive, exclusive or deliberately borrowed from the following range;
- check how the final Route C / circuit boundary is treated;
- determine whether descriptor `+8` is modified before any consumer.

## 4. Name the waypoint progress high bit

The low seven bits of decoded waypoint byte `+2` are the progress/checkpoint ordinal. The high bit is independent metadata and appears in structured patterns across routes.

Trace every code path that tests or branches on bit 7 and determine its gameplay role. Preserve it unchanged in the editor until its meaning is proved.

## 5. Recover the exact waypoint-to-screen projection wrapper

Runtime `$B082` is the code-proven world/local-to-surface projection routine, and previous validation showed excellent road-surface agreement.

The remaining implementation task is to recover and document the exact values supplied in `D0`, `D1` and `D2` when route points are projected for diagnostic/editor rendering, including any race-origin, orientation, height/depth or fixed-point preparation performed before `$B082`.

This is required before the next viewer labels a route overlay as exact rather than merely data-correct.

## 6. Complete Route A/B switching semantics

Routes A and B are both normal AI racing lines and the game can switch between them.

Trace the conditions and pointer fields controlling those changes, including:

- nearby-car conflict;
- avoidance/overtaking behaviour;
- random or strategic line choice;
- collision/recovery interaction;
- whether special `+4.w` topology links participate in line switching.

The editor can display both routes now, but should not expose invented strategy labels or tuning controls until these conditions are proved.

## 7. Finish pit/service record layout and human pit geometry

Four approximately 22-byte pit/service records exist per circuit and CPU Route C is the pit/service path.

Complete the field-by-field layout:

- local/world service target;
- screen/service-animation position;
- orientation/entry state;
- car-specific slot selection;
- human pit-entry geometry;
- speed threshold and service-state transition;
- exit/rejoin behaviour.

This is needed before pit placement becomes a normal editor feature.

## 8. Locate the original circuit palettes

The circuit artwork is 5-plane / 32-index data, but the next viewer should render it using the original game palette rather than diagnostic greyscale/index colours.

Locate whether palettes are:

- per circuit;
- shared by groups;
- copied/generated during race setup;
- stored in the main image or another resource.

Then expose palette import/export without changing bitmap indices.

## 9. Car BOB/sprite resources

Identify and document:

- car graphics resources;
- animation frame tables;
- colour/team handling;
- masks and blitter layout;
- draw ordering relative to the foreground/occlusion mask.

This is not required for initial circuit editing but is required for a fuller engine/viewer reconstruction.

## 10. Controlled waypoint editing and WHDLoad round-trip

Once the logical model is integrated, perform a deliberately small test edit rather than immediately writing arbitrary new circuits.

Recommended first experiment:

1. alter one non-critical ordinary waypoint coordinate in decoded logical space;
2. re-encode that six-byte record with XOR `$FF`;
3. inject/load it through a development WHDLoad path;
4. confirm the game performs its normal pre-race decode;
5. verify the modified point appears in live runtime memory and affects AI/projection as predicted;
6. restore the original and repeat with one safe relative link change.

This will prove the full authoring → stored bytes → runtime decode → game-consumer round trip.

## 11. Next viewer/editor release

The next implementation milestone should be a **decoded topology-capable waypoint inspector/editor**, not yet a full ADF compiler.

Recommended scope:

- replace v0.6 stored/raw waypoint semantics with an explicit stored + decoded model;
- remove `link + 13` candidate logic;
- remove authoritative use of affine/auto-fit route placement;
- show decoded progress and independent flag bit;
- show real signed link displacement and target record;
- validate graph links and route boundaries;
- display Routes A/B/C distinctly;
- support logical edits with undo and validation;
- allow controlled export of edited waypoint data/JSON;
- keep direct ADF write-back behind an experimental gate until the sentinel/count tests and WHDLoad round-trip are complete.

## 12. Full circuit compiler / ADF writer

A production writer remains a later stage. It must eventually coordinate:

- route record allocation and descriptor pointers/counts;
- background artwork;
- occlusion map;
- 2bpp surface map;
- recovery/heading field;
- palette data;
- pit/service structures;
- resource packing/allocation;
- File Imploder-compatible output or an alternative WHDLoad development resource path;
- validation that generated circuits load and race correctly.

Do not design this around the old v0.6 waypoint projection or the superseded `NEG / +13` model.
