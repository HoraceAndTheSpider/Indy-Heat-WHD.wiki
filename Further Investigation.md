# Further Investigation

This is the **only** wiki page for genuinely open or incomplete work. When an item is proved, remove it from here and integrate the result into the relevant reference page.

The native event selector itself is no longer open; see [[Race, Car and Pit Runtime Structures]] and [[WHDLoad Runtime Overrides and Custom Track Loading]].

## Implement optional playlist v1

The selector/progression is proved, so the remaining work is implementation rather than reverse-engineering.

Initial scope:

- fixed eleven event slots;
- optional file: absence means zero playlist transformation;
- physical Track IDs follow the editor/resource order;
- Track 01–10 use canonical original `$82` templates;
- preserve destination `+$2A.w` race ordinal;
- preserve destination `+$28.w` laps unless an override is supplied;
- preserve a copy of the original race table before any remapping;
- regression-test the retail mapping `01,06,02,03,04,05,07,08,09,10,06`.

Do not patch the native `$6508` advance routine merely to reorder Track 01–10; boot-time table preparation is sufficient.

## Track 11+ virtual tracks

This remains the important step for **adding tracks without removing originals**.

Prove:

- safe staging location for external A/B/C waypoint blocks;
- safe staging for pit/setup data;
- whether slave-owned memory can be referenced directly by game CPU consumers or whether chip/main memory should be reserved;
- a common resource template for +0/+1/+2/+3 allocation/decrunch;
- active-event lookup from `A6+$3DD6` when Track 11+ resource filenames must be selected;
- repeated use of one Track 11+ in multiple event slots;
- transition back to an untouched original track after a custom event.

Track 01 is a promising resource-allocation template because its +1 allocation is the larger `$2804` form, but this is not yet runtime-proven.

## External +1/+2/+3 loading

The `$C800` background override is game-confirmed.

Complete deterministic post-decrunch replacement for:

- +1 foreground/occlusion `$2800/$2804`;
- +2 surface `$1180`;
- +3 recovery/heading `$0460`.

The current “apply pending background at the next `Load`” mechanism is not sufficient as the final generic solution, especially for the last +3 resource.

## Standalone `trackNN_waypoints.bin`

Define and implement a versioned complete A/B/C waypoint payload.

Requirements:

- no dependency on a full modified `main.bin`;
- round-trip all three descriptors/route bytes needed to recreate the track;
- retain boundary/sentinel behaviour;
- initial version may constrain sizes to the source/template track;
- later version should allow relocated/resized route blocks;
- editor import must immediately reparse/redraw;
- WHDLoad must be able to install the same payload into runtime staging data.

Current retail combined route spans are modest (largest is roughly 1.5 KiB), which makes a shared staging design plausible, but arbitrary custom-size limits remain to be defined.

## Versioned `trackNN_setup.bin`

Replace the current `$68` event-number setup file with a physical-track setup.

Exclude:

- event lap count;
- displayed race ordinal.

Include:

- flagman position;
- grid origin/orientation;
- four pit records;
- proved track-local race-presentation positions.

Keep the existing `$68` format only as a temporary backwards-compatible development path if useful.

## Track Package ZIP app workflow

The editor has **not yet** been updated to the intended track package model.

Implement:

- `Open Track Package…`;
- `Save Track Package ZIP`;
- complete export of background/foreground/surface/recovery/waypoints/setup;
- package re-import restoring all layers and immediately refreshing them;
- `main.bin` moved to Advanced/Research;
- waypoint JSON moved to diagnostics/research;
- individual component imports/exports retained under Advanced tools.

## Race presentation coordinates

Trace the real consumers for:

- lap tower X/Y;
- lap digit position/offset;
- timer position;
- speedometer position;
- any common per-track anchor.

Do not assign meanings to unresolved race-record words merely because they are close to proved fields.

## Authentic car rendering in the editor

Resource `$38` is the normal racing-car bank, but Race mode still uses placeholder `drawCarFootprint()` polygons.

Complete:

- heading-to-frame mapping;
- depth/Y band selection;
- player/car recolouring;
- origin/placement rules for grid and pit previews;
- regression tests against extracted `$38` frames.

Then remove the placeholder polygons from normal Race mode.

## Remaining race-object consumers

Complete exact consumer/state traces for unresolved or partly resolved graphics banks, especially `$09`, `$0C`, and detailed `$0E` speedometer/pit-status behaviour.

## Race-record unknown fields

Keep remaining unlabelled fields raw.

`race+$2A` is now resolved as the displayed race/event ordinal and is no longer an open item.

The unknown region between the resource references and proved flag/grid fields still needs consumer traces, particularly for race presentation.

## Variable championship length

The native fixed-length mechanism is now understood: `$82` pointer progression ends on the negative sentinel at `$5E98`, and code also tests the next record at `active+$82`.

Do **not** make variable length a dependency of playlist v1.

After the fixed eleven-slot playlist and Track 11+ staging work reliably, investigate whether the sentinel can be safely relocated or an earlier synthetic sentinel can be introduced for shorter/longer championships.

## Original-format repacking

External WHDLoad assets remain the primary development/deployment path. File Imploder recompression and ADF repacking can be revisited later if a standalone patched-disk distribution path becomes desirable.
