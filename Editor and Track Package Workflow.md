# Editor and Track Package Workflow

Updated: 26 September 2026

Current development editor deliverable: **v0.122**.

The v0.101 module split remains the ownership baseline; later versions continue the same modular approach rather than moving unrelated functionality back into `brush-library.js`.

## Purpose

The HTML5 editor is the authoring tool for Indy Heat circuit data and presentation assets. It can work from retail `Disk.1`, imported circuit packages and custom circuit slots.

The design target is full custom-circuit independence: selecting, switching or comparing a custom circuit must materialise that circuit's own authored data rather than silently exposing a retail host. Current v0.122/test-47 still retains a narrow structural-host implementation dependency, documented below, which is scheduled for removal.

The editor has three top-level workspaces:

- **Circuit Editor** — Backdrop, Foreground, Surface, Waypoints, Recovery, Race, MiniMap/GeoMap and package data.
- **Playlist Editor** — compact IHPL championship authoring, circuit IDs `0..99`, **1..99 championship events**, per-race lap override **2..20** or inherit, and Circuit/Playlist CPU Choices.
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
- `app/race-setup.js` — race setup/pit objects, compact setup authoring and package sidecars.
- `app/cpu-choices.js` — circuit CPU Choices authoring and circuit-value lookup for the Playlist Editor.
- `app/indyheat_race_graphics.js` — retail BOB/graphics decoding.
- `app/race-graphics-inspector.js` — development retail graphics/animation inspector UI.
- `app/circuit-package.js` — MiniMap/Map and circuit package import/export.
- `app/editor-ui.js` — shared editor coordination/layout.

Do not solve a new Pitlane/playlist requirement by placing it in `brush-library.js`.

## Version ownership

There must be one authoritative application version.

Current delivered version:

```text
0.122
```

`index.html` owns the application identity/version and cache-busters for changed modules must be updated with the release.

Do not leave stale competing version strings in other modules.

Versions continue by one increment (`v0.122`, `v0.123`, etc.). Do not jump to v1.0 until the user explicitly declares a release candidate/release.

## Retail graphics inspector status

The inspector remains a useful development tool, but its historical `$10/$11` “car bank” labels are a known semantic error.

Research authority:

```text
$10/$11  driver / face banks
$38      racing-car bank
```

Correct labels in place if needed; do not redo the resource-location investigation.

## Circuit selection and comparison

A custom circuit's logical identity is its `circuit_10..99` number and package data. It is not conceptually “modified Illinois” or the child of another retail circuit.

The current editor implementation nevertheless uses an internal `hostIndex` / retail record as a temporary workspace so existing Backdrop/resource/race/waypoint editing machinery can materialise a custom package. Current v0.122 packages also still emit `template.bin` because WHDLoad test 47 uses the same structural-host concept. Treat this as implementation scaffolding, not circuit identity.

Code must therefore use custom package/circuit identity rather than treating the `<select>` numeric host value as globally unique. The planned no-inheritance pass removes `template.bin` from the runtime/package contract; the editor may retain an internal disposable host workspace temporarily, but it should no longer be user-facing custom metadata.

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

### Lap-count route guard

Editor v0.113 adds one route-level **Minimum previous sequence for lap** value for Routes A, B and C.

The setting is used when route progress returns to the game's low lap-start range `0..3`. It tells the game how far around that route the car must already have progressed before the return may count as a lap. `0` preserves the original retail behaviour. The editor exposes `0..63`; the native descriptor stores twice that value because the game shifts the byte right once before comparing it.

The control does **not** create a start-of-lap sequence. A route still needs at least one sequence value in `0..3`; sequence `0` specifically is optional because `1`, `2` or `3` can also form the low side of the wrap.

These values are authored explicitly rather than being taken from a retail host. Circuit ZIP export writes `route_settings.bin`:

```text
IHRS v1, $0C bytes
+$00..+$03  "IHRS"
+$04.w      version = 1
+$06.w      size = $000C
+$08.b      Route A minimum previous sequence, 0..63
+$09.b      Route B minimum previous sequence, 0..63
+$0A.b      Route C minimum previous sequence, 0..63
+$0B.b      reserved = 0
```

Existing packages without `route_settings.bin` import as explicit `0/0/0`. `waypoints.bin` remains IHWP v1, so this authoring addition does not disturb the proven custom-route payload format.

WHDLoad `1.3 test 47` now requires and applies `route_settings.bin` for `circuit_10+`. The editor/package values and runtime descriptors are therefore explicit rather than inherited.

## Race authoring and lap policy

The Race editor owns current compact `race_setup.bin` fields and presentation/HUD authoring.

As of v0.122:

```text
authored race laps = 2..20
```

The Race-mode slider is 2–20.

Imported `race_setup.bin` lap values below 2 are normalised to 2 by the editor.

One-lap races are deliberately not a project target.

Current v0.122 export remains `$70` and explicitly carries the four proved race-level Pitlane controls. WHDLoad test 47 consumes all `$70` bytes. Older `$68` development packages remain editor-importable and are upgraded on export.

## Playlist Editor

Editor v0.122 exports the compact current IHPL representation consumed directly by WHDLoad test 47. The Slave deliberately carries no old playlist-version compatibility layer.

### Championship length and circuit IDs

```text
championship events  1..99
circuit IDs          0..9 retail, 10..99 custom
```

Changing championship length adds/removes rows. Added rows continue the established retail championship sequence until individually edited.

### Current compact IHPL layout

```text
+00.l  "IHPL"
+04.b  event count 1..99
+05    variable event records

normal event, 2 bytes:
  +00.b  circuit ID 0..99
  +01.b  laps: 0 = inherit, 2..20 = override

playlist-CPU event, 8 bytes:
  +00.b  bit 7 set | circuit ID 0..99
  +01.b  laps: 0 = inherit, 2..20 = override
  +02.b  Turbos
  +03.b  Brakes
  +04.b  Tyres
  +05.b  Crew
  +06.b  MPG
  +07.b  Engine
```

The editor re-parses completed output before download as a self-check.

### CPU Choices

Each race row has a CPU Choices source selector adjacent to the lap control:

```text
Circuit   use that circuit's six CPU weights
Playlist  store six event-specific byte values in the playlist
```

Selecting Playlist exposes six `0..255` sliders in the established family order:

```text
Turbos, Brakes, Tyres, Crew, MPG, Engine
```

For custom circuits, v0.122 exports the circuit defaults as six-byte `cpu_choices.bin`. Test 47 first prepares the circuit/template record, applies `cpu_choices.bin` where present, then applies a Playlist override last when bit 7 is set. The event-transition look-forward is intentional: Gasoline Alley sees the upcoming event's values before its CPU purchase pass.

## Race / Pitlane editor

Editor v0.122 retains Pitlane authoring in **Race / Pitlane** mode. The race-level controls are:

```text
race+$2C.w  Pickup centre X
race+$2E.w  Pickup top Y
race+$30.w  Pickup half-width
             pickup height is fixed at 30 screen pixels
race+$60.w  Pit approach Y
```

The overlay shows the pickup rectangle directly. Its origin and width can be dragged, and the four values can also be entered numerically. When a pit slot is selected, the overlay also shows the projected approach target formed from that pit's own service X and the shared Pit approach Y.

The four existing `$16` pit records remain editable:

```text
+00.l service X
+04.l service Y
+08.l PIT-board X
+0C.l PIT-board Y
+10.w crew screen X
+12.w crew screen Y
+14.w Pit Side selector
```

The editor deliberately does **not** expose the later fixed commitment rules as circuit settings. The game normally requires a live speed value below `$0100` and fewer than 3 integer world-X units from the car's selected service X, together with its internal pit state/timer gates. Those are engine rules, not additional race-record fields.

### Current `race_setup.bin` layout

Current export is always `$70` bytes:

```text
+00..+67  established compact race/pit setup
+68.w     pickup centre X
+6A.w     pickup top Y
+6C.w     pickup half-width
+6E.w     Pit approach Y
```

Older `$68` ZIPs may still be opened in the editor. Because they contain no Pitlane words, the four controls are seeded from the inferred template during migration; re-export writes the displayed values explicitly into the current `$70` format. This import convenience does not require a corresponding WHDLoad legacy path.

WHDLoad test 47 consumes the appended Pitlane words and `route_settings.bin`.

One meaningful race-level value is still inherited by `circuit_10+`: `race+$6C.l`, the Route A/B Y-sign polarity selector. The planned editor/package change is to expose this as a semantic two-choice route-side control and append the longword to `race_setup.bin`, producing a `$74` current package. Existing `$70` packages should use their current host value once as a migration default and then be re-exported explicitly.

### Current v0.122 custom ZIP members

```text
background.bin
foreground.bin
surface.bin
recovery.bin
preview.bin
waypoints.bin
route_settings.bin
race_setup.bin      $70
presentation.bin
name.bin
cpu_choices.bin     six bytes
template.bin        current structural-host metadata; planned for removal
```

The next no-inheritance package revision is expected to make the circuit's meaningful runtime data fully explicit and remove `template.bin` from the runtime contract. `preview.bin` remains the actual MiniMap artwork; its generic `$46` loader descriptor can be synthesised by the Slave and needs no editor control.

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

WHDLoad test 47 has already moved the largest CUSTOM2-only playlist/template/waypoint/path/presentation scratch buffers into `$96000..$97FFF`, reducing the checked-in Slave to 8,344 bytes with no multi-kilobyte zero runs. Any further size cleanup should be re-measured from the final no-inheritance architecture rather than repeating the old buffer-relocation work.

Do not perform that optimisation yet. Pitlane/package and playlist shop-weight work may alter final buffer sizes. Use the separate deferred memory optimisation brief after those features/investigations settle.
