# Indy Heat Amiga reverse engineering

This wiki is the long-term technical knowledge base for the Amiga **Indy Heat** reverse engineering, HTML5 circuit editor and WHDLoad custom-circuit work.

Its primary purpose is to preserve **settled data mappings, runtime behaviour, binary layouts, graphics decoding and proven implementation facts so that later work does not repeat the same research**. Editor operating instructions are intentionally secondary and kept on separate pages.

**Authority:** current GitHub `master`, current pushed wiki, checked-in tests and the latest explicit runtime-tested handover. Live Amiga/FS-UAE behaviour is the acceptance result where a static assumption disagrees with runtime evidence.

## Current state — 24 September 2026

Current checked-in WHDLoad development line remains **1.3 test 34**. The current handoff contains the **1.3 test 35** source candidate for compilation/runtime testing; it is not yet pushed.

Current pushed editor line includes the **v0.102 retail graphics inspector**. Its original `$10/$11` “car” labels are superseded by the graphics research on [[Race Presentation and Graphics Resources]]: `$10/$11` are driver/face presentation banks and the actual racing-car bank is resource `$38`.

The custom runtime keeps the established **1–20 lap** race contract, supports IHPL championships of **1–99 events**, and retains circuit IDs **0–99**. Retail mode remains the original eleven-event game.

The custom architecture treats the ten retail physical circuits as immutable source data, builds one reusable active `$82` race record at `$95600` for every playlist event, and continues to load custom circuit assets on demand into the existing fixed high-memory arena. See [[WHDLoad Runtime Overrides and Custom Track Loading]].


## Historical runtime proof retained — test 22

The 18 September test-22 milestone remains useful evidence even though the runtime architecture has since advanced. It proved together that:

- `CUSTOM2=1` custom runtime remained stable;
- playlist v2 could select `circuit_10+`;
- `circuit_12` worked as an Illinois-derived custom circuit;
- editor-exported waypoint edits worked when written into the original retail waypoint locations;
- the test-16 private relocation implementation was rejected;
- gameplay could exceed the retail 12-lap ceiling;
- the current-lap tower displayed `1..19`, then retail `F` for the final lap;
- the timer/shared glyph renderer remained untouched;
- total-lap presentation remained on the previously proved compositor path.

Later tests superseded the route/resource relocation architecture without invalidating those presentation/gameplay proofs.

## Research/data pages

These pages should contain the majority of wiki content. New source-proven or runtime-proven findings belong here, with offsets, data layouts, frame ranges, examples and images where useful.

- [[Disk Image, Loader and Runtime Resource Map]]
- [[Track Data and Runtime Setup]]
- [[Waypoint, AI and Car Behaviour]]
- [[Race, Car and Pit Runtime Structures]]
- [[Race Presentation and Graphics Resources]]
- [[WHDLoad Runtime Overrides and Custom Track Loading]]

## Limited editor reference

Editor documentation is deliberately separate from the game-data research pages and should remain concise.

- [[Circuit Editor Operations]] — user-facing controls and interaction reminders.
- [[Editor and Track Package Workflow]] — package/editor architecture and authoring contract.

## One unresolved-work page

- [[Further Investigation]] is the **only** wiki page for unresolved research, validation and future investigation.

Settled results must be moved from that page to the appropriate research/data page.

## Do not repeat settled work

Do not restart the following work unless current code/data or a new runtime observation directly contradicts the wiki:

- Disk.1/resource-directory/File Imploder mapping and decompression;
- stock track resource-group discovery and event selector/Indianapolis reuse;
- six-byte complemented waypoint encoding and explicit relative links;
- custom high-memory resource/route/pit architecture with a reusable active `$82` race record;
- playlist v1/v2 binary layout and count-driven `1..99` championship contract;
- current-lap `1..19,F` / 20-lap gameplay contract;
- race graphics resource `$38` as the racing-car bank;
- `$10/$11` as 44-entry driver/face banks;
- `$05` pit-crew and `$08` PIT-board family/frame mapping;
- Gasoline Alley/presentation palette mapping used by the face graphics.

When implementation can proceed from a documented finding, use the documented finding as the specification rather than re-proving it.
