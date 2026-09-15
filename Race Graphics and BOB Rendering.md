# Race Graphics and BOB Rendering

This page records the established format used by the active-race BOB/object graphics and the editor-safe way to decode those graphics directly from `Disk.1`. The aim is that later editor work can consume the original game data rather than relying on pre-ripped artwork or repeating the reverse engineering.

## Race graphics are BOBs

The active-race animated objects covered here are blitter objects (BOBs), not Amiga hardware sprites. Treat that as established project context unless direct runtime evidence later contradicts it.

Resources `$05` through `$0F` all parse cleanly as a common self-describing object stream. `$05-$0C` and `$0F` use four-plane records; `$0D-$0E` use five-plane records.

## Object record format

Each frame starts with a 12-byte big-endian header followed immediately by planar pixel data.

| Offset | Size | Meaning |
|---|---:|---|
| `+$00` | word | Width in pixels |
| `+$02` | word | Height in pixels |
| `+$04` | word | Horizontal origin/alignment value |
| `+$06` | word | Vertical origin/alignment value |
| `+$08` | word | **Transparent source-colour index** |
| `+$0A` | word | Plane count |

Rows are word padded:

`row_bytes = ceil(width / 16) * 2`

The payload is **plane-major**: every row of plane 0, followed by every row of plane 1, then the remaining planes. It is not row-interleaved.

The origin words should be retained as signed 16-bit values for later placement/composition work.

## Transparency and four-plane colour mapping

Transparency is tested before any palette remapping. If a decoded source pixel equals the frame's `+$08` value, that pixel is transparent and should produce alpha 0 in an editor rip.

For an opaque four-plane source pixel `s`, the five-plane race-display index is:

`display = s + 4*((s >> 2) + 1)`

Equivalent groups are:

| Stored source | Race display |
|---|---|
| `0-3` | `4-7` |
| `4-7` | `12-15` |
| `8-11` | `20-23` |
| `12-15` | `28-31` |

This explains the four red / grey / yellow / blue object families without treating the four stored bitplanes as display colours `0-15`.

For five-plane records the stored pixel is already the display index `0-31`.

## Race palette comes from `Disk.1`

The renderer no longer depends on `FlagMan.iff` for either pixels or palette data.

In the current retail build, the decrunched main image contains the exact 32-colour race palette at:

`main + $5534`

This is a 64-byte sequence of 32 big-endian Amiga 12-bit RGB words. The editor can therefore obtain the palette directly after the normal `Disk.1` main-program decrunch.

The words are:

`$888,$000,$FDC,$FFF,$333,$666,$999,$CCC,$954,$F81,$FA6,$FFA,$449,$77B,$66C,$88F,$AAF,$CCF,$F99,$FCA,$C74,$CB2,$C90,$DD0,$080,$1B0,$6D0,$9F0,$900,$C00,$B33,$F00`

`FlagMan.iff` was useful as an external regression proof while the renderer was being established, but it is **not an extraction dependency** and must not be composited into a resource rip.

## Flag man — resource `$0F`

Resource `$0F` is the flag-man / starting-gun object bank.

- decompressed size: **2,704 bytes**
- frame count: **36**
- format: four-plane race-object records
- frames `26-35`: user-confirmed starting-gun animation

Resource `$0F` frame 26 is the renderer regression point. Its record is `10×5`, origin `(5,4)`, transparent source index `4`, four planes. Decoding it plane-major, testing source transparency first and applying the four-plane display remap reproduces the matching patch in the supplied 22×20 `FlagMan.iff` at `(7,4)` with zero pixel mismatches.

That comparison proves the decoder. It does **not** mean the 22×20 IFF background belongs in the rip. A pure resource rip of `$0F` contains only the 36 individual object records, with transparent source pixels exported as alpha 0.

## Other decoded race-object banks

The same decoder now applies mechanically to the other known banks. These frame counts are strict whole-resource parses; no bytes are left over.

| Resource | Frames | Current role/status |
|---|---:|---|
| `$05` | 304 | Pit crew — established. Four colour families of 76 frames. The last 12 within each family are the previously identified run-over/death/chalk-outline aftermath sequence. |
| `$06` | 64 | Car-damage/debris effects — strong data/visual evidence; exact draw-consumer proof remains desirable. Four colour families of 16 frames. |
| `$07` | 11 | Smoke-plume effect bank — strong data/visual evidence; exact damaged-car consumer link remains to be proved. |
| `$08` | 64 | PIT-board attendants — established. Four colour families of 16 frames. |
| `$09` | 56 | Unresolved race-object/effect bank. |
| `$0A` | 33 | High-damage **car-on-fire overlay** — in-game identity confirmed by user review. |
| `$0B` | 26 | **Out-of-fuel overlay** — in-game identity confirmed by user review. The exact internal grouping/split remains unresolved and should not yet be encoded as a format rule. |
| `$0C` | 25 | Unresolved race-object/effect bank. |
| `$0D` | 17 | **Speedometer** animation — in-game identity confirmed; three gauges are displayed low on the race screen. |
| `$0E` | 6 | Companion **speedometer / pit-status overlay** bank — contains the pit/status text associated with the gauge. A blank/default-restoration rectangle is a plausible interpretation of one record but remains inference rather than a proved semantic. |
| `$0F` | 36 | Flag man / starting gun — established. |

Where a role remains unresolved, it should stay unresolved in the editor until its game consumer is traced. User-confirmed visual/gameplay identities are recorded as such and are not presented as code-proven consumer traces. Correct decoding by itself does not prove gameplay semantics.

## Editor implementation

A reusable `indyheat_race_graphics.js` decoder has been produced around the existing `IndyHeatTools.makeDiskModel()` path. The intended editor flow is:

1. load and decrunch `Disk.1` using the existing disk model;
2. read the race palette from decrunched main `+$5534`;
3. load a resource using the existing resource directory/decrunch path;
4. parse its sequence of 12-byte-header object records;
5. decode plane-major source pixels;
6. test `+$08` transparency in source-colour space;
7. apply the four-plane race-display mapping when required;
8. expose RGBA frames to the editor without using any external IFF or PNG assets.

Pre-ripped PNGs are therefore review/debug artefacts only. The finished editor should generate these graphics directly from the user's `Disk.1`.

## Related pages

- [[Disk Image, Loader and Runtime Resource Map]]
- [[Track Data and Runtime Setup]]
- [[Waypoint, AI and Car Behaviour]]
- [[Further Investigation]]
