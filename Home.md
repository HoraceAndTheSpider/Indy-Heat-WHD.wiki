# Indy Heat (Amiga) Reverse Engineering and Circuit Editor

This wiki documents the reverse engineering of the Amiga version of **Indy Heat**, the HTML5 circuit editor built from that work, and the WHDLoad-based route for running edited or additional circuits without repacking the original disk image.

The repository's current `master` branch and the checked-in tests are the implementation authority. This wiki is the durable technical reference: it records what the original game does, what the editor exposes, and which parts of the replacement/extension design remain under investigation.

## Project goal

The immediate goal is a trustworthy circuit editor which can round-trip all data needed to define a race circuit and deploy those edits through WHDLoad. The longer-term goal is to support **additional circuits without deleting the ten originals**, with an optional event playlist able to reorder and reuse tracks.

The working preservation principle is:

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

A complete modified `main.bin` is useful for research, but it is **not** intended to be the normal user save/deployment format.

## Current high-level model

Indy Heat separates concepts which should also remain separate in the editor:

- a **physical track** has artwork, foreground/occlusion data, surface data, recovery/heading data, routes, pits, grid and track presentation;
- an **event/race slot** selects a physical track and also contains event-level information such as its lap count;
- the retail championship has **11 event records but only 10 physical tracks** because Indianapolis is used twice;
- the two Indianapolis events demonstrate that reusing a physical track does not require identical event rules: the first run is 8 laps and the final run is 12 laps.

This distinction is central to the planned optional playlist system.

## Current user-facing track numbering

For editor/project filenames, track numbers should follow the normal championship's first occurrence order, not internal resource IDs:

| Track ID | Track | Original event | Background resource |
|---:|---|---:|---:|
| 01 | Illinois | 1 | `$39` |
| 02 | Indianapolis | 2 and 11 | `$4D` |
| 03 | New Jersey | 3 | `$3D` |
| 04 | West Canada | 4 | `$41` |
| 05 | South California | 5 | `$45` |
| 06 | East Canada | 6 | `$49` |
| 07 | Michigan | 7 | `$5A` |
| 08 | Colorado | 8 | `$5E` |
| 09 | North California | 9 | `$62` |
| 10 | Kentucky | 10 | `$66` |

Internal resource IDs remain important to the reverse engineering, but users should not need to encode them in project filenames.

## WHDLoad status

The current v1.2 development slave proves the external-resource approach. A `$C800` decompressed background exported by the editor has been loaded successfully in the game through WHDLoad. The slave currently also supports compact per-race setup files for the already-proved race fields.

The current implementation still uses legacy filenames such as `indyheat_res39_background.bin` and `indyheat_r01_setup.bin`. These are development-era names, not the desired final user-facing convention. The intended direction is `track01_background.bin`, `track01_setup.bin`, and so on.

External foreground, surface, recovery and standalone waypoint replacement are not yet complete in the slave.

## Track packages and future playlists

The intended normal save format is a **Track Package ZIP** which is both:

1. a complete editor project which can be imported later; and
2. a bundle of files which can be extracted into the WHDLoad data directory.

A track package is expected to contain files such as:

```text
manifest.json
track01_background.bin
track01_foreground.bin
track01_surface.bin
track01_recovery.bin
track01_waypoints.bin
track01_setup.bin
```

The package should represent the complete current state of the track, not only the edits made in the latest browser session.

A separate optional `playlist.bin` may later map championship event slots to track IDs and optionally override the lap count for an event. **If no playlist is present, WHDLoad must retain the original championship behaviour.** Tracks 01–10 act as one-for-one replacements for their normal circuits, and event 11 continues to reuse Track 02 Indianapolis with its original event-specific data.

Additional tracks (`track11`, `track12`, …) can therefore exist in the library without removing originals; they only need a playlist entry to be selected by the retail championship.

## Evidence labels

This wiki distinguishes evidence where it matters:

- **Code-proven** — demonstrated by original 68000 code/data access.
- **Runtime-proven** — demonstrated by live emulator/WHDLoad behaviour.
- **Data-derived** — strongly determined from the retail data structure.
- **Editor/game-confirmed** — confirmed by round-trip/editor/game testing.
- **Design** — intended editor/WHDLoad architecture, not a claim about an original-game structure.
- **Open** — not yet sufficiently proved.

## Wiki navigation

- [[Disk Image, Loader and Runtime Resource Map]] — disk format, Imploder resources, loader/decrunch path and WHDLoad override model.
- [[Track Data and Runtime Setup]] — the ten physical tracks, eleven events, track package model and optional playlist design.
- [[Waypoint, AI and Car Behaviour]] — route records, progress/checkpoints, projection, AI/service behaviour and car movement-related data.
- [[Race, Car and Pit Runtime Structures]] — `$82` race records, lap/grid/pit fields and compact setup data.
- [[Race Presentation and Graphics Resources]] — race-object graphics, authentic racing cars, flagman, speedometer and remaining presentation questions.
- [[Further Investigation]] — the single list of genuinely unresolved work.

## Preservation rule

Do not overwrite or repack the source ADF merely to test edited circuits. The original disk remains the canonical source; derived files are applied at runtime by WHDLoad. Original-format recompression/repacking can be investigated separately once the external-file workflow is complete and stable.
