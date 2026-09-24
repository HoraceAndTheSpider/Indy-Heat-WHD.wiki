# Editor and Track Package Workflow

Updated: 24 September 2026

Current development editor deliverable: **v0.112**.

The v0.101 module split remains the ownership baseline; later versions continue the same modular approach rather than moving unrelated functionality back into `brush-library.js`.

## Purpose

The HTML5 editor is the authoring tool for Indy Heat circuit data and presentation assets. It can work from retail `Disk.1`, imported circuit packages and custom circuit slots.

Custom-circuit data remains independent of its retail host/template identity: selecting, switching or comparing a custom circuit must materialise that circuit's own data rather than silently exposing the host retail circuit.

The editor has three top-level workspaces:

- **Circuit Editor** — Backdrop, Foreground, Surface, Waypoints, Recovery, Race, MiniMap/GeoMap and package data.
- **Playlist Editor** — IHPL championship authoring, circuit IDs `0..99`, **1..99 championship events**, and per-race lap override **2..20** or inherit.
- **Brush Manager** — catalogue/metadata management for `.ihbrush` files.

## Current module ownership

The modular cleanup deliberately stops `brush-library.js` becoming a general editor catch-all.

- `app/brush-tools.js` — generic indexed-raster brush operations.
- `app/brush-library.js` — brush catalogue, IHBR metadata/folder discovery, placement metadata, shared brush placement integration and Special Functions catalogue.
- `app/brush-manager.js` — dedicated Brush Manager page and metadata editing.
- `app/foreground-auto.js` — Auto Foreground analysis and UI.
- `app/layer-editor.js` — normal Foreground/Surface drawing.
- `app/app.js` and `app/waypoint-actions.js` — waypoint display/editing and route actions.
- `app/recovery-editor.js` — recovery arrows.
- `app/race-setup.js` — race setup/pit objects and compact setup authoring.
- `app/indyheat_race_graphics.js` — retail BOB/graphics decoding.
- `app/race-graphics-inspector.js` — development retail graphics/animation inspector UI.
- `app/circuit-package.js` — MiniMap/Map and circuit package import/export.
- `app/editor-ui.js` — shared editor coordination/layout.

Do not solve a new Pitlane/playlist requirement by placing it in `brush-library.js`.

## Version ownership

There must be one authoritative application version.

Current delivered version:

```text
0.112
```

`index.html` owns the application identity/version and cache-busters for changed modules must be updated with the release.

Do not leave stale competing version strings in other modules.

Versions continue as `v0.113`, `v0.114`, etc. Do not jump to v1.0 until the user explicitly declares a release candidate/release.

## Retail graphics inspector status

The inspector remains a useful development tool, but its historical `$10/$11` “car bank” labels are a known semantic error.

Research authority:

```text
$10/$11  driver / face banks
$38      racing-car bank
```

Correct labels in place if needed; do not redo the resource-location investigation.

## Circuit selection and comparison

Custom circuit selector options may reuse a retail host numeric value. Code must use custom package/circuit identity rather than treating the `<select>` numeric value as globally unique.

The A/B comparison controls beneath the circuit selector remember two circuit identities:

- Set A / Show A
- Set B / Show B

Circuit changes must refresh Backdrop, Foreground, Surface, Recovery, race data and waypoint overlays. A waypoint overlay must not retain points from the previously selected circuit.

## Backdrop and MiniMap drawing

Backdrop and MiniMap use the shared generic raster-brush engine rather than separate incompatible tool implementations.

Current capabilities include:

- rectangle, ellipse, polygon/free-form and trace capture;
- Magic Picker for connected non-transparent capture;
- 90° clockwise/anti-clockwise rotation;
- free rotation with live preview;
- horizontal/vertical flip;
- normal brush stamping and patterned shape/fill use;
- editor transparency-index handling independent of the game's own transparency semantics.

Backdrop additionally supports whole-image `.bin` and ILBM/IFF export, Undo/Redo and multi-layer brush placement.

## IHBR brush format and Brush Manager

User-provided catalogue brushes live in `app/brushes/`. Their raster data must not be hard-coded into JavaScript.

### IHBR v1

The original 20-byte header plus raster remains readable for backwards compatibility.

### IHBR v2

IHBR v2 keeps the 20-byte base header and adds metadata after the raster:

- version = 2;
- flags bit 0 indicates embedded metadata;
- header bytes 18–19 contain the UTF-8 JSON metadata length;
- indexed raster follows the header;
- UTF-8 JSON metadata follows the raster.

Metadata can carry:

- catalogue `id`, `name` and `category`;
- target (`backdrop` or `minimap`);
- tags;
- accepted drawing tools;
- preferred/default drawing form;
- recolourable flag;
- placement actions;
- fixed position and single-instance behaviour;
- optional Foreground placement/default value and preserved mask payload;
- optional Surface placement/default class and preserved data payload.

The manager edits common/default placement options. Specialist Foreground/Surface payloads are preserved losslessly even where no generic manager UI edits their internal detail yet.

### Folder discovery

The catalogue scans `app/brushes/` rather than using embedded raster constants.

Depending on host environment it can use:

- a browsable `brushes/` directory;
- the GitHub `app/brushes/` directory;
- shipped baseline filenames where enumeration is unavailable;
- Scan local brushes folder / file input for local development.

A browser opened from `file://` cannot silently enumerate a sibling directory. Where supported, the File System Access API allows explicit access to a local brushes folder and Brush Manager write-back.

Current external brush files include:

- `LapTower.ihbrush`
- `HUD_Red.ihbrush`
- `HUD_White.ihbrush`
- `HUD_Blue.ihbrush`

The HUD files retain fixed Backdrop positions. Lap Tower retains its Foreground-placement definition.

## Recolourable brushes

The 32-colour circuit palette has five four-shade families:

- grey: 4–7
- blue: 12–15
- yellow: 20–23
- green: 24–27
- red: 28–31

The recolour transform identifies the dominant family and remaps only that family. Other families remain untouched.

Shade pairing uses actual palette brightness, not simple index order.

This transform is Backdrop-specific; MiniMap uses a different presentation palette.

## Multi-layer brush placement

Brush definitions can describe Backdrop placement plus optional Foreground and Surface effects.

The definition states which extra layers exist; editor controls decide whether those layers are written for a particular placement. A Backdrop + Foreground + Surface placement is one editor history operation.

Surface data uses the native 160×112 grid:

- 0 — Normal
- 1 — Edge
- 2 — Slowdown A
- 3 — Slowdown B

Foreground polarity is significant. The runtime-proven Lap Tower definition uses Foreground value 0.

## Auto Foreground

Auto Foreground is owned by `app/foreground-auto.js`.

The current calculation:

1. treats palette indices `0,4,5,6,7` as likely track/background colours;
2. finds 8-connected areas at or above the adjustable minimum area;
3. uses available waypoint routes to select candidate driven areas;
4. expands selected road slightly to include adjacent markings/edges;
5. looks for bounded gaps along links between different selected road areas;
6. treats plausible gaps as bridge/underpass occlusion;
7. writes only the 320×224 gameplay region and preserves rows 224–255.

The action participates in Foreground Undo. It is an inferred authoring aid and requires visual checking.

## Waypoint authoring

Waypoint editing supports immediate field updates, AI Turbo flags, route-local link targets and click-to-pick targets. Sequence has adjacent `−` / `+` controls.

A link target must remain on the same route.

`Clean route data` rebuilds physical waypoint IDs and link displacements while retaining route topology. Default sequence cleanup removes an ordinal only when that value is unused across all three routes.

The experimental Per-route sequence squash remains OFF by default pending in-game validation because retail Route C data contains route-local gaps which appear to preserve cross-route progress alignment.

## Race authoring and lap policy

The Race editor owns current compact `race_setup.bin` fields and presentation/HUD authoring.

As of v0.112:

```text
authored race laps = 2..20
```

The Race-mode slider is 2–20.

Imported `race_setup.bin` lap values below 2 are normalised to 2 by the editor.

One-lap races are deliberately not a project target.

The current compact setup still does not carry all race-level pit-entry fields. That gap is intentionally deferred to the planned Pitlane editor/package pass after the remaining pit-path research is finished.

## Playlist Editor

IHPL v2 remains the current editor export format.

### Championship length

The runtime-proven CUSTOM2 championship range is:

```text
1..99 events
```

The Playlist Editor exposes that complete range.

Changing the championship-length control adds/removes rows. Added rows continue the established retail championship sequence until individually edited.

### Circuit IDs

```text
0..9    retail circuits
10..99  custom circuit packages
```

### Lap override

Each event supports:

```text
inherit
2..20
```

Editor v0.112 normalises imported lap overrides below 2 to 2.

The exported v2 file remains:

```text
+00.l "IHPL"
+04.w version = 2
+06.w count   = 1..99
+08    count × {
          circuit ID.w
          laps.w
       }
```

The editor re-parses its completed output before download as a self-check.

### Planned AI shop-weight extension

The six `race+$50..+$5A` words are established AI upgrade-choice weights. The exact index-to-upgrade-family association is still being researched.

After that mapping is proved, the Playlist Editor is planned to gain per-event AI shop weighting/bonus controls.

Do not label the six controls as Turbos/Brakes/Tyres/Crew/MPG/Engine until the index mapping is source-proven.

Do not silently change IHPL v2's four-byte event layout. Preserve v1/v2 import compatibility and introduce any expanded playlist representation explicitly/versionedly once the final data requirement is known.

## Planned Pitlane editor

A dedicated Pitlane authoring pass is planned after the remaining pit-path investigation.

Established data that must be represented includes:

```text
race+$2C.w  pit-pickup centre X
race+$2E.w  pit-pickup top Y
race+$30.w  pit-pickup half-width
             vertical height is fixed at 30 screen pixels
race+$60.w  pit approach/guide Y (current cautious semantic name)
```

and the four `$16` pit records:

```text
+00.l service X
+04.l service Y
+08.l PIT-board X
+0C.l PIT-board Y
+10.w crew screen X
+12.w crew screen Y
+14.w Pit Side selector
```

The Pitlane editor should visualise the pickup region and pit targets rather than exposing only raw numeric fields.

Do not finalise a new package binary layout until the remaining speed/state gating and `race+$60` consumer research is complete. Existing `$68` setup files must remain import-compatible.

## Special Functions

Special Functions remain a procedural-drawing catalogue rather than ordinary raster brushes.

Current framework/placeholders:

- Track Base
- Track Edging
- Track Limit Line
- Gravel Trap
- Grass Wear
- Mesh Fence
- Muddy Path
- Crowd Fill
- Woodland Fill
- Mud Area

Their metadata/selection groundwork exists; procedural drawing behaviour remains future work.

## Deferred runtime-memory optimisation

The WHDLoad Slave currently contains avoidable zero-filled `ds.*` workspace. A later cleanup will move suitable CUSTOM2-only scratch data into the already allocated extended Chip RAM.

Do not perform that optimisation yet. Pitlane/package and playlist shop-weight work may alter final buffer sizes. Use the separate deferred memory optimisation brief after those features/investigations settle.
