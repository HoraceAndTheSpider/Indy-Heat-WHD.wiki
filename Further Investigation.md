# Further Investigation

Updated: 6 October 2026

This is the single Wiki page for unresolved work. Settled findings must be moved to the relevant subject/data page and removed from here. Do not create additional “research backlog”, “unknowns”, “future investigation” or equivalent pages.

## Current completion priorities

The project is now close to the point where the remaining work is narrow rather than exploratory. The main outstanding areas are:

1. final classification of the remaining secondary race-graphics questions;
2. procedural **Special Functions** and the intended authoring workflow;
3. final WHDLoad/package/size cleanup and any worthwhile remaining data relocation;
4. final release regression/low-memory checks.

## Race graphics still unresolved

The major graphics locations, formats, palettes and normal selectors are settled on [[Race Presentation and Graphics Resources]].

Resources `$09` and `$0C` are now settled and documented on [[Race Presentation and Graphics Resources]]:

```text
$09  Grass / gravel tyre spray; 8 directions x 7 frames; slowdown-surface tyre contact effect
$0C  Out-of-fuel smoke / companion effect bank to $0B
```

Do not return either bank to an unidentified state unless new runtime evidence directly contradicts these mappings.

### Other graphics classifications still open

The remaining items divide naturally into **visual-confirmation work** and **code-trace-only work**.

Most useful for project-owner visual confirmation:

- classify the two alternate `$38` 40-frame groups (`+0..39` and `+72..111`) by their exact car-state consumers. The normal selector at `$AB24` is now code-proven to use only relative `40..71`, so these ranges belong to alternate car-representation/animation paths rather than ordinary heading selection;

Primarily code-trace questions rather than visual-identification blockers:

- tie the established `$07` damaged-car smoke bank to its exact consumer/state;
- name the internal grouping of the established `$0B` out-of-fuel bank if it provides practical value;
- explain the nearby transient live-driver path which copies `+$17` into the confirmed female-presentation byte `+$1B` and then clears `+$17`.

$10/$11` are corresponding opposite-facing portraits; hand-redrawn flip variants are settled and are not a separate state. Do not re-investigate whether `$38` is the racing-car bank, whether `$10/$11` are faces, `$09` is grass/gravel tyre spray, `$0C` is the out-of-fuel companion effect bank, the established `$05/$08` frame families, Pit Side, or the confirmed female-driver lookup.

## Audio/resource identification

The main audio locations are no longer completely unknown:

- resource `$01` decompresses to 182,004 bytes, begins with `BIGRUN` and contains tracker-style instrument/sample names; it is the strong lead for the main music data;
- resource `$51` decompresses to 26,308 bytes, begins with `BIGRUNHISCORE` and contains another tracker-style instrument/sample set; it is the strong lead for the high-score music;
- resources `$24..$37` are referenced by an original runtime audio table adjacent to `$D0D0`, with per-entry playback values. `$30` appears twice with different playback values. Many of these resources use a `KLUD` + output-length wrapper rather than File Imploder, while others in the same table are Imploder resources.

The worthwhile remaining audio work is therefore identification rather than location: extract/listen to `$24..$37` as individual sound effects, and only reverse the exact music-player format for `$01/$51` if editor/runtime work would benefit from it.

## Runtime-test the experimental per-route sequence squash

`Clean route data` retains an experimental **Per-route sequence squash** mode. It is OFF by default.

Retail North California Route C deliberately omits progress values used by Routes A/B. Static comparison indicates that independently compacting Route C makes same-number cross-route points align substantially worse, so the gaps may preserve cross-route progress alignment.

Required acceptance test: export a circuit with the experimental mode enabled and confirm AI progress, route switching, recovery and lap behaviour in-game before treating route-local compaction as safe.

The newer **Refactor route IDs** tool is separate: it reorders physical waypoint records to reduce link deltas while retaining sequence values and logical targets. It does not resolve the per-route squash question.

## Auto Collision validation

The current Surface **Auto Collision** algorithm uses Backdrop seed colours `0,4,5,6,7`, connected-area filtering, waypoint-backed road selection, slight road expansion and bounded route gaps as likely bridge/underpass driveable areas.

It still merits visual testing across retail circuits and representative custom circuits, especially where scenery shares track greys, routes run close in parallel or bridges create several candidate gaps.

The action intentionally regenerates Normal/Edge and clears Slowdown A/B; it is an authoring aid rather than original game logic.

## Brush Manager / IHBR v2 regression pass

A consolidated browser regression is still useful for:

- catalogue discovery;
- local-folder fallback;
- IHBR v1/v2 round-trip;
- fixed HUD/Lap Tower placement;
- Magic Picker;
- free rotation;
- recolouring;
- write-to-folder behaviour;
- retained Foreground/Surface metadata payloads.

Specialist editor UI for arbitrary Foreground/Surface brush payload detail can remain deferred until a real brush definition requires it.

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

These should remain procedural tools rather than being forced into ordinary raster-brush semantics.

The next implementation work should establish a repeatable authoring workflow first — inputs, preview/commit behaviour, palette/stencil interaction and which generated layers are affected — then apply that pattern to the individual functions.

## Remaining WHDLoad/package/size cleanup

The major relocation and no-inheritance work is already complete:

- test 47 moved the large CUSTOM2-only workspace into `$96000..$97FFF`;
- test 48 removed the duplicate `race_setup.bin` pit load;
- test 49 removed the throw-away retail preview path and copied retail resource metadata;
- test 50 removed template inference/maps/scratch and the preliminary waypoint pass.

Do not repeat those tasks.

The final cleanup should start from the current accepted source and perform a fresh audit:

1. compile and measure the current Slave size/zero runs;
2. inventory the remaining `ds.b/ds.w/ds.l` storage and classify lifetime/mode;
3. review whether the small metadata sidecars should be consolidated to reduce filename strings, path building, size checks and repeated loads;
4. repack/move only remaining CUSTOM2-only data where there is a worthwhile measured benefit, reusing the documented high-memory workspace rather than inventing a second arena;
5. decide whether the `$95F00` diagnostic page remains in the release;
6. re-measure before deciding whether any further size-only work is justified.

The detailed audit rules remain on [[WHDLoad Deferred Memory Optimisation Brief]].

## WHDLoad 1.3 final regression

Current accepted development milestone remains **1.3 test 50** on the test-43 broad runtime baseline. Custom/retail transitions, repeated championships, CPU look-forward, MiniMap, pits/laps and both `$6C` Route-A/B assignment polarities have been runtime-tested.

Before declaring 1.3 complete, retain these checks/decisions:

- `MemConfig=1`, `CUSTOM2` off: retail still runs in the original `$80000` footprint;
- `MemConfig=1`, `CUSTOM2=1`: clean abort through the intended memory-failure path;
- re-test the final package format if package consolidation changes it;
- final decision on `$95F00` diagnostics;
- complete mixed retail/custom championship regression after the final cleanup.

Do not return to the old `$75A90/$75AE8`, `$7E000` or deferred-background schemes unless new runtime evidence contradicts the current architecture.

## Release boundary

Current HTML5 editor line: **v0.172**.

The editor remains a 0.x development product. A true v1.0 should be a deliberate project decision after Special Functions, package/runtime cleanup and a consolidated editor/runtime regression pass.
