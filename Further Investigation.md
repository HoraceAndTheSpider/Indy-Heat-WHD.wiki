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

## Custom-track full independence — completed

The custom-runtime independence milestone is complete through WHDLoad `1.3 test 50`.

Current settled architecture:

- Editor v0.124 exports `$74` `race_setup.bin` with explicit `race+$6C.l` at `+$70`;
- test 48 builds a clean disposable custom `$82` record instead of copying a retail record;
- test 48 reuses the already-loaded race setup for pits;
- test 49 constructs five private graphical resource entries directly from the known package sizes;
- test 49 constructs a private `race+$46` MiniMap descriptor and removes the old retail-preview load/copy path;
- test 50 removes `template.bin`, route-count retail-template inference and the structural-template map/scratch path;
- the waypoint load previously used only for template inference is gone;
- custom circuits are identified by their own `circuit_10..99` ID and package data.

The user has runtime-tested custom/retail transitions, repeated championships, CPU-choice look-forward, MiniMap, pits/laps and both `$6C` Route A/B starting-assignment polarities. The previous rule remains the architectural description rather than an open task:

> `circuit_15` is Circuit 15; it does not retain a retail parent/template at runtime.

The editor may still use an internal retail `hostIndex` as a browser workspace mechanism. That is not runtime identity and is not exported as `template.bin`.

### Custom package consolidation

Do **not** add a large mandatory-file-validation pass to the present many-sidecar format yet.

The next package/runtime design task is to review whether the several small metadata files can be consolidated, reducing:

- filename strings embedded in the Slave;
- repeated path construction;
- repeated `GetFileSize` / load calls;
- format-specific validation branches.

Likely consolidation candidates include `race_setup.bin`, `route_settings.bin`, `presentation.bin`, `name.bin` and `cpu_choices.bin`. Large directly loadable graphic payloads may remain separate if that remains the leaner runtime arrangement.

Once the reduced package format is defined, strict validation should be applied to that format rather than expanding validation code for a package layout that may immediately be superseded.

## Runtime-test the experimental per-route sequence squash

`Clean route data` has an experimental Per-route sequence squash mode which compacts each route's sequence values independently. It is OFF by default.

Retail North California Route C deliberately omits progress values used by Routes A/B. Static comparison indicates that independently compacting C makes same-number cross-route points align substantially worse, so the gaps may preserve cross-route progress alignment.

Required acceptance test: export a circuit with the experimental mode enabled and confirm AI progress, route switching, recovery and lap behaviour in-game before treating route-local compaction as safe.

## WHDLoad 1.3 release validation

### Current milestone: test 50 on the test-43 accepted base

Test 43 remains the broad runtime-accepted championship baseline: retail/custom/mixed circuits, changed laps and short/long championships were exercised there. Test 46 fixed repeated-championship restart state; test 47 added circuit/Playlist CPU Choices and moved the largest CUSTOM2 workspace out of the Slave image. Tests 48–50 complete the clean custom-record/resource/MiniMap/template-removal work and have passed the user's runtime testing.

Do not reopen the test-35..50 retail-selection or no-inheritance paths unless new runtime evidence contradicts them.

### Remaining release regression

The previously listed custom-runtime regression is substantially complete: custom/retail transitions, repeated championships, MiniMap, pits/laps, CPU look-forward and both `$6C` polarities have been runtime-tested.

Before declaring WHDLoad 1.3 complete, retain these final checks/decisions:

- `MemConfig=1` with `CUSTOM2` off: retail uses the original `$80000` footprint;
- `MemConfig=1` with `CUSTOM2=1`: clean abort through the intended memory failure path;
- re-test the final package format after any consolidation work;
- final decision on retaining/removing the `$95F00` diagnostic page.

Do not return to the old `$75A90/$75AE8`, `$7E000` or deferred-background schemes unless new runtime evidence contradicts the current architecture.

## Lap minimum

Project authoring policy is now settled:

```text
2..20 laps
```

One-lap races are not a project target.

Current editor v0.124 enforces 2–20 and normalises imported lap values below 2 to 2. WHDLoad test 50 also validates explicit Playlist lap overrides against the same 2–20 project range. No further one-lap gameplay investigation is required.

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

The earlier direct cleanup passes are complete:

- test 47 moved the large CUSTOM2-only work buffers into `$96000..$97FFF`;
- test 48 removed the second `race_setup.bin` load used only for pits;
- test 49 removed the throw-away retail preview path and copied retail resource metadata;
- test 50 removed template inference/maps/scratch and the associated preliminary waypoint pass.

Do not repeat those tasks.

The next meaningful size/runtime review is the custom package format itself. Consolidating the small metadata sidecars may reduce filename strings and repeated path/load/validation code. Re-measure the compiled Slave after that package work before deciding whether further size-only optimisation is justified.

## Release boundary

The HTML5 editor remains a 0.x development product.

A true v1.0 should be a deliberate project decision after the core editor/package/runtime workflows have completed a consolidated regression pass.
