# Indy Heat (Amiga) Reverse Engineering and Circuit Editor

This wiki documents the reverse engineering of the Amiga version of **Indy Heat**, the HTML5 circuit editor built from that work, and the WHDLoad-based route for running edited or additional circuits without repacking the original disk image.

The repository's current `master` branch and checked-in tests are the implementation authority. This wiki is the durable technical reference: it records what the original game does, what the editor exposes, what the WHDLoad slave currently patches, and which parts of the extension design remain open.

## Project goal

The immediate goal is a trustworthy circuit editor which can round-trip all data needed to define a race circuit and deploy those edits through WHDLoad. The longer-term goal is to support **additional circuits without deleting the ten originals**, with an optional event playlist able to reorder and reuse tracks.

The preservation principle is:

```text
original Disk.1 is immutable
        |
        v
     editor
        |
        v
track package / derived BIN files
        |
        v
WHDLoad applies runtime overrides
```

A complete modified `main.bin` remains useful for research, but it is **not** intended to be the normal user save/deployment format.

## Track versus event

The reverse engineering now cleanly separates two concepts:

- a **physical track** owns artwork, foreground/occlusion, surface data, recovery/heading data, routes, pits, grid and track-local race presentation;
- an **event slot** points at a track and owns event-local values such as lap count and the displayed race number.

The retail championship contains eleven `$82` event records but ten physical tracks because Indianapolis is reused.

A byte-for-byte comparison of Indianapolis event 2 and event 11 proves that their physical-track data is identical. The only differing words are:

```text
race+$28.w   laps        8  vs 12
race+$2A.w   race number 2  vs 11
```

Their route descriptors, pit pointer, four resource pointers, grid/flag setup and display name are identical.

## User-facing Track 01–10 numbering

Track IDs should follow the existing editor's physical/resource order, not championship event order:

| Track ID | Physical track | Resource base |
|---:|---|---:|
| 01 | Illinois | `$39` |
| 02 | New Jersey | `$3D` |
| 03 | West Canada | `$41` |
| 04 | South California | `$45` |
| 05 | East Canada | `$49` |
| 06 | Indianapolis | `$4D` |
| 07 | Michigan | `$5A` |
| 08 | Colorado | `$5E` |
| 09 | North California | `$62` |
| 10 | Kentucky | `$66` |

The retail event sequence expressed in those physical Track IDs is:

```text
01, 06, 02, 03, 04, 05, 07, 08, 09, 10, 06
```

This keeps filenames aligned with the editor's ten physical circuits while the playlist remains explicitly event-oriented.

## Native event selector — now proved

The original game does not need a separate playlist table.

It keeps the active event-record pointer at:

```text
A6+$3DD6
```

The pointer is initialised/reset to `$5902`, advances by exactly `$82`, and ends on the negative-word sentinel at `$5E98`.

Relevant runtime code:

```text
$631C  initialise active pointer to $5902
$634E  alternate reset path via helper $6364 -> $5902
$6508  advance active pointer by $82
$651A  force pointer to end sentinel $5E98
$6524  test whether active pointer is at the sentinel
$63B8  test the first word of the next $82 record
```

The fixed eleven-event progression can therefore remain completely native even when WHDLoad adds an external playlist.

See [[WHDLoad Runtime Overrides and Custom Track Loading]] for the exact selector code and the recommended insertion strategy.

## WHDLoad status

The current v1.2 development slave already proves two important replacement paths:

- compact per-race setup files are applied to the eleven `$82` records during `patch_boot`;
- an editor-exported raw `$C800` background has been confirmed working in-game after the game's normal File Imploder decrunch path.

Current development filenames such as `indyheat_res39_background.bin` and `indyheat_r01_setup.bin` are transitional. The intended user-facing convention is track-centric: `track01_background.bin`, `track01_setup.bin`, etc.

External foreground, surface, recovery and standalone waypoint replacement still need final runtime loaders.

## Normal replacement mode must remain the default

**No playlist file means no playlist transformation.**

The retail event sequence, race ordinals and lap counts remain untouched. A `trackNN_*` override simply replaces that physical track wherever the retail championship already uses it.

This means one Track 06 Indianapolis package naturally applies to both Indianapolis events while preserving:

```text
event 2   8 laps
event 11 12 laps
```

No separate “Indianapolis 2” project or setup file is required.

## Optional playlist

An optional playlist is an additive event-to-track mapping.

For the first implementation, keep the native eleven event slots. A playlist entry selects a physical Track ID and may optionally override laps.

If the lap override is absent:

```text
destination event keeps its retail race+$28.w
```

The destination event also keeps its own `race+$2A.w` race ordinal.

For built-in Track 01–10 selection, the new selector trace shows that WHDLoad can safely prepare the eleven event records **before the game starts** and then let the native `$5902 -> +$82 -> $5E98 sentinel` progression run unchanged.

Track 11+ external tracks remain the next runtime-extension step; they require track-specific data to be materialised without consuming one of the ten original library IDs.

## Track Package ZIP — intended normal editor format

The intended normal save/import unit is a complete Track Package ZIP:

```text
manifest.json
track01_background.bin
track01_foreground.bin
track01_surface.bin
track01_recovery.bin
track01_waypoints.bin
track01_setup.bin
```

The ZIP is both:

1. an editor project which can be imported later; and
2. a bundle whose WHDLoad-recognised BIN files can be extracted into the game data directory.

The current app has **not yet been updated** to this package workflow. It still exposes the older individual resource exports, waypoint JSON and modified `main.bin`. That is implementation work, not the intended final UX.

## Evidence labels

- **Code-proven** — demonstrated by original 68000 code/data access.
- **Runtime-proven** — demonstrated by live emulator/WHDLoad behaviour.
- **Data-derived** — strongly determined from the retail structures.
- **Editor/game-confirmed** — confirmed by round-trip/editor/game testing.
- **Design** — intended editor/WHDLoad architecture, not an original-game claim.
- **Open** — not yet sufficiently proved.

## Wiki navigation

- [[Disk Image, Loader and Runtime Resource Map]] — Disk.1, File Imploder, resource directory and loader/decrunch model.
- [[Track Data and Runtime Setup]] — ten physical tracks, eleven retail events, package model and playlist semantics.
- [[Waypoint, AI and Car Behaviour]] — route records, progress/checkpoints, projection and AI/service behaviour.
- [[Race, Car and Pit Runtime Structures]] — `$82` race records, event fields, grid/pits and selector state.
- [[Race Presentation and Graphics Resources]] — race-object graphics, authentic racing cars, flagman and presentation work.
- [[WHDLoad Runtime Overrides and Custom Track Loading]] — current slave patches, exact event selector, playlist insertion and future virtual tracks.
- [[Further Investigation]] — the single list of genuinely unresolved work.

## Preservation rule

Do not overwrite or repack the source ADF merely to test edited circuits. The original disk remains canonical; derived files are applied at runtime by WHDLoad. Original-format recompression/repacking can be investigated separately once the external-file workflow is complete and stable.
