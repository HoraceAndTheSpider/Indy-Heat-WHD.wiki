# Further Investigation

Updated: 26 September 2026

This is the single Wiki page for unresolved work. Settled findings must be moved to the relevant subject/data page and removed from here. Do not create additional “research backlog”, “unknowns”, “future investigation” or equivalent Wiki pages.

## Race graphics still unresolved

The major graphics locations and normal selectors are settled on [[Race Presentation and Graphics Resources]].

Remaining questions are narrow:

- identify resource `$09`;
- identify resource `$0C`;
- classify the 80 non-normal-driving `$38` frames inside each 112-frame perspective block (`+0..39` and `+72..111` relative to each block);
- determine the exact consumer/state distinction between `$10` and `$11`, particularly why IDs `04,05,13,15,26,37` are not simple mirrors.

Do not re-investigate whether `$38` is the racing-car bank, whether `$10/$11` are faces, the established `$05/$08` frame-family ranges, the settled `pit+$14` Pit Side selector, or the confirmed female-driver `+$1B` lookup.

## Custom-track full-independence implementation

The semantic investigation needed for this pass is now substantially settled. Project rule remains:

> `circuit_15` is Circuit 15; it should not need to remain “modified Illinois” or retain a retail parent/template at runtime.

WHDLoad test 47 has already removed several earlier inheritances:

- `route_settings.bin` is mandatory/applied for `circuit_10+`; the three route lap guards are explicit and adjacent unused tail bytes are cleared;
- the complete `$70` `race_setup.bin` is consumed, including all four explicit Pitlane controls;
- six-byte `cpu_choices.bin` and per-event Playlist CPU Choices are implemented;
- the largest CUSTOM2 workspace buffers have moved into `$96000..$97FFF`.

Two key template-linked race areas were reviewed on 26 September:

1. **`race+$6C.l` Route A/B Y-sign polarity** — this is still a genuine semantic inheritance in test 47 and must become explicit custom package data. Planned editor representation is a semantic two-choice A/B Y-side assignment; planned package format is `$74` `race_setup.bin` with `+$70..+$73 = race+$6C.l`.
2. **`race+$46.l` MiniMap descriptor** — investigation is now closed. It is a generic BOB-bank descriptor, not track geometry. All circuit previews use `count=1`, `flags=0`; its only circuit-specific input is the preview resource pointer. Generic flag `$0200` creates a mask for source indices `4..7` and ORs it into the fifth display bitplane, but previews do not use that flag. A custom descriptor can therefore be synthesised without any retail template.

The next implementation pass should then:

- update the editor to author `race+$6C.l` explicitly and re-export active custom circuits;
- build/clear one disposable custom `$82` race record rather than copying a retail `$82` template;
- construct private custom resource entries from the known package size contract rather than copying retail entries;
- construct a private MiniMap descriptor/resource entry pointing at `$93000` and remove the throw-away retail preview load;
- remove `template.bin`, route-count template inference, template scratch/map/state from the `circuit_10+` runtime contract;
- make current editor-produced custom members strict: background, foreground, surface, recovery, preview, waypoints, route settings, race setup, presentation, name and CPU choices must all be present/valid;
- consume the already-loaded `$95100` race setup for pits instead of reopening the same file;
- remove the initial waypoint load/validation whose only purpose is template inference.

The editor may temporarily retain an internal retail `hostIndex` as a workspace mechanism while existing editing modules still operate on retail-shaped records. That must not be treated as custom-circuit identity or exported runtime parent metadata once the new package/runtime contract is active.

This is now a contained implementation task, not an invitation to reopen settled Disk.1/resource/decompression research.

## Runtime-test the experimental per-route sequence squash

`Clean route data` has an experimental Per-route sequence squash mode which compacts each route's sequence values independently. It is OFF by default.

Retail North California Route C deliberately omits progress values used by Routes A/B. Static comparison indicates that independently compacting C makes same-number cross-route points align substantially worse, so the gaps may preserve cross-route progress alignment.

Required acceptance test: export a circuit with the experimental mode enabled and confirm AI progress, route switching, recovery and lap behaviour in-game before treating route-local compaction as safe.

## WHDLoad 1.3 release validation

### Current milestone: test 47 on the test-43 accepted base

Test 43 remains the broad runtime-accepted championship baseline: retail/custom/mixed circuits, changed laps and short/long championships were exercised there. Test 46 fixed repeated-championship restart state. Current checked-in test 47 retains those fixes, adds v0.122 circuit/Playlist CPU Choices, and moves the largest CUSTOM2 workspace out of the Slave image; the CPU Choices path has passed a functional user smoke test.

Do not reopen the test-35..43 retail-selection path unless new runtime evidence contradicts it. The next regression should focus on the no-inheritance changes rather than replaying settled selection research.

### Remaining release regression

Before declaring WHDLoad 1.3 complete, still perform a consolidated regression after the remaining custom-runtime/shop-weight/package work:

- several consecutive custom races;
- two custom circuits sharing one structural template;
- custom → custom, custom → retail and retail → custom transitions;
- all four main graphical resources changing between events;
- MiniMap, circuit name, regional map, race setup, pits and routes together;
- explicit `$74` race setup / Route A-B polarity after that editor change;
- circuit and Playlist CPU Choices look-forward behaviour;
- `MemConfig=1` with `CUSTOM2` off: retail uses the original `$80000` footprint;
- `MemConfig=1` with `CUSTOM2=1`: clean abort through the intended memory failure path;
- final decision on retaining/removing the `$95F00` diagnostic page.

Do not return to the old `$75A90/$75AE8`, `$7E000` or deferred-background schemes unless new runtime evidence contradicts the current architecture.

## Lap minimum

Project authoring policy is now settled:

```text
2..20 laps
```

One-lap races are not a project target.

Current editor v0.122 enforces 2–20 and normalises imported lap values below 2 to 2. WHDLoad test 47 also validates explicit Playlist lap overrides against the same 2–20 project range. No further one-lap gameplay investigation is required.

## Auto Foreground validation

The current Auto Foreground algorithm uses seed colours `0,4,5,6,7`, connected-area filtering, waypoint-backed selection, slight road expansion and bounded route gaps as likely bridge/underpass occlusion.

It still needs visual testing across retail circuits and representative custom circuits, particularly where scenery shares track greys, routes run closely in parallel, or bridges create multiple candidate gaps.

## Brush Manager / IHBR v2 regression pass

The v0.101 refactor separated `brush-manager.js` and `foreground-auto.js` from `brush-library.js`.

Browser regression should cover:

- catalogue discovery;
- local-folder fallback;
- IHBR v1/v2 round-trip;
- fixed HUD/Lap Tower placement;
- Magic Picker;
- free rotation;
- recolouring;
- write-to-folder behaviour.

Detailed specialist Foreground/Surface payload editing can remain deferred until real brush definitions require it; the schema already preserves those payloads.

## Procedural Special Functions

Current Special Functions entries are metadata/placeholders only.

Procedural implementations remain open for:

- Track Base
- Track Edging
- Track Limit Line
- Gravel Trap
- Grass Wear
- Mesh Fence
- Muddy Path
- Crowd Fill
- Woodland Fill
- Mud Area

Keep these procedural rather than forcing them into ordinary raster-brush semantics.

## Remaining WHDLoad size/runtime cleanup

The major zero-filled-workspace issue is no longer unresolved. Test 47 moved the large CUSTOM2-only buffers into `$96000..$97FFF`; the checked-in Slave is now 8,344 bytes and has no multi-kilobyte zero run. See [[WHDLoad Deferred Memory Optimisation Brief]].

Do not repeat that relocation pass. The no-inheritance work has instead identified a few direct runtime simplifications worth taking with the functional change:

- consume pits from the already-loaded `$95100` `race_setup.bin` rather than loading the same file twice;
- remove the waypoint validation/load performed only to infer a retail template;
- remove the throw-away retail preview load once a private custom `$46` descriptor is used;
- construct private custom resource entries directly instead of copying retail metadata;
- remove template maps/scratch/state made obsolete by an independent custom record.

Re-measure the Slave after that pass before deciding whether any further size-only optimisation is justified.

## Release boundary

The HTML5 editor remains a 0.x development product.

A true v1.0 should be a deliberate project decision after the core editor/package/runtime workflows have completed a consolidated regression pass.
