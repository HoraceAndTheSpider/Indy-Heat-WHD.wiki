# Indy Heat (Amiga) Reverse Engineering and Circuit Editor

This wiki documents the reverse engineering of the Amiga version of **Indy Heat**, the HTML5 circuit editor built from that work, and the WHDLoad-based route for running edited or additional circuits without repacking the original disk image.

The repository's current `master` branch and checked-in tests are the implementation authority. This wiki is the durable technical reference: it records what the original game does, what the editor exposes, what the WHDLoad slave currently patches, what has been proved in runtime testing, and which extension work remains open.

## Project goal

The immediate goal is a trustworthy circuit editor which can round-trip all data needed to define a race circuit and deploy those edits through WHDLoad. The longer-term goal is to support **additional circuits without deleting the ten originals**, with optional playlists able to reorder and reuse tracks.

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

- a **physical track** owns artwork, foreground/occlusion, surface data, recovery/heading data, routes, pits, grid and track-local presentation;
- an **event slot** points at a track and owns event-local values such as lap count and the displayed race number.

The retail championship contains eleven `$82` event records but ten physical tracks because Indianapolis is reused.

A byte-for-byte comparison of Indianapolis event 2 and event 11 proves that their physical-track data is identical. The only differing words are:

```text
race+$28.w   laps         8  vs 12
race+$2A.w   race number  2  vs 11
```

Their route descriptors, pit pointer, four resource pointers, grid/flag setup and display name are identical.

## User-facing Track 01–10 numbering

Track IDs follow the existing editor/resource order, not championship event order:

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

## Native event selector — proved

The original game keeps the active event-record pointer at `A6+$3DD6`. It is initialised to `$5902`, advances by exactly `$82`, and terminates on the negative-word sentinel at `$5E98`.

A separate native playlist table is not needed. WHDLoad can prepare the eleven event records before the game runs and leave the original progression code untouched.

See [[Race, Car and Pit Runtime Structures]] and [[WHDLoad Runtime Overrides and Custom Track Loading]].

## Playlist proof — runtime confirmed

The development playlist proof has been tested in-game with retail tracks:

- event remapping works;
- a reverse-order test produced **Kentucky** as Race 1 followed by **North California** as Race 2;
- event lap overrides affect the actual race lap count;
- the Gasoline Alley track preview and map arrow follow the selected physical track.

The test also exposed a separate retail presentation limitation: the small total-laps graphic on the race screen only contains pre-drawn values 8–12 and therefore does not automatically follow arbitrary lap overrides. That draw path is now traced; see [[Race Presentation and Graphics Resources]].

## Customisation direction

The target WHDLoad design keeps retail behaviour untouched unless customisation is explicitly enabled.

The current slave already consumes `CUSTOM1`; the preferred future gate is therefore:

```text
CUSTOM2=1
```

for the editor/custom-track extension layer.

WHDLoad also provides the standard string option `CUSTOM=<text>`, retrievable by `resload_GetCustom`. The intended use is to allow a named playlist, for example:

```text
CUSTOM2=1
CUSTOM=my_championship.bin
```

If custom mode is disabled, the final slave should not probe for the additional custom-track, regional-map or playlist assets.

## Presentation assets now part of the track model

Gasoline Alley proves that a reusable physical track also needs presentation metadata/assets beyond the 320×256 race surface:

- a 78×51 circuit preview;
- total-laps display position;
- regional-map selection;
- map-marker X/Y and orientation;
- optional marker visibility.

The retail game uses one North America map with static location marks. The custom system should instead support clean region maps — **North America, South America, Europe, Asia, Africa and World** — with the dynamic arrow providing the current track location.

## Track Package ZIP — intended normal editor format

The intended normal save/import unit is a complete Track Package ZIP:

```text
manifest.json
trackNN_background.bin
trackNN_foreground.bin
trackNN_surface.bin
trackNN_recovery.bin
trackNN_waypoints.bin
trackNN_setup.bin
trackNN_preview.bin
```

The ZIP is both an editor project and the source of WHDLoad-recognised track components. Shared regional map graphics belong to the installed custom-support asset set rather than being duplicated into every track ZIP.

The current app has **not yet been updated** to this package workflow. Closing that gap is now a priority before Track 11+ work expands further; see [[Editor and Track Package Workflow]] and [[Further Investigation]].

## Wiki navigation

- [[Disk Image, Loader and Runtime Resource Map]] — Disk.1, File Imploder, resource directory and loader/decrunch model.
- [[Track Data and Runtime Setup]] — ten physical tracks, eleven retail events, package model and track-local setup.
- [[Waypoint, AI and Car Behaviour]] — route records, progress/checkpoints, projection and AI/service behaviour.
- [[Race, Car and Pit Runtime Structures]] — `$82` race records, event fields, grid/pits and selector state.
- [[Race Presentation and Graphics Resources]] — racing cars, previews, regional map/marker and lap/status graphics.
- [[WHDLoad Runtime Overrides and Custom Track Loading]] — current patches, playlist proof, custom-mode configuration and future virtual tracks.
- [[Circuit Editor Operations]] — controls and behaviour of the editor as it exists today.
- [[Editor and Track Package Workflow]] — intended user workflow, project ZIP and editor responsibilities.
- [[Further Investigation]] — the single work plan for genuinely unresolved implementation/research.

## Preservation rule

Do not overwrite or repack the source ADF merely to test edited circuits. The original disk remains canonical; derived files are applied at runtime by WHDLoad. Original-format recompression/repacking can be investigated separately once the external-file workflow is complete and stable.
