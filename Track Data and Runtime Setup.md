# Track Data and Runtime Setup

This page describes the ten physical circuits, their four principal resources, the eleven retail event records, and the track-package/playlist model.

For disk-loader details see [[Disk Image, Loader and Runtime Resource Map]]. For the WHDLoad implementation see [[WHDLoad Runtime Overrides and Custom Track Loading]]. For route and AI data see [[Waypoint, AI and Car Behaviour]]. For the `$82` record itself see [[Race, Car and Pit Runtime Structures]].

## Physical tracks and retail resources

Each physical circuit uses four principal resource-directory entries:

```text
base+0  $C800        320×256 × 5-plane background artwork
base+1  $2800/$2804  320×256 × 1bpp foreground/occlusion bitmap
base+2  $1180        160×112 × 2bpp surface classification
base+3  $0460        40×28 bytes recovery/heading field
```

| Track ID | Physical track | Background | Foreground | Surface | Recovery |
|---:|---|---:|---:|---:|---:|
| 01 | Illinois | `$39` | `$3A` | `$3B` | `$3C` |
| 02 | New Jersey | `$3D` | `$3E` | `$3F` | `$40` |
| 03 | West Canada | `$41` | `$42` | `$43` | `$44` |
| 04 | South California | `$45` | `$46` | `$47` | `$48` |
| 05 | East Canada | `$49` | `$4A` | `$4B` | `$4C` |
| 06 | Indianapolis | `$4D` | `$4E` | `$4F` | `$50` |
| 07 | Michigan | `$5A` | `$5B` | `$5C` | `$5D` |
| 08 | Colorado | `$5E` | `$5F` | `$60` | `$61` |
| 09 | North California | `$62` | `$63` | `$64` | `$65` |
| 10 | Kentucky | `$66` | `$67` | `$68` | `$69` |

This is also the current editor's physical-track order (`TRACK_BASE_IDS`). User-facing `trackNN_*` filenames should follow this table.

## How a race record identifies its four resources

The resource directory is at runtime `$4C6A`, with `$16`-byte entries.

The four longs at:

```text
race+$36
race+$3A
race+$3E
race+$42
```

point to the `+2.w` first-sector field of four consecutive resource-directory entries.

For example, Illinois background resource `$39` resolves as:

```text
$4C6A + ($39 * $16) + 2 = $5152
```

and Illinois `race+$36.l` contains `$00005152`.

This gives a direct code/data mapping from an event record to its physical resource group; resource IDs do not need to appear in user filenames.

## Background artwork

The background is exactly:

```text
320 × 256 × 5 bits = 51,200 bytes = $C800
```

It is five contiguous plane-major Amiga bitplanes. The editor can import a 320×256 ILBM/IFF, validate/remap it against the proved 32-colour race palette and export the raw `$C800` runtime payload.

An edited background exported this way has been confirmed working in-game through the v1.2 slave.

## Foreground / occlusion bitmap (+1)

Resource +1 is a 320×256 1bpp bitmap used by the moving-object draw path for foreground/occlusion.

For `$2804` variants, the bitmap occupies the first `$2800` bytes and four extra bytes trail it.

The original allocations show that Track 01/Illinois is a useful future staging template because its +1 resource is the larger `$2804` form and its allocation is large enough for either retail form. This is a design observation for Track 11+ virtualisation, not yet a runtime-proven loader.

## Surface classification (+2)

Resource +2 is 160×112 logical cells packed at two bits per cell. Each cell covers 2×2 gameplay pixels over the active 320×224 race region.

```text
0  ordinary / no special response
1  collision/edge correction; invokes recovery heading
2  stronger slowdown (speed -= speed >> 5)
3  weaker slowdown   (speed -= speed >> 6)
```

## Recovery / heading field (+3)

Resource +3 is 40×28 bytes, one value per 8×8 gameplay cell.

Class-1 surface handling uses this field to choose corrective heading/direction.

## Eleven retail events

The race/event records are contiguous at runtime `$5902`, stride `$82`.

Expressed in physical Track IDs:

| Event | Track ID | Track | Laps | `race+$2A` |
|---:|---:|---|---:|---:|
| 1 | 01 | Illinois | 8 | 1 |
| 2 | 06 | Indianapolis | 8 | 2 |
| 3 | 02 | New Jersey | 10 | 3 |
| 4 | 03 | West Canada | 10 | 4 |
| 5 | 04 | South California | 11 | 5 |
| 6 | 05 | East Canada | 10 | 6 |
| 7 | 07 | Michigan | 9 | 7 |
| 8 | 08 | Colorado | 10 | 8 |
| 9 | 09 | North California | 11 | 9 |
| 10 | 10 | Kentucky | 12 | 10 |
| 11 | 06 | Indianapolis | 12 | 11 |

Therefore the retail playlist, expressed as reusable physical Track IDs, is:

```text
01, 06, 02, 03, 04, 05, 07, 08, 09, 10, 06
```

## Indianapolis reuse — exact comparison

Event 2 and event 11 are now byte-compared.

Their three route descriptors are identical and the entire `$82` records differ only at:

```text
+$28.w  laps          $0008 vs $000C
+$2A.w  displayed race ordinal $0002 vs $000B
```

Equivalently, only the low bytes at record offsets `+$29` and `+$2B` differ.

All other bytes are identical, including:

- Route A/B/C pointers, ends, counts and descriptor metadata;
- pit pointer;
- all four resource-directory references;
- flagman position;
- grid origin/orientation;
- display name;
- currently unresolved track-local words.

This is strong structural proof that **the physical-track body of the race record can be reused independently of event-local laps and race ordinal**.

## Normal replacement mode — no playlist

This remains mandatory:

> **If no playlist file exists, do not alter the retail event sequence.**

`trackNN_*` overrides simply replace physical Track NN wherever it is naturally selected.

Thus a single Track 06 Indianapolis package applies to both events 2 and 11, while the unmodified event table preserves 8 and 12 laps respectively.

Missing individual files fall back to retail data.

## Optional playlist

A playlist is an event-to-physical-track mapping layered on top of the native eleven-slot championship.

For the first implementation:

- keep exactly eleven event slots;
- each slot selects Track 01–10 initially, later Track 11+;
- repeated Track IDs are valid;
- preserve the destination event's retail `+$28.w` laps unless an explicit lap override is supplied;
- always preserve the destination event's `+$2A.w` race ordinal.

Because the original game already advances its event pointer natively, built-in-track reordering does **not** require replacing that selector. WHDLoad can prepare/remap the eleven records before normal execution and then allow the original `$82` progression and `$5E98` sentinel logic to continue unchanged.

See [[WHDLoad Runtime Overrides and Custom Track Loading]].

## Track-local presentation assets

A complete reusable track definition is broader than the four race-surface resources.

The proved physical-track presentation data now also includes:

- 78×51 Gasoline Alley circuit preview;
- total-laps mini-display X/Y anchor;
- Gasoline Alley map-marker X/Y and orientation;
- display name;
- flagman/grid/pit setup.

The final custom setup also needs a **regional map selector** and marker-visible flag. Region selection is an extension field; the retail game always uses its North America map.

See [[Race Presentation and Graphics Resources]] for graphic formats and consumer proof.

## Track Package ZIP — intended normal editor format

The normal save/import unit should be a complete ZIP:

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

The same package serves two purposes:

- **Editor:** import it to restore the whole edited track.
- **WHDLoad:** extract recognised track components into the game data directory/custom-track library.

`manifest.json` is editor metadata and can be ignored by the slave.

Shared regional maps are installed once as common custom-support assets rather than duplicated into each track ZIP.

The current app has not yet been converted to this workflow; see [[Editor and Track Package Workflow]].

## `trackNN_setup.bin`

The current development `$68` race setup mixes event laps with track-local data. The final reusable versioned setup should instead contain physical-track-local values and IDs.

It should include at minimum:

- flagman position;
- start/grid origin and orientation;
- four pit records;
- total-laps display X/Y anchor;
- map-region ID;
- map-marker X/Y;
- map-marker orientation and visibility;
- track display name or a versioned reference to it;
- subsequently proved timer/speed/status anchors.

It should **not** contain:

- event lap count;
- displayed race ordinal;
- raw retail resource-directory pointers;
- raw retail preview-descriptor pointers.

Those are respectively event-level values or runtime implementation details.

## `trackNN_waypoints.bin`

Waypoints currently reside inside the decrunched main. The final track package should carry complete A/B/C route data rather than a session-delta JSON patch or complete `main.bin`.

The Indianapolis comparison proves that both retail Indianapolis events already share the same route data, so one Track 06 waypoint component is sufficient.

The versioned BIN and runtime relocation rules remain implementation work on [[Further Investigation]].

## `trackNN_preview.bin`

Every custom physical track requires a 78×51 five-plane Gasoline Alley preview.

The editor should:

1. auto-generate a preview from the 320×256 track image;
2. keep it inside the Track Package;
3. allow a manually improved preview to replace the auto-generated version;
4. validate palette, dimensions and planar conversion before export.

## Common regional map asset set

Custom support should install one common map set for:

```text
North America (clean, no static location dots)
South America
Europe
Asia
Africa
World
```

Each track chooses one map by ID and supplies its own dynamic marker metadata. This keeps geographic presentation reusable and avoids baking a complete map into every Track Package.
