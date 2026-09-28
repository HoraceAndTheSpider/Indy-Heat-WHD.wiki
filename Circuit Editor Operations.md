# Circuit Editor Operations

Updated: 27 September 2026

This page is the concise user-facing guide to the HTML5 editor. Reverse-engineered game structures remain on [[Track Data and Runtime Setup]], [[Waypoint, AI and Car Behaviour]], [[Race, Car and Pit Runtime Structures]] and [[Race Presentation and Graphics Resources]].

Current development editor: **v0.172**.

## Top-level workspaces

The editor has three top-level workspaces:

- **Circuit Editor** — circuit artwork, masks, routes, recovery, race setup, MiniMap/GeoMap and CPU Choices.
- **Playlist Editor** — championship order, lap overrides and optional Playlist CPU Choices.
- **Brush Manager** — `.ihbrush` catalogue/metadata management.

## Circuit edit modes

Circuit Editor has nine mutually exclusive edit modes:

- **Backdrop** — 320×256 indexed race artwork.
- **Foreground** — 320×256 foreground/occlusion mask.
- **Surface** — 160×112 logical surface map.
- **Waypoints** — Routes A/B/C, sequence, AI Turbo and link structure.
- **Recovery** — 40×28 recovery-direction field.
- **Race** — laps, start/grid, flag, HUD, pitlane and pit presentation.
- **MiniMap** — editable race-preview bitmap.
- **GeoMap** — regional map choice and race marker.
- **CPU Choices** — the six circuit-level Gasoline Alley CPU purchase weights.

### Mode buttons versus View overlays

Changing edit mode no longer rewrites View-overlay choices.

- First click on a different mode: switch editor only; leave overlays exactly as they are.
- Second click on the already-active Foreground, Surface, Waypoints, Recovery or Race mode: apply that mode's preferred overlay view and suppress conflicting overlays.
- Backdrop, MiniMap, GeoMap and CPU Choices do not impose an overlay view.

This separation is intentional: edit mode and what the user chooses to view are independent.

## First-load and remembered View settings

A clean first browser load starts with:

- Backdrop mode;
- overlay parents/toggles off and folded;
- Backdrop opacity 100%;
- fixed viewport off;
- Master Circuit Zoom 300%.

Mobile first-load overrides use:

- fixed viewport on;
- zoom 100%;
- waypoint numbers hidden;
- lower diagnostic/data sections hidden.

**Remember settings on this device** is under **View**. It stores editor/view preferences only in browser local storage. It does not persist imported custom circuits, circuit packages or playlists.

## Shared palette and colour stencil

Backdrop and MiniMap use the same palette-control behaviour with their respective colour records. Surface and Foreground expose the race/backdrop palette for stencil selection even though their authored values are not palette colours.

Palette interaction:

- left-click a swatch — primary/ink colour;
- right-click — secondary/transparency colour where supported.

Stencil workflow:

1. **Setup** — choose destination colours to protect by clicking swatches.
2. **Apply** — enable/disable the saved stencil.
3. **Invert** — swap protected and unprotected colours.

A protected destination colour cannot be overwritten by drawing tools, but it may still be selected as an ink/secondary colour. While Setup or the stencil is active, protected swatches are dimmed and marked `×`. Turning the stencil off restores the normal palette appearance while retaining the saved selection for re-application.

## Backdrop and MiniMap drawing

Backdrop and MiniMap share the generic raster-drawing tools and brush system.

Current drawing functions include:

- Pencil/freehand;
- Line;
- Rectangle / filled rectangle;
- Ellipse/circle / filled ellipse;
- Curve;
- Free-form polygon;
- Fill;
- premade, captured and loaded brushes;
- rotation/flip/recolour operations where the selected brush supports them.

Backdrop additionally supports ILBM/IFF import and export. Imported images are normalised to the 320×256 Backdrop canvas.

MiniMap uses a dedicated hover-preview overlay so brush and shape previews do not repaint/flicker the underlying MiniMap bitmap.

## Foreground

Foreground editing is native 320×256 1bpp.

- **Background** corresponds to the painted/highlighted mask state.
- **Foreground** corresponds to the cleared state.
- right-click paints the opposite state;
- **Invert layer** flips the complete bitmap;
- `$2804` variants preserve the four bytes after the `$2800` bitmap.

The shared colour stencil can restrict Foreground painting according to the underlying Backdrop colour.

## Surface

Surface is a 160×112 logical map; one Surface cell covers 2×2 gameplay pixels.

Editor labels are:

```text
0  Normal - Track
1  Edge / collision
2  Slowdown A - Grass
3  Slowdown B - Gravel Trap
```

Right-click paints Normal using the current tool footprint.

**Auto Collision** derives a fresh Normal / Edge-Collision map from Backdrop and waypoint geometry. It deliberately clears Slowdown A/B, so use it before final slowdown authoring. The result is an authoring aid and should be visually checked.

The shared colour stencil may restrict Surface writes by Backdrop colour, useful for authoring slowdown areas over selected artwork colours.

## Waypoints

Visible waypoints may be selected and dragged. Right-click toggles the code-proven **AI Turbo** marker.

Structural tools include:

- **Add waypoint (+)** — split the nearest visible logical link;
- **Incremental segments** — optional Add mode which extends the route in placement order: previous → new → previous onward target, with the new sequence based on previous +1;
- **Delete waypoint (−)** — remove the hovered point and repair links;
- **Clean route data** — rebuild physical IDs/link displacements and perform the conservative shared sequence cleanup;
- **Refactor route IDs** — reorder physical waypoint records to maximise natural `+6` links while retaining sequence values and logical targets;
- **Flip all waypoints L/R** — mirror all three routes in projected screen space.

A/B comparison slots can also copy all three waypoint routes from the captured A or B circuit into the current circuit.

The experimental **Per-route sequence squash** remains off by default pending Amiga runtime validation; see [[Further Investigation]].

### Lap-count route guards

Routes A/B/C each expose **Minimum previous sequence for lap** (`0..63`). These are stored in `route_settings.bin` and prevent an early return to the low `0..3` progress range being accepted as a lap before the route has progressed far enough.

## Recovery

Recovery uses the proved 40×28 direction-byte field.

- left/right mouse rotates the selected arrow/group;
- Grab group supports persistent multi-selection;
- rotation step controls write exact byte values;
- Undo and Revert operate independently from other layers.

**Auto recovery** derives directions from the current Surface collision boundary and propagates them through nearby cells. Its final pass always forces the outermost recovery cells to face inward, including otherwise non-active border cells, so the screen boundary has a defined recovery direction.

## Race

Race mode edits the current `$74` compact race setup plus presentation/HUD state.

Positional controls are bounded screen-space sliders for:

- HUD X/Y;
- Flag X/Y;
- Grid X/Y;
- Pit pickup centre X/Y and half-width;
- Pit approach Y;
- Pit box X/Y;
- PIT-board X/Y;
- Pit crew X/Y.

The editor converts projected positions back into the underlying game coordinates where necessary. This prevents ordinary editing from placing Race objects off-screen.

**Revert setup** restores both race setup and HUD placement.

A/B comparison slots can copy pit/service, crew, PIT-board and Pitlane data from comparison A or B while retaining the destination circuit's laps/start/flag/Route-A/B assignment.

The pit-car preview uses the nearest Route C direction but is quantised to the original game's left/right presentation rather than arbitrary rotation.

## MiniMap / GeoMap

MiniMap is the editable race-preview image used by the current package.

GeoMap selects the regional map and positions the race marker. The editor keeps these controls concise; the reverse-engineering source mapping belongs in the technical Wiki pages rather than the UI.

## CPU Choices

CPU Choices authors the six circuit-level automatic Gasoline Alley purchase weights:

```text
Turbos, Brakes, Tyres, Crew, MPG, Engine
```

Circuit values are exported as `cpu_choices.bin`. Playlist Editor may optionally override all six for an individual race.

## Circuit A/B comparison

**Set A** and **Set B** capture comparison circuit identity/data. **Show A/B** is for visual comparison.

Current copy functions are deliberately explicit rather than automatic:

- Waypoints: **Copy A waypoints / Copy B waypoints**;
- Race: **Copy A pits / Copy B pits**.

Copy controls disable when the slot is unset or points at the current circuit.

## Export

Normal custom-circuit output remains **Export circuit ZIP**. Developer/raw exports are retained only for diagnosis/research.

The current package contract is documented on [[Editor and Track Package Workflow]].
