# Indy Heat (Amiga) — Circuit Reverse Engineering Wiki

This wiki records the current stable reverse-engineering model for the Commodore Amiga version of **Indy Heat**, with particular emphasis on circuit resources, waypoint/path data, race behaviour and development of a practical circuit editor.

The working retail image is the 901,120-byte `Disk.1` ADF.

The current HTML5 tool is **Circuit Editor v0.11**. Current repository `master` is the implementation authority.

## Wiki pages

- [[Track Data and Runtime Setup]] — disk organisation, executable/runtime setup, circuit resources, race descriptors, palettes, track loading and coordinate projection.
- [[Waypoint, AI and Car Behaviour]] — six-byte waypoint format, runtime decoding, route topology, logical sequence/progress, AI behaviour, lap checking and current editor rules.
- [[Further Investigation]] — unresolved questions and future research/output-tool work only.

## Current project state

The project has moved beyond a research viewer into a functioning experimental circuit editor.

The waypoint storage format is known sufficiently to:

- decode ordinary six-byte waypoint records into the representation consumed by normal game code;
- display Routes A, B and C separately;
- display real relative route-link topology;
- distinguish physical waypoint identity from logical sequence/progress;
- move waypoints directly in the circuit view;
- edit waypoint X/Y, sequence, high-bit flag and link fields;
- re-encode modified records into the decompressed main image;
- export waypoint patches and a complete modified decrunched main image for WHDLoad development testing.

The editor is **not yet a complete new-circuit compiler or retail ADF writer**.

## Proven waypoint storage conversion

Live emulator captures prove that ordinary six-byte waypoint records in the decompressed main image are stored as the bytewise complement of the normal runtime representation.

Example Illinois record:

```text
stored:
00 3E FF 1C FF F9

runtime:
FF C1 00 E3 00 06
```

Therefore:

```text
runtime_byte = stored_byte XOR $FF
```

The older `NEG / NOT / +13` interpretation is superseded and must not be reintroduced.

## Stable circuit model

Each circuit uses four principal compressed resources plus race/waypoint data held in the main executable:

| Layer | Format | Purpose |
|---|---|---|
| Background | 320×256, 5 bitplanes (`$C800`) | Circuit artwork |
| Foreground | 320×256, 1bpp (`$2800` / `$2804`) | Behind-scenery / occlusion mask |
| Surface | 160×112, 2bpp (`$1180`) | Normal, collision/recovery and two slowdown classes |
| Recovery | 40×28 bytes (`$0460`) | Collision recovery / heading field |
| Routes | Three descriptors of six-byte records | AI routing and race progress/checkpoint data |

For `$2804` foreground resources the bitmap starts at byte 0. The additional four bytes trail the bitmap.

## Route model

Three route descriptors exist per race:

```text
A = normal AI racing line
B = alternate normal AI racing line
C = third/reference/service route
```

The wording for Route C is deliberately cautious.

It is **proven** that CPU service/pit behaviour selects the third descriptor. However, Route C's complete role is not yet established. Its geometry and sequence layout also make a reference/progress role plausible, particularly for human lap/checkpoint handling.

Do not reduce Route C to simply “the pit line” until the human progress pointer chain is traced.

## Physical waypoint versus Sequence

Every six-byte record has a physical location in the route table. The editor assigns this a route-local ID such as:

```text
A00
A01
A02
...
```

This physical ID is not the same thing as the game's logical race sequence.

The low seven bits of decoded byte `+2` are used as:

```text
sequence = point[2] & $7F
```

Multiple physical waypoints may carry the same sequence number.

The editor therefore keeps separate:

```text
physical waypoint ID
logical Sequence
relative route Link
screen position
```

These concepts must not be conflated.

## Current editor — v0.11

The current editor:

- automatically attempts to load repository `whdload/data/Disk.1` at startup;
- retains manual Open/Drop as fallback;
- renders the verified original game colour palette by default;
- retains monochrome display;
- supports independent track-background and overlay opacity;
- supports 2× / 3× / 4× editor zoom;
- draws high-resolution waypoint markers, labels and recovery arrows over the pixel-accurate artwork;
- allows Route A/B/C visibility independently;
- prevents hidden routes from being selected;
- allows waypoint labels to show physical ID or logical Sequence;
- provides a yellow **Sequence Groups** overlay joining geographically related points with the same sequence;
- uses route-local route-link display;
- allows click/list selection and drag-to-move editing;
- edits decoded logical waypoint values rather than complemented storage bytes;
- validates links, sequence ranges and descriptor data;
- exports PNG, research JSON, waypoint-patch JSON, raw resources and a modified decrunched main image.

Yellow Sequence Group lines are an **editor equivalence aid**, not game route links.

## Original colour palette

A genuine original Illinois `r1.iff` rip established the correct 32-colour Amiga palette used by the current editor:

```text
$888 $000 $FDC $FFF
$333 $666 $999 $CCC
$954 $F81 $FA6 $FFA
$449 $77B $66C $88F
$AAF $CCF $F99 $FCA
$C74 $CB2 $C90 $DD0
$080 $1B0 $6D0 $9F0
$900 $C00 $B33 $F00
```

The ILBM is 320×256 with five active bitplanes and a genuine 32-colour CMAP.

The editor searches the decrunched main image and decompressed resources for this exact `$0RGB` sequence when a disk is loaded.

The exact original in-game source/location of the palette still requires final documentation; the palette values themselves are established from the original rip.

## Evidence standard

Stable findings in this wiki are based on one or more of:

- direct 68000 code use;
- exact data arithmetic;
- controlled emulator memory captures;
- live read/write/execute watchpoints;
- agreement between static and runtime data;
- objective road/surface projection validation;
- exact original graphics/palette rips.

Anything still requiring proof belongs in [[Further Investigation]].

## Important superseded interpretations

Do not reintroduce:

- resource `+2` as a 1bpp mask;
- resource `+3` as a bitmap;
- four-byte prefix skipping for `$2804`;
- race-to-artwork matching by simple list position;
- race `+$6A` as a direct bitmap flip;
- fixed affine route projection such as `X×2 / Y+128`;
- storage-order lines as route topology;
- treating stored `+4.w` as a runtime link;
- `link + 13`;
- `NEG / NOT / +13` waypoint conversion;
- physical waypoint number as the logical lap sequence;
- Route C as definitively and exclusively “the CPU pit route”.
