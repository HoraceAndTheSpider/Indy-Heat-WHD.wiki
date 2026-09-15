# Race Graphics and BOB Rendering

This page records the verified graphics format used for the race-scene BOBs and the editor-safe extraction of those graphics. It is intended to prevent future investigation threads from re-deriving already-established rendering behaviour.

## Race BOB renderer

The race-scene animated objects are treated as **BOBs rendered through the blitter**, not Amiga hardware sprites. This is established project context and should not be reopened unless later runtime evidence directly contradicts it.

The four-plane race-object records use a 12-byte header followed by four planar bitplanes.

| Offset | Size | Meaning |
|---|---:|---|
| `+$00` | word | Width in pixels |
| `+$02` | word | Height in pixels |
| `+$04` | word | Horizontal origin/alignment value |
| `+$06` | word | Vertical origin/alignment value |
| `+$08` | word | **Transparent source colour index** |
| `+$0A` | word | Plane count; `4` for this format |

Rows are word padded:

`row_bytes = ((width + 15) // 16) * 2`

The bitmap payload is **plane-major**: all rows of plane 0, then all rows of plane 1, then plane 2, then plane 3. Treating the data as row-interleaved produces incorrect pixels.

### Four-plane source colours on the five-plane race display

A source pixel equal to the frame's `+$08` source index is transparent and is not drawn.

Every other stored four-bit source colour `s` is remapped into the 32-colour race display as:

`display = s + 4*((s>>2)+1)`

Equivalent groups:

| Stored source | Race display |
|---|---|
| `0-3` | `4-7` |
| `4-7` | `12-15` |
| `8-11` | `20-23` |
| `12-15` | `28-31` |

This mapping is independently consistent with the four red / grey / yellow / blue families in resource `$06`.

The authoritative race palette is the 32-colour palette in the supplied `FlagMan.iff`; it is byte-for-byte identical to the current `race_palette.json` used during extraction.

## Flag man — resource `$0F`

Resource `$0F` is the flag-man animation bank.

- decompressed size: **2,704 bytes**
- frame count: **36**
- format: the four-plane race-BOB format above
- static rendering ground truth: supplied `FlagMan.iff`
- `FlagMan.iff`: **22×20**, five planes, display colour `0` transparent

### Exact rendering proof

Resource `$0F` frame 26 has:

- width `10`
- height `5`
- horizontal origin `5`
- vertical origin `4`
- transparent **source** index `4`
- four planes

After plane-major decoding and the proven source-to-display colour transform, its opaque pixels match `FlagMan.iff` **exactly** at `(7,4)`.

Using the common normalised overlay anchor `(12,8)` gives:

- `x = 12 - x_origin`
- `y = 8 - y_origin`

For frame 26 this gives `(7,4)`, exactly reproducing the ground-truth location. All `$0F` records fit the same 22×20 editor canvas using this alignment. In this bank the vertical origin is `height-1`, so every animated overlay ends on the same `y=8` baseline.

For full editor preview frames, start with the 22×20 `FlagMan.iff` base and overlay the selected `$0F` patch at that normalised position. Pixels whose stored source value equals the frame's transparent source index **leave the base pixel unchanged**; they do not clear it to display colour 0.

As a further exact check, compositing frame 26 in this way leaves the complete 22×20 `FlagMan.iff` unchanged pixel-for-pixel.

### Animation ranges

The visible sequences are:

| Frames | In-game animation |
|---|---|
| `0-12` | White flag shown on the final lap |
| `13-25` | Chequered flag when the first player completes the final lap |
| `26-35` | Starting-gun animation |

These ranges should be retained by the track editor rather than presenting the 36 records as one undifferentiated sequence.

### Extraction output

The corrected rip consists of 36 native **22×20 indexed PNGs** using the exact 32-colour race palette and transparent display index 0. The extraction package also retains each raw decoded overlay patch and machine-readable per-frame metadata so the editor can reproduce the original composition rather than relying on a flattened preview.

## Graphics work still to be consolidated here

The next graphics banks should be added to this same page as they are completed, rather than starting new reverse-engineering notes. The immediate sequence is pit-board attendants, pit crew, racing cars and lap-counter graphics.
