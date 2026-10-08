# Indy Heat Amiga reverse engineering

This wiki is the long-term technical knowledge base for the Amiga **Indy Heat** reverse engineering, HTML5 circuit editor and WHDLoad custom-circuit work.

Its primary purpose is to preserve **settled data mappings, runtime behaviour, binary layouts, graphics decoding and proven implementation facts so that later work does not repeat the same research**. Editor operating instructions are intentionally secondary and kept on separate pages.

**Authority:** current GitHub `master`, current pushed wiki, checked-in tests and the latest explicit runtime-tested handover. The latest Dropbox mirror may be newer than GitHub between the owner's commits. Live Amiga/FS-UAE behaviour is the acceptance result where a static assumption disagrees with runtime evidence.

## Current state — 8 October 2026

Current Dropbox WHDLoad source declares **`1.3 test 52`**. Test 51 corrected the explicit IHWP boundary-record validation without incorrectly rejecting a valid non-closed Route C; test 52 added an optional **0–12 pixel lower-player-HUD offset** to the `$76` compact `race_setup.bin` at `+$74.w`. Those source changes must not be mistaken for newly confirmed full runtime acceptance. See [[October 2026 Development Status]].

The editor mirror includes a **v0.193-labelled targeted delivery** and `$76` race-setup code. Earlier Wiki/App README version text (`v0.189`, `$74`) is historical; the current production files and runtime observation take precedence. The current `app/special-functions/manifest.js` registers **23 procedural modules**, superseding the earlier placeholder-only status. See [[October 2026 Development Status]].

The custom runtime retains the established **2–20 authored lap** policy, compact IHPL championships and circuit IDs **0–99**, using authored custom circuit data rather than retaining a retail runtime parent/template. Ten retail physical circuits are immutable source data. Each active event uses a reusable `$82` race record at `$95600` plus the fixed high-memory arena; [[WHDLoad Runtime Overrides and Custom Track Loading]] contains the underlying architecture.

Original `Disk.1` has a documented **107-valid-entry** resource schedule (`$00..$6A`) with known and unknown entries, checked against the byte-exact master image; see [[Original Disk.1 Resource Schedule]]. Two **ChipTracker music** resources and twenty extracted **headerless 8-bit 8SVX-style sample bodies** are listed on [[Audio Resources and Formats]]. Proven player/car fields and their *unmapped* areas are now consolidated on [[Player, Driver and Car Data Structures]], ready for the next narrow investigation.

## Research/data pages

These pages contain the durable reverse-engineering reference:

- [[Disk Image, Loader and Runtime Resource Map]]
- [[Original Disk.1 Resource Schedule]] — every valid resource ID in one table, including unknowns and links to existing art/audio.
- [[Audio Resources and Formats]] — ChipTracker music and headerless 8-bit samples.
- [[Track Data and Runtime Setup]]
- [[Waypoint, AI and Car Behaviour]]
- [[Race, Car and Pit Runtime Structures]]
- [[Player, Driver and Car Data Structures]] — evidence-based field offsets, open spans and next driver investigation.
- [[Race Presentation and Graphics Resources]]
- [[WHDLoad Runtime Overrides and Custom Track Loading]]
- [[October 2026 Development Status]] — current source status and procedural modules (not a second research backlog).

## Limited editor reference

Editor documentation remains separate and concise:

- [[Circuit Editor Operations]] — user-facing controls and interaction reminders.
- [[Editor and Track Package Workflow]] — package/editor architecture and authoring contract.
- [[Special-Functions-Architecture-and-Rules]] — module registration, layer semantics and plugin versioning.
- [[Special-Functions-Current-State]] — historical project milestones; use [[October 2026 Development Status]] for the latest module inventory.

## One unresolved-work page

- [[Further Investigation]] is the **only** wiki page for unresolved research, validation and future work.

Settled results must be moved from that page to the appropriate research/data page. The graphics, audio and driver structure pages preserve data and known unknown fields; they are not alternative research backlog pages.

## Do not repeat settled work

Do not restart the following work unless current code/data or a new runtime observation directly contradicts the wiki:

- Disk.1/resource-directory/File Imploder mapping and decompression;
- stock track resource-group discovery, known preview groups and event selector/Indianapolis reuse;
- six-byte complemented waypoint encoding, relative links and legitimate route boundary records;
- high-memory custom resource/route/pit architecture with a reusable active `$82` race record;
- playlist mapping, 2–20 authored laps and confirmed current custom championship contract;
- racing cars `$38`, opposite-facing portraits `$10/$11`, pit crew `$05`, PIT boards `$08`;
- `$09` Grass/Gravel tyre spray; `$0B/$0C` out-of-fuel overlay/smoke;
- player/car graphics colour mapping, including the **black tyres** in `$38`;
- main/high-score ChipTracker resources `$01/$51`, and `$24..$37` raw extracted sample bodies;
- Gasoline Alley/presentation palette mapping;
- explicit `$76` race setup, route guards and CPU Choices runtime application;
- removal of `template.bin` and retail-template inference for `circuit_10+`.

When implementation can proceed from a documented finding, use the documented finding as its specification rather than re-proving it. Follow the repository `AGENTS.md` implementation gate.

## Near-term completion work

The intentionally open work is indexed on [[Further Investigation]]. Practical priorities are identifying static DRIVER/live player-car structure ownership and unknown fields, completing original resource contact sheets where not yet available, refining the procedural Special Functions individually, and final WHDLoad/package/size/regression checks. Do not repeat settled graphic/audio mapping to begin these activities.
