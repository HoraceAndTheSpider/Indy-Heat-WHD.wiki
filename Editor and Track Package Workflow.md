# Editor and Track Package Workflow

Updated: 23 September 2026  
Current pushed graphics-inspector line: **v0.102**. The v0.101 module split remains the current ownership baseline.

## Purpose

The HTML5 editor is the authoring tool for Indy Heat circuit data and presentation assets. It can work from retail `Disk.1`, imported circuit packages and custom circuit slots. Custom-circuit data should remain independent of its retail host/template identity: selecting, switching or comparing a custom circuit must materialise that circuit's own data rather than silently exposing the host retail circuit.

The editor currently has three top-level workspaces:

- **Circuit Editor** — backdrop, foreground, surface, waypoints, recovery, race setup, MiniMap/Map and package data.
- **Playlist Editor** — 11-event IHPL v2 championship playlist authoring, circuit IDs 0–99 and per-race laps 1–20.
- **Brush Manager** — catalogue/metadata management for `.ihbrush` files.

## Current module ownership

The v0.101 cleanup deliberately stops `brush-library.js` becoming a general editor catch-all.

- `app/brush-tools.js` — generic indexed-raster brush operations.
- `app/brush-library.js` — brush catalogue, IHBR metadata/folder discovery, placement metadata, shared brush placement integration and Special Functions catalogue.
- `app/brush-manager.js` — dedicated Brush Manager page and metadata editing.
- `app/foreground-auto.js` — Auto Foreground analysis and UI.
- `app/layer-editor.js` — normal Foreground/Surface drawing.
- `app/app.js` and `app/waypoint-actions.js` — waypoint display/editing and route actions.
- `app/recovery-editor.js` — recovery arrows.
- `app/race-setup.js` — race setup objects/data.
- `app/indyheat_race_graphics.js` — retail BOB/graphics decoding.
- `app/race-graphics-inspector.js` — development retail graphics/animation inspector UI.
- `app/circuit-package.js` — MiniMap/Map and circuit package import/export.
- `app/editor-ui.js` — shared editor coordination/layout.

`brush-library.js` dynamically loads the new Brush Manager and Auto Foreground companion modules so the current shell does not need a broad rewrite during this cleanup pass.


## Retail graphics inspector status

The v0.102 inspector architecture is retained as a useful development tool, but its original `$10/$11` “car bank” labels are a known semantic error. The research authority is [[Race Presentation and Graphics Resources]]:

```text
$10/$11  driver / face banks
$38      racing-car bank
```

Future inspector/editor work should correct the assets in place rather than redesigning the inspector or re-running the resource-location investigation.

## Circuit selection and comparison

Custom circuit selector options may reuse a retail host numeric value. Code must therefore use the custom package/circuit identity rather than treating the `<select>` numeric value as globally unique.

The A/B comparison controls beneath the circuit selector provide two remembered circuit identities:

- **Set A / Show A**
- **Set B / Show B**

This is intended for fast visual comparison of waypoints, masks and presentation data between a retail circuit and a custom circuit, or between two custom circuits.

Circuit changes must refresh the current Backdrop, Foreground, Surface, Recovery, race data and waypoint overlays. A waypoint overlay must not retain parsed points from the previously selected circuit.

## Backdrop and MiniMap drawing

Backdrop and MiniMap use the same generic raster-brush engine. Both expose the common capture/transform concepts rather than maintaining separate implementations.

Current brush/capture capabilities include:

- rectangle, ellipse, polygon/free-form and trace capture;
- **Magic Picker**, which captures the connected non-transparent object around the clicked pixel;
- 90° clockwise/anti-clockwise rotation;
- free rotation: arm the control, then click-hold on the main image, drag for live rotation preview and release to accept;
- horizontal/vertical flip;
- normal brush stamping and patterned shape/fill use;
- editor transparency-index handling independent of game transparency semantics.

Backdrop additionally supports whole-image `.bin` and ILBM/IFF export, Undo/Redo and multi-layer brush placement.

## IHBR brush format and Brush Manager

User-provided catalogue brushes are files in `app/brushes/`. Their raster data must **not** be embedded in JavaScript.

### IHBR v1

The original 20-byte header plus raster remains readable for backwards compatibility.

### IHBR v2

IHBR v2 keeps the 20-byte base header and adds metadata after the raster:

- version = 2;
- flags bit 0 indicates embedded metadata;
- header bytes 18–19 contain the UTF-8 JSON metadata length;
- indexed raster follows the header;
- UTF-8 JSON metadata follows the raster.

The metadata schema can carry:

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

The current manager edits the common/default placement options. Optional specialist Foreground/Surface payloads are preserved losslessly even though no generic manager UI edits their detailed raster/data structure yet.

### Folder discovery

The catalogue scans `app/brushes/` rather than using hard-coded raster constants. Depending on how the editor is hosted it can use:

- a browsable `brushes/` directory;
- the GitHub `app/brushes/` directory;
- the shipped baseline filenames when directory enumeration is unavailable;
- **Scan local brushes folder** / file input for local development.

A browser opened directly from `file://` cannot silently enumerate a sibling folder. Where supported, the File System Access API allows the user to grant access to a local `brushes/` directory and lets Brush Manager write an updated IHBR v2 file back to it.

Current external brush files are:

- `LapTower.ihbrush`
- `HUD_Red.ihbrush`
- `HUD_White.ihbrush`
- `HUD_Blue.ihbrush`

The HUD files retain their fixed Backdrop positions. Lap Tower retains its Foreground-placement definition.

## Recolourable brushes

The 32-colour circuit palette has five four-shade families:

- grey: 4–7
- blue: 12–15
- yellow: 20–23
- green: 24–27
- red: 28–31

The recolour transform determines which family occurs most often in the brush and remaps **only that dominant family**. Other colour families remain untouched, allowing e.g. red highlights on a mainly green object.

Shade pairing is based on actual palette brightness, not simple numerical index order. The Brush Manager can explicitly mark a brush as recolourable or not.

This circuit-palette transform is Backdrop-specific. MiniMap uses a different presentation palette.

## Multi-layer brush placement

Brush definitions can describe Backdrop placement plus optional Foreground and Surface effects.

The definition states which extra layers exist; editor controls decide whether those layers are written for a particular placement. A Backdrop + Foreground + Surface placement is treated as one editor history operation.

Surface data uses the native 160×112 surface grid and classes:

- 0 — Normal
- 1 — Edge
- 2 — Slowdown A
- 3 — Slowdown B

Foreground polarity is significant. The runtime-proven Lap Tower definition uses Foreground value **0**.

## Auto Foreground

Auto Foreground is now owned by `app/foreground-auto.js`, not the brush catalogue.

The calculation:

1. treats palette indices `0, 4, 5, 6, 7` as likely track/background colours;
2. finds 8-connected areas at or above the adjustable minimum area (default 40 pixels);
3. uses all available waypoint routes to select which candidate areas actually belong to the driven circuit;
4. expands the selected road area slightly to include adjacent markings/edges;
5. looks for bounded gaps along waypoint links between different selected road areas;
6. treats a plausible gap as a bridge/underpass occlusion and leaves it as Foreground;
7. writes only the 320×224 gameplay region and preserves rows 224–255.

The action participates in the Foreground Undo path. Custom detached waypoint routes are preferred when available.

This is an inferred authoring aid, not a substitute for visual checking of the resulting Foreground mask.

## Waypoint authoring

Waypoint editing supports immediate field updates, AI Turbo flags, route-local link targets and click-to-pick link targets. Sequence has adjacent `−` / `+` controls.

A link target must remain on the same route.

`Clean route data` rebuilds physical waypoint IDs and link displacements while retaining route topology. Its default sequence cleanup removes an ordinal only when that value is unused across **all three** routes.

An experimental **Per-route sequence squash** toggle is available. When enabled each route independently removes its own unused sequence ordinals, e.g.:

`0,1,2,3,7,7,8,9` → `0,1,2,3,4,4,5,6`

This mode is deliberately OFF by default pending runtime testing because retail Route C data demonstrates intentional route-local sequence gaps that appear to preserve cross-route progress alignment.

## Special Functions

Special Functions remain a separate procedural-drawing catalogue rather than ordinary raster brushes. The current registered items are framework/placeholders only:

Track Base, Track Edging, Track Limit Line, Gravel Trap, Grass Wear, Mesh Fence, Muddy Path, Crowd Fill, Woodland Fill and Mud Area.

Their metadata/selection groundwork exists; procedural drawing behaviour is still future work.

## Versioning

The HTML5 editor remains a development product. Versions continue through `v0.100`, `v0.101`, `v0.102` and so on. Do not use `v1.0`/`v1.00` until the user explicitly declares a release candidate or complete release.
