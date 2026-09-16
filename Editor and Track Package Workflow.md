# Editor and Track Package Workflow

This page defines the intended user-facing editor workflow and the boundary between editor projects, WHDLoad runtime files and research-only exports.

For the underlying physical data see [[Track Data and Runtime Setup]], [[Waypoint, AI and Car Behaviour]] and [[Race, Car and Pit Runtime Structures]]. For runtime loading see [[WHDLoad Runtime Overrides and Custom Track Loading]].

## Design objective

A user creating or modifying a circuit should not need to understand which bytes happen to live in the retail resource directory versus the decrunched main program.

The normal workflow should be:

```text
open original Disk.1 / existing Track Package
                |
                v
              edit
                |
                v
        Save Track Package ZIP
                |
        +-------+-------+
        |               |
        v               v
re-import later     deploy via WHDLoad
```

The immutable retail disk remains the source baseline.

## Current editor state

The current app can already edit/view substantial parts of the track model, including:

- background artwork/IFF conversion;
- foreground/occlusion;
- surface map;
- recovery/heading data;
- A/B/C waypoints;
- race setup/grid/pits/flag elements.

However its export UX still reflects the research history:

- separate raw resource downloads;
- waypoint patch JSON;
- complete modified `main.bin`;
- development `$68` race setup.

Those outputs are useful diagnostically but are not the intended final project format.

The editor is therefore **behind the current runtime/file-model design** and should be brought up to date before Track 11+ development expands further.

## Normal Track Package ZIP

A complete physical track project should contain:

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

The package should be complete rather than session-differential: reopening it later must restore the full authored track without requiring the original edit history.

## Component responsibilities

### Background

320×256 five-plane track artwork, with IFF/ILBM import/export support retained.

### Foreground

320×256 1bpp occlusion layer.

### Surface

160×112 packed 2bpp surface behaviour.

### Recovery

40×28 heading/recovery data.

### Waypoints

Complete A/B/C route payload in a versioned standalone format. Normal saving must no longer require a full modified `main.bin`.

### Setup

Versioned physical-track setup containing grid, pits, flag, proved presentation anchors and map metadata. Event laps/race ordinal are deliberately excluded.

### Preview

78×51 five-plane Gasoline Alley circuit preview. The editor should auto-generate it from the main track image and permit manual replacement/cleanup.

## Regional map editing

Regional maps are shared installation assets, not stored separately inside every track package.

A track's setup should expose:

- region map selection: North America / South America / Europe / Asia / Africa / World;
- marker X/Y;
- one of four arrow orientations;
- marker shown/hidden.

The editor should display the selected region map and allow the marker to be placed by clicking directly on it.

The clean North America replacement should omit the retail static location dots so the dynamic arrow is authoritative.

## Playlist / championship UI

Playlist editing belongs above the individual track editor.

For the first version it should show eleven event slots. Each row contains:

```text
event number
selected Track ID / name
lap override: inherit or explicit value
```

Tracks may be repeated and reordered.

The editor should support named playlist export matching the WHDLoad `CUSTOM=<filename>` workflow.

Variable championship length is intentionally later work.

## Advanced / Research exports

Keep the lower-level tools, but separate them from normal saving:

```text
Advanced / Research
- individual component BIN exports
- waypoint diagnostic JSON
- modified decrunched main.bin
- technical race/resource data
```

`main.bin` should never be presented as the normal deployment artifact.

## Import behaviour

Opening a Track Package should apply every component to the current in-memory model and immediately refresh the corresponding editor layers.

This includes the previously troublesome visual-refresh path: imported background/foreground/surface/recovery data must update the actual canvas state used by the active editor, not only the underlying resource byte buffer.

## Validation before save

A package save should validate at least:

- dimensions/lengths of +0/+1/+2/+3;
- route record integrity and descriptor boundaries;
- setup structure/version;
- preview dimensions/palette;
- map-region ID and marker range;
- required Track ID/name metadata;
- no unresolved pointers are being serialized as portable track data.

## Relationship to custom mode

Normal editing and package creation should not depend on WHDLoad being in custom mode.

Deployment of custom Track 11+ assets is enabled by the slave's custom-mode gate. The editor simply produces deterministic files; the runtime decides whether to consume them.

## Implementation status

This page describes the **target user workflow**. It is not yet fully implemented. The staged delivery plan is maintained on [[Further Investigation]].
