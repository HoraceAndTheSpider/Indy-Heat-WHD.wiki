# Further Investigation

This is the **only** wiki page for genuinely open or incomplete work. It also serves as the forward implementation plan. When an item is proved/completed, remove it from here and integrate the stable result into the relevant reference page.

The event selector, retail-track playlist remap, Indianapolis reuse, Gasoline Alley preview pointer, map-marker fields and total-laps mini-display path are no longer open questions.

## Priority rule

The project has reached the point where runtime concepts are moving faster than the editor.

**Do not start broad new reverse-engineering strands until the file/runtime/editor contract below has caught up.**

Track 11+ remains the goal, but it should follow a deliberate consolidation sequence rather than accumulating more one-off exports and slave hooks.

# Milestone 1 — stabilise custom runtime configuration

Goal: turn the successful retail-track playlist proof into a deliberate opt-in custom mode.

### Work

- preserve existing `CUSTOM1` behaviour/compatibility;
- implement `CUSTOM2=1` as the custom-track extension gate;
- when custom mode is off, avoid custom playlist/Track 11+/regional-map file probing;
- use WHDLoad `resload_GetCustom` so `CUSTOM=<filename>` selects a bespoke named playlist;
- define the empty-`CUSTOM` default filename behaviour;
- retain the `$34` playlist-v1 payload and eleven-event native progression;
- keep no-playlist/no-custom behaviour identical to retail/current one-for-one replacement;
- put clear validation/failure behaviour around invalid playlist headers, Track IDs and missing required custom-support assets.

### Deliverables

1. complete updated WHDLoad source ZIP;
2. sample named playlists including retail-order, reverse-order and repeated-track cases;
3. short runtime test matrix;
4. wiki update only if implementation details differ from the contract already documented.

### Acceptance

- `CUSTOM2` absent: current retail/one-for-one behaviour unchanged;
- `CUSTOM2=1` + named playlist: reorder works;
- lap inherit works;
- lap override works in race logic;
- malformed/missing playlist cannot partially rewrite the event table.

# Milestone 2 — complete track presentation contract

Goal: make every presentation element required by a custom physical track explicit and portable.

### Total-laps display

Replace the retail 8–12 frame lookup with a safe renderer for the playlist's actual lap value while preserving the authentic visual style.

Do not allow arbitrary lap overrides to index beyond the retail table before this fix is installed.

### Circuit preview

- define `trackNN_preview.bin`;
- preserve 78×51 five-plane output;
- prove runtime redirection/staging for Track 11+;
- define auto-generation plus manual-replacement rules for the editor.

### Regional maps

User-created common map art is planned for:

```text
North America (cleaned, no static location dots)
South America
Europe
Asia
Africa
World
```

Work required:

- lock the common map binary format around the existing 78×47 five-plane display slot;
- assign stable map IDs;
- add map ID + marker visibility to the versioned track setup;
- preserve `+$4A/+4C/+4E` semantics for marker X/Y/orientation;
- validate required common map assets at custom-mode startup.

### Remaining presentation fields

Trace only what is still needed for the portable setup, particularly speed/timer/status anchors. Avoid reopening already-settled graphics work.

### Deliverables

1. presentation/setup format specification;
2. WHDLoad presentation-loader source test;
3. regional-map asset specification/templates for the user's artwork;
4. lap-display runtime fix.

# Milestone 3 — freeze portable track component formats

Goal: remove dependency on modified `main.bin` and event-number setup files.

## `trackNN_waypoints.bin`

Define a complete versioned A/B/C payload:

- all three route descriptors/data needed to recreate the track;
- boundary/sentinel behaviour retained;
- no session-delta JSON dependency;
- initial version may constrain route sizes to safe limits;
- later relocation can support larger custom routes.

## `trackNN_setup.bin`

Include physical-track-local data only:

- pits;
- grid origin/orientation;
- flag position;
- total-laps display anchor;
- map-region ID;
- map-marker X/Y/orientation/visibility;
- preview/name metadata as IDs/versioned data rather than raw pointers;
- subsequently proved timer/speed/status anchors.

Exclude event laps, event ordinal and retail runtime pointers.

### Deliverables

1. format documentation;
2. parser/serializer tests;
3. WHDLoad loader support for retail Track 01–10 using the new files;
4. backwards-compatible handling/removal plan for legacy `$68` `indyheat_rXX_setup.bin`.

# Milestone 4 — editor catch-up

Goal: make the application match the now-stable track/event/runtime model **before Track 11+ is expanded**.

Implement [[Editor and Track Package Workflow]]:

- `Open Track Package…`;
- `Save Track Package ZIP`;
- complete background/foreground/surface/recovery/waypoints/setup/preview round-trip;
- preview auto-generation and manual replacement;
- regional-map selector and click-to-place marker;
- marker orientation/visibility;
- proved presentation-anchor editing;
- eleven-slot playlist editor with Track ID and optional lap override;
- named playlist export;
- `main.bin` and waypoint JSON moved to Advanced/Research;
- imported data must immediately redraw the real editor state;
- use authentic resource `$38` cars instead of `drawCarFootprint()` placeholders.

### Deliverables

1. application ZIP with complete changed files at ZIP root;
2. relevant automated tests;
3. sample Track Package ZIP that can be saved, reopened and re-exported byte-stably where expected;
4. a retail-track playlist/package end-to-end demonstration.

# Milestone 5 — deterministic runtime loading of every track component

Goal: remove the remaining background-only special case.

Implement deterministic post-decrunch replacement for:

- +0 background `$C800`;
- +1 foreground `$2800/$2804`;
- +2 surface `$1180`;
- +3 recovery `$0460`.

The final +3 resource must not depend on a later unrelated `Load` call to flush a pending replacement.

Also load/resolve:

- waypoints;
- setup;
- preview;
- common selected regional map.

### Deliverables

1. updated slave source;
2. component-level regression test assets;
3. retail Track 01–10 modified-track runtime validation.

# Milestone 6 — Track 11+ without removing originals

Goal: insert genuinely new custom tracks into the library while retaining all ten retail tracks.

Prove and implement:

- safe staging memory for external A/B/C route blocks;
- safe pit/setup/preview descriptors;
- selected custom Track ID lookup from playlist/current event;
- resource staging using a retail allocation template or a cleaner equivalent;
- repeated use of one custom track in multiple events;
- transition custom -> retail -> custom without stale data;
- all presentation assets including regional map marker;
- package validation for missing custom components.

Do not make variable championship length a prerequisite.

### Acceptance demonstration

A useful first end-to-end custom championship is:

```text
retail track
custom Track 11
retail track
custom Track 11 again
```

with correct routes, collision/surface, foreground occlusion, pits/grid, preview, map marker, laps and transition restoration.

# Later work

Only after the milestones above are stable:

- variable championship length / relocated sentinel;
- additional playlist metadata;
- finish the exact second AI service trigger and the `car+$26 == $000D` Route-C suppression case;
- trace the exact consumers/semantics of still-unresolved race-object banks such as `$09` and `$0C`, where useful;
- original File Imploder recompression and ADF repacking;
- broader presentation polish unrelated to custom-track correctness.
