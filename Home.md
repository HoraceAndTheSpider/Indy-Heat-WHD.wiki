# Indy Heat Amiga reverse engineering

This wiki is the long-term technical knowledge base for the Amiga **Indy Heat** reverse engineering, HTML5 circuit editor and WHDLoad custom-circuit work.

Its primary purpose is to preserve **settled data mappings, runtime behaviour, binary layouts, graphics decoding and proven implementation facts so that later work does not repeat the same research**. Editor operating instructions are intentionally secondary and kept on separate pages.

**Authority:** current GitHub `master`, current pushed wiki, checked-in tests and the latest explicit runtime-tested handover. Live Amiga/FS-UAE behaviour is the acceptance result where a static assumption disagrees with runtime evidence.

## Current state — 6 October 2026

Current checked-in WHDLoad development milestone is **1.3 test 51**.

Current editor line is **v0.189**. Recent editor work has concentrated on final authoring usability rather than changing the game-data contract: shared palette/stencil tools, live/bounded Race editing, route refactor/incremental waypoint authoring, A/B copy tools, Auto Recovery border handling, cleaner defaults/mobile interaction and independent edit-mode versus View-overlay behaviour.

The custom runtime keeps the established **2–20 authored lap** policy, supports compact IHPL championships and circuit IDs **0–99**, and uses explicit custom circuit data rather than retaining a retail runtime parent/template.

The custom architecture treats the ten retail physical circuits as immutable source data, builds one reusable active `$82` race record at `$95600` for every custom event, and loads custom circuit assets into the fixed high-memory arena. See [[WHDLoad Runtime Overrides and Custom Track Loading]].

## Research/data pages

These pages contain the durable reverse-engineering reference:

- [[Disk Image, Loader and Runtime Resource Map]]
- [[Track Data and Runtime Setup]]
- [[Waypoint, AI and Car Behaviour]]
- [[Race, Car and Pit Runtime Structures]]
- [[Race Presentation and Graphics Resources]]
- [[WHDLoad Runtime Overrides and Custom Track Loading]]

## Limited editor reference

Editor documentation remains separate and concise:

- [[Circuit Editor Operations]] — user-facing controls and interaction reminders.
- [[Editor and Track Package Workflow]] — package/editor architecture and authoring contract.

## One unresolved-work page

- [[Further Investigation]] is the **only** wiki page for unresolved research, validation and future work.

Settled results must be moved from that page to the appropriate research/data page.

## Do not repeat settled work

Do not restart the following work unless current code/data or a new runtime observation directly contradicts the wiki:

- Disk.1/resource-directory/File Imploder mapping and decompression;
- stock track resource-group discovery and event selector/Indianapolis reuse;
- six-byte complemented waypoint encoding and explicit relative links;
- custom high-memory resource/route/pit architecture with a reusable active `$82` race record;
- playlist binary layout and current custom championship contract;
- 2–20 authored lap/current-lap presentation work;
- race graphics resource `$38` as the racing-car bank;
- `$10/$11` as 44-entry driver/face banks;
- `$05` pit-crew and `$08` PIT-board family/frame mapping;
- `$09` as the Grass/Gravel Trap tyre-spray bank and `$0C` as the out-of-fuel companion smoke/effect bank;
- Gasoline Alley/presentation palette mapping used by the face graphics;
- explicit `$74` race setup, `route_settings.bin` and CPU Choices runtime application;
- removal of `template.bin` and retail-template inference for `circuit_10+`.

When implementation can proceed from a documented finding, use the documented finding as the specification rather than re-proving it.

## Near-term completion work

The intentionally open work is summarised on [[Further Investigation]]. In practical terms the remaining project milestones are now:

- classify the remaining secondary race-graphics questions, led by the non-normal `$38` frames and the six non-mirror `$10/$11` driver pairs;
- implement the procedural Special Functions authoring workflow;
- carry out the final WHDLoad/package/size cleanup from fresh measurements;
- perform the final release regression and low-memory checks.
