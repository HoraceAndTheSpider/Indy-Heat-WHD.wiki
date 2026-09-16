# Further Investigation

This is the **only** wiki page for genuinely open or incomplete work. When an item is proved, remove it from this page and integrate the finding into the relevant reference page.

## Event selection and optional playlist hook

The retail game has eleven contiguous `$82` event/race records for ten physical tracks, with Indianapolis used for events 2 and 11. A separate native playlist/index table has not been proved.

Still required:

- trace the code which selects the active `$82` record at race setup;
- identify how the game advances from one event to the next;
- identify championship completion/termination logic;
- identify whether progression is a simple contiguous-record walk or uses another selector/table;
- explicitly compare event 2 and event 11 Indianapolis route descriptors to confirm whether all waypoint pointers/counts are identical as expected;
- establish the safest WHDLoad hook/register/pointer for optional external playlist resolution.

The external playlist feature does **not** require a native playlist table. The important requirement is a reliable active-event hook.

First implementation should keep the native eleven-event championship length. Variable playlist length can be investigated later.

## Playlist binary format

The design semantics are settled enough to guide implementation:

- playlist is optional;
- no `playlist.bin` = untouched retail event sequence and event-local values;
- entries select a track-library ID;
- repeated track IDs are valid;
- Track 01–10 represent the ten original physical tracks;
- Track 11+ represent additional external tracks;
- an optional per-event lap override may replace `race+$28.w`;
- if the override is absent, preserve the original destination event's lap count.

The exact versioned binary header/record encoding should be fixed only after the event-selector hook is proved.

## Built-in-track reordering

A playlist cannot reorder original tracks merely by substituting resource files: route descriptors, pit pointers, grid/presentation data, resource pointers and display name are also attached to a race record.

Trace and prototype the safest method for a playlist-selected original track:

- redirect the active race-record pointer to a canonical source record; or
- copy only proved track-local fields into the destination event record; or
- build a safe working record used by the track-setup routine.

Preserve destination-event fields (especially lap count) unless explicitly overridden.

## Additional track IDs (`track11+`)

Prove a runtime strategy for tracks which do not correspond to any retail resource group.

Likely development path:

- use the selected event's normal resource loads as allocation/decrunch templates;
- at the proved post-decrunch points replace the four resources with the selected external track files;
- install external route/setup structures at the active-race setup hook;
- avoid adding permanent entries to the original 108-entry resource directory unless later evidence makes that preferable.

Memory lifetime and maximum additional route-data size must be tested before claiming arbitrary-size custom routes.

## External +1/+2/+3 loading

The external `$C800` background path is proven in-game. Complete equivalent replacement paths for:

- +1 foreground/occlusion `$2800/$2804`;
- +2 surface `$1180`;
- +3 recovery/heading `$0460`.

The loader must preserve four trailing bytes on `$2804` originals where the package only replaces the `$2800` bitmap, or define a full-resource package size explicitly.

## Standalone waypoint BIN

Define and implement a versioned `trackNN_waypoints.bin` which round-trips complete A/B/C route data without requiring a full modified main image.

Initial version may keep original descriptor sizes. A later version should support relocated/resized route blocks for genuinely new circuits while preserving descriptor metadata and boundary/sentinel behaviour.

Add editor import, no-op round-trip tests and WHDLoad application tests.

## Versioned track setup

Replace the current development `$68` race-number setup file with a physical-track-oriented `trackNN_setup.bin`.

The new format should exclude event-only lap count and retain/provide:

- flagman position;
- grid origin/orientation;
- four pit records;
- proved track-local race-presentation coordinates.

Keep backwards compatibility with the current `$68` development loader only as long as useful during transition.

## Race presentation coordinates

Trace the real consumer/draw path for:

- lap tower position;
- lap number/digit positioning;
- timer position;
- speedometer position;
- relationship, if any, between those positions and a shared per-track anchor.

Do not assign semantics to unresolved race-record words merely because they are spatially near `+$5C..+$6A`.

Once proved, integrate them into [[Race, Car and Pit Runtime Structures]] and [[Race Presentation and Graphics Resources]], and add the track-local values to the versioned setup component.

## Authentic car rendering in the editor

Resource `$38` is now identified as the normal racing-car bank, but Race mode still uses placeholder polygons.

Complete:

- exact heading-to-frame mapping for all 32 directions;
- depth/Y band selection;
- player/car recolouring;
- origin/placement rules for grid and pit previews;
- editor regression tests against extracted `$38` reference frames.

Remove `drawCarFootprint()` from normal Race-mode presentation once the real renderer is ready.

## Remaining race-object consumers

Complete exact consumer/state traces for unresolved or partly resolved banks, especially `$09`, `$0C`, and the detailed `$0E` speedometer/pit-status restoration role.

## Race-record unknown fields

Keep unresolved bytes raw. In particular:

- prove `race+$2A.w` before assigning a user-facing name;
- catalogue the currently unknown region between the resource references and proved flag/grid fields;
- determine which values are physical-track-local versus event-local.

This distinction matters to safe playlist remapping.

## Variable championship length

After the fixed eleven-slot playlist works reliably, investigate whether championship termination can be safely parameterised so a playlist can contain fewer or more than eleven events.

Do not make this a dependency for the initial playlist feature; track reuse within the native eleven-event structure already solves the main custom-track use case.

## Original-format repacking

External WHDLoad assets are the primary development/deployment path. Original File Imploder recompression and ADF repacking can be revisited later if a standalone patched-disk distribution path is desirable.
