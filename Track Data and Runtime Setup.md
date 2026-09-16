# Track Data and Runtime Setup

This page describes the ten physical circuits, their four principal resources, the eleven retail event records, and the intended track-package/playlist model.

For disk-loader details see [[Disk Image, Loader and Runtime Resource Map]]. For route and AI data see [[Waypoint, AI and Car Behaviour]]. For the `$82` event/race structure see [[Race, Car and Pit Runtime Structures]].

## Physical tracks and retail resources

Each physical circuit uses four principal resource-directory entries:

```text
base+0  $C800        320×256 × 5-plane background artwork
base+1  $2800/$2804  320×256 × 1bpp foreground/occlusion bitmap
base+2  $1180        160×112 × 2bpp surface classification
base+3  $0460        40×28 bytes recovery/heading field
```

The retail resource groups are:

| Physical track | Background | Foreground | Surface | Recovery |
|---|---:|---:|---:|---:|
| Illinois | `$39` | `$3A` | `$3B` | `$3C` |
| New Jersey | `$3D` | `$3E` | `$3F` | `$40` |
| West Canada | `$41` | `$42` | `$43` | `$44` |
| South California | `$45` | `$46` | `$47` | `$48` |
| East Canada | `$49` | `$4A` | `$4B` | `$4C` |
| Indianapolis | `$4D` | `$4E` | `$4F` | `$50` |
| Michigan | `$5A` | `$5B` | `$5C` | `$5D` |
| Colorado | `$5E` | `$5F` | `$60` | `$61` |
| North California | `$62` | `$63` | `$64` | `$65` |
| Kentucky | `$66` | `$67` | `$68` | `$69` |

Resource-array order is **not** the same as championship/event order.

## User-facing Track 01–10 numbering

Project and WHDLoad filenames should use a simple user-facing track number based on first championship occurrence:

| Track ID | Track | Original event slot(s) | Resource base |
|---:|---|---|---:|
| 01 | Illinois | 1 | `$39` |
| 02 | Indianapolis | 2, 11 | `$4D` |
| 03 | New Jersey | 3 | `$3D` |
| 04 | West Canada | 4 | `$41` |
| 05 | South California | 5 | `$45` |
| 06 | East Canada | 6 | `$49` |
| 07 | Michigan | 7 | `$5A` |
| 08 | Colorado | 8 | `$5E` |
| 09 | North California | 9 | `$62` |
| 10 | Kentucky | 10 | `$66` |

This convention deliberately hides internal `resXX` and `rXX` numbering from ordinary users.

## Background artwork

The background resource is exactly:

```text
320 × 256 × 5 bits = 51,200 bytes = $C800
```

It consists of five contiguous Amiga bitplanes (plane-major). The current editor can import a 320×256 ILBM/IFF, validate/remap it against the proven 32-colour racing palette, and export the `$C800` raw runtime resource.

An editor-exported modified background has been confirmed working in-game through the v1.2 WHDLoad development slave.

## Foreground / occlusion bitmap (+1)

Resource +1 is a 320×256 one-bit bitmap used by the car/BOB draw path to allow moving objects to pass behind bridges, gantries and other foreground scenery.

For `$2804` variants, the bitmap begins at byte 0 and occupies the first `$2800` bytes. The additional four bytes are trailing data; they are **not** a prefix.

## Surface classification (+2)

Resource +2 is 160×112 logical cells packed at two bits per cell. Each cell covers 2×2 gameplay pixels over the 320×224 active race region.

Current code-proven classes:

```text
0  ordinary / no special surface response
1  collision/edge correction path; invokes recovery heading
2  stronger slowdown (speed -= speed >> 5)
3  weaker slowdown   (speed -= speed >> 6)
```

## Recovery / heading field (+3)

Resource +3 is 40×28 bytes, one value per 8×8 gameplay cell. The lookup is approximately:

```text
index = (x >> 3) + (y >> 3) * 40
```

Class-1 surface handling uses this field to choose a corrective heading/direction.

## Eleven event records, ten physical tracks

The retail game contains eleven contiguous `$82` race/event records at main `$4902` / runtime `$5902`:

| Event | Track | Resource base | Lap count (`+$28.w`) |
|---:|---|---:|---:|
| 1 | Illinois | `$39` | 8 |
| 2 | Indianapolis | `$4D` | 8 |
| 3 | New Jersey | `$3D` | 10 |
| 4 | West Canada | `$41` | 10 |
| 5 | South California | `$45` | 11 |
| 6 | East Canada | `$49` | 10 |
| 7 | Michigan | `$5A` | 9 |
| 8 | Colorado | `$5E` | 10 |
| 9 | North California | `$62` | 11 |
| 10 | Kentucky | `$66` | 12 |
| 11 | Indianapolis | `$4D` | 12 |

The repeated Indianapolis record is important evidence about the data model: **a track asset and an event slot are not the same object**. The same physical resource group can be used twice with different event-local settings.

The two Indianapolis records definitely share the same physical resource group. Whether all three waypoint-descriptor pointers/counts are byte-identical between event 2 and event 11 still needs an explicit comparison, so the wiki does not require a separate “Indianapolis 2” physical track merely on that basis.

## Normal replacement mode — no playlist

The simplest and most important WHDLoad behaviour is retained as the default:

> **If no playlist file exists, do not alter the retail championship sequence.**

In this mode:

```text
event 1  uses Track 01
...
event 10 uses Track 10
event 11 uses Track 02 again
```

If `track03_*` external files are present, they replace New Jersey wherever Track 03 is naturally used. Missing files fall back to the untouched original data.

This mode must remain fully usable even after playlist support is added.

It also automatically preserves event-local data. In particular, event 2 Indianapolis remains 8 laps and event 11 Indianapolis remains 12 laps unless an explicit event-level override is requested.

## Optional playlist — design

An optional playlist is a higher-level event-to-track mapping. It is **not required** for ordinary track replacement.

Conceptually:

```text
event slot -> track library ID -> track assets
```

For example, four additional tracks could be reused across the eleven-event championship:

```text
11, 12, 13, 14, 11, 13, 12, 14, 11, 12, 14
```

or mixed with originals:

```text
01, 11, 03, 12, 06, 13, 08, 14, 02, 05, 10
```

### Track library

- Track 01–10 are the ten original physical circuits, optionally overridden by external packages.
- Track 11+ are additional external circuits.
- Original Track 01–10 remain available even when additional tracks are installed.
- Repeated track IDs are valid; the retail game already demonstrates physical-track reuse with Indianapolis.

### Lap override

Lap count belongs to the **event**, not the reusable physical track.

The preferred playlist semantics are:

- no lap override on an entry → retain the original lap count of that championship event slot;
- explicit lap override → replace `race+$28.w` for that event only.

This makes the playlist additive rather than destructive and preserves the retail 8/12 Indianapolis distinction by default.

A precise binary `playlist.bin` record layout should be finalised only after the active-event selection hook is proved. A simple versioned fixed-entry format is sufficient; there is no need to modify the original resource directory to store the playlist.

## Native selector versus WHDLoad playlist

A separate original-game playlist table has **not** yet been proved. The retail data can be explained by the game walking/selecting among the eleven `$82` records directly.

The external WHDLoad playlist does not depend on finding a native playlist table. What it does need is a reliable hook at the point where the game has selected the active race record.

Once that point is proved, WHDLoad can:

1. identify the current event slot;
2. if no playlist exists, leave selection unchanged;
3. if a playlist exists, resolve the selected track ID;
4. use an original track's canonical race/resource pointers when the selected ID is 01–10;
5. apply external assets when the selected track has overrides or is Track 11+;
6. preserve the current event's original lap count unless an explicit playlist lap override is set.

This provides track reordering/reuse without deleting the originals.

## Track Package ZIP — intended normal editor format

The normal user save/import unit should be a complete ZIP, for example:

```text
IndyHeat_Illinois.zip
    manifest.json
    track01_background.bin
    track01_foreground.bin
    track01_surface.bin
    track01_recovery.bin
    track01_waypoints.bin
    track01_setup.bin
```

The ZIP has two uses:

- **Editor:** import it to restore the complete edited track state.
- **WHDLoad:** extract its recognised BIN files into the game data directory.

`manifest.json` is editor metadata and is ignored by WHDLoad.

The editor should export all components needed to recreate the track, not only files changed during the current session. WHDLoad, however, should treat each file independently and fall back to the retail data when an override is absent.

## What belongs in `trackNN_setup.bin`

The current development `$68` setup file includes laps because it was designed as a direct compact copy of known race fields. The repeated Indianapolis event shows why that is not the ideal reusable-track format.

The versioned track setup should ultimately contain **track-local** data such as:

- flagman position;
- start/grid origin and orientation;
- four pit records;
- proved track-specific race-presentation anchors (once the lap tower/timer trace is complete).

Lap count should be kept event-local: original event value in default mode, optional event override in a playlist.

The existing `$68` `rXX_setup.bin` format should be treated as a development/legacy format until this split is implemented.

## Waypoint export/import

Waypoints currently live inside the decompressed main image. The finished workflow should expose a complete `trackNN_waypoints.bin` containing all three current routes for that physical track, rather than relying on a session-delta JSON patch or requiring users to save a full `main.bin`.

The editor should be able to import that component, write it back to its in-memory model, reparse the routes and immediately refresh the display. WHDLoad should apply the same component to the selected track at runtime.

The exact versioned waypoint-BIN layout remains an implementation item on [[Further Investigation]].
