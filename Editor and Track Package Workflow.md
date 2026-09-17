# Editor and Track Package Workflow

## Direction after the presentation runtime proofs

Regional maps and arbitrary lap totals are now runtime-proven. The next primary focus should return to **editor/track-data reconciliation and a coherent circuit package model**, not more speculative WHDLoad presentation experiments.

The authoring model should distinguish:

- **physical circuit data** — reusable circuit/background/path/pit/start/presentation metadata;
- **championship/event data** — ordering, selected circuit, lap override and other genuinely event-local values.

## Target shared-map layout

The user wants regional maps moved under:

```text
data/
  maps/
    indyheat_map_0_usa.bin
    indyheat_map_1_world.bin
    indyheat_map_2_north_america.bin
    indyheat_map_3_south_america.bin
    indyheat_map_4_europe.bin
    indyheat_map_5_africa.bin
    indyheat_map_6_asia.bin
    indyheat_map_7_australasia.bin
```

Each map remains a complete 78×47 / five-plane / `$093A` BOB. The map is a shared asset; a circuit stores the selected map ID/reference.

The current test-5 source looks for these names at the root of the WHDLoad data directory. Moving them into `data/maps/` therefore requires a deliberate source update to use `maps/<filename>`.

## Target per-circuit layout

The preferred authoring/runtime organisation is:

```text
data/
  circuit_00/
  circuit_01/
  circuit_02/
  ...
  circuit_09/
  circuit_10/
  circuit_11/
  ...
```

The exact internal filenames/manifest are still to be formalised. Do not invent a permanent package schema before reconciling all proven fields.

Under this proposed zero-based library convention:

- `circuit_00..09` are the ten original physical circuit slots;
- these correspond to the current 1-based playlist Track IDs 1..10;
- `circuit_10+` are additional custom circuit-library entries.

Keep the translation explicit in code/UI to prevent off-by-one errors.

## Circuit-owned data

Each circuit entry should own or reference the proven circuit-specific material, including as applicable:

- circuit/background graphic data;
- foreground/occlusion and surface/behaviour maps where proven;
- waypoint/path data;
- pit positions;
- car start X/Y and orientation/mirror;
- flag-man position;
- Gasoline Alley track preview;
- **regional map ID/reference**;
- **regional marker X/Y**;
- **regional marker direction/frame**;
- default lap value or other proven circuit defaults;
- other already-proven race/setup fields exposed by the editor.

The regional map and marker belong together in the editor. The editor should display the selected 78×47 map with the marker/arrow overlaid so X/Y/direction can be authored visually rather than as disconnected numeric fields.

## Known presentation fields to reconcile

Current proven race-record presentation fields:

- `race+$24/+26` — on-track total-laps display position;
- `race+$28` — lap total;
- `race+$46` — Gasoline Alley track-preview descriptor/presentation link;
- `race+$4A/+4C` — regional marker X/Y;
- `race+$4E` — regional marker frame/direction;
- `race+$5C` and related setup path — flag X/Y where already handled by setup override;
- `race+$62/+66` — start X/Y 16.16;
- `race+$6A` — start orientation/mirror;
- pit array reached through the proven race-record pointer.

Do not duplicate fields in multiple package layers unless one is explicitly a circuit default and another is an event override.

## No-playlist mode

For the ten original slots, custom circuit folders can act as direct substitutions without a playlist. This preserves the project's existing simple workflow: replace the physical circuit assigned to a known stock slot and let the native championship order continue.

The editor/exporter should make this mode straightforward for users who only want one-for-one circuit replacement.

## Playlist/circuit-library mode

The desired later mode is a circuit library from which a championship playlist can select any installed circuit:

- original/direct-substitution library entries `circuit_00..09`;
- additional entries `circuit_10+`;
- playlists combine stock and custom circuits in any supported order.

Current playlist v1 is **not** yet a general circuit-library format. It accepts physical Track IDs 1..10 and copies from ten retail templates. Supporting `circuit_10+` requires an explicit extension/new version and corresponding loader logic. Preserve playlist v1 for compatibility; do not silently reinterpret its IDs.

## Regional selector migration

`indyheat_region_select.bin` was a successful Test-5 runtime harness, but it should not be the authoritative editor format.

Final authoring direction:

1. each circuit stores map ID + marker X/Y + marker direction;
2. editor edits these together;
3. export/runtime code derives whatever event-local data is required;
4. if an 11-byte selector continues to exist temporarily, it is generated output only.

This also solves the current uncertainty over arrow placement on non-USA maps: the marker is authored explicitly for that circuit/map combination.

## Lap authoring

The runtime now supports a two-digit total through the normal retail object renderer. Editor validation should keep authored lap totals to **1–99**.

Event playlists can still override the circuit/default lap value. `$FFFF` remains inherit in playlist v1; explicit values above 99 are clamped by the working test-14 slave branch.

## Track Package ZIP / export direction

After field reconciliation, formalise the package so the editor can import/export a circuit without losing any proven runtime metadata. The package should be the authoring authority; WHDLoad sidecar files and selector/playlist binaries should be generated from it rather than hand-maintained as separate competing sources of truth.

The package model should support both:

- one-for-one stock-slot replacement;
- later library installation with `circuit_10+` and playlist composition.

Temporary extraction/conversion scripts should be absorbed into the editor where practical once their contracts are stable.
