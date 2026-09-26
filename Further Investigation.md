# Further Investigation

Updated: 25 September 2026

This is the single Wiki page for unresolved work. Settled findings must be moved to the relevant subject/data page and removed from here. Do not create additional “research backlog”, “unknowns”, “future investigation” or equivalent Wiki pages.

## Race graphics still unresolved

The major graphics locations and normal selectors are settled on [[Race Presentation and Graphics Resources]].

Remaining questions are narrow:

- identify resource `$09`;
- identify resource `$0C`;
- classify the 80 non-normal-driving `$38` frames inside each 112-frame perspective block (`+0..39` and `+72..111` relative to each block);
- determine the exact consumer/state distinction between `$10` and `$11`, particularly why IDs `04,05,13,15,26,37` are not simple mirrors.

Do not re-investigate whether `$38` is the racing-car bank, whether `$10/$11` are faces, the established `$05/$08` frame-family ranges, the settled `pit+$14` Pit Side selector, or the confirmed female-driver `+$1B` lookup.

## Deferred custom-track no-inheritance runtime pass

Project rule: a custom circuit should ultimately supply its own semantically meaningful data rather than depend on values inherited from the retail structural host.

Editor v0.113+ authors the three proved route lap-guard values explicitly in `route_settings.bin` (`IHRS` v1). Editor v0.114 also exports the four proved race-level Pitlane controls explicitly in the appended `$68..+$6F` words of the current `$70` `race_setup.bin`.

The current WHDLoad test-43 runtime does not yet consume either addition. The next dedicated runtime task should therefore apply both together:

- copy the three authored lap guards from `route_settings.bin` into the active A/B/C route descriptors;
- consume the current `$70` `race_setup.bin` and copy the authored pit-pickup centre X, pickup top Y, pickup half-width and Pit approach Y into the active race record;
- do not add a legacy `$68` runtime branch merely for development packages: old ZIPs can be opened by the editor and re-exported in the current format first;
- continue the broader rule that a custom track should not depend on semantically meaningful values inherited from its retail structural host.

This is implementation work, not further semantic investigation: the lap-guard and Pitlane field meanings are settled on [[Race, Car and Pit Runtime Structures]].

## Runtime-test the experimental per-route sequence squash

`Clean route data` has an experimental Per-route sequence squash mode which compacts each route's sequence values independently. It is OFF by default.

Retail North California Route C deliberately omits progress values used by Routes A/B. Static comparison indicates that independently compacting C makes same-number cross-route points align substantially worse, so the gaps may preserve cross-route progress alignment.

Required acceptance test: export a circuit with the experimental mode enabled and confirm AI progress, route switching, recovery and lap behaviour in-game before treating route-local compaction as safe.

## WHDLoad 1.3 release validation

### Settled milestone: test 43

`1.3 test 43` is the current runtime-accepted championship baseline.

User testing successfully covered combinations of:

- retail circuits;
- custom circuits;
- mixed retail/custom championships;
- changed lap totals;
- short championships;
- long championships.

Test 43 also resolves the retail race-start reset where the native `$6364` helper forced the live race pointer back to `$5902`/Illinois after playlist selection.

Variable championship length and the championship average-MPH divisor are therefore no longer open investigations.

Do not reopen the test-35..43 retail-selection path unless new runtime evidence contradicts this acceptance result.

### Remaining release regression

Before declaring WHDLoad 1.3 complete, still perform a consolidated regression after the remaining custom-runtime/shop-weight/package work:

- several consecutive custom races;
- two custom circuits sharing one structural template;
- custom → custom, custom → retail and retail → custom transitions;
- all four main graphical resources changing between events;
- MiniMap, circuit name, regional map, race setup, pits and routes together;
- new Pitlane fields/package compatibility;
- new AI shop-weight playlist behaviour;
- `MemConfig=1` with `CUSTOM2` off: retail uses the original `$80000` footprint;
- `MemConfig=1` with `CUSTOM2=1`: clean abort through the intended memory failure path;
- final decision on retaining/removing the `$95F00` diagnostic page.

Do not return to the old `$75A90/$75AE8`, `$7E000` or deferred-background schemes unless new runtime evidence contradicts the current architecture.

## Playlist AI shop bonuses / weights

The reverse-engineering of the six race-local CPU/AI shop weights is now settled. The canonical behaviour, retail values, deterministic score, eligibility rules, tie order and recommended authoring range are documented in [[Race, Car and Pit Runtime Structures#AI upgrade-choice weighting table]].

The source-proven ordering is:

```text
+$50 Turbos   +$52 Brakes   +$54 Tyres
+$56 Crew     +$58 MPG      +$5A Engine
```

Remaining work is implementation of the planned **per-event** playlist/editor/runtime controls. Current IHPL v1/v2 events store only circuit index and lap count, so this must be an explicit versioned extension rather than a silent enlargement of v2.

Implementation requirements:

1. expose six per-event weights, with a clear inherit/default option;
2. use the project authoring range `0..255` while retaining exact integer values;
3. preserve existing IHPL v1/v2 import compatibility;
4. introduce the expanded runtime representation explicitly/versionedly;
5. apply the selected six words to the live upcoming-race record after the circuit/template has been prepared and before Gasoline Alley/CPU Choices consumes them;
6. runtime-test mixed retail/custom championships, including zero-weight suppression and a deliberately forced single-family profile.

Use the research term **CPU/AI upgrade-choice weights/priorities** in technical documentation. “AI shop bonuses” is acceptable user-facing shorthand, but these values are not shop prices, upgrade quantities or random percentages.

## Lap minimum

Project authoring policy is now settled:

```text
2..20 laps
```

One-lap races are not a project target.

Editor v0.112 enforces 2–20 and normalises imported lap values below 2 to 2.

Test 43 still contains some legacy Slave validation capable of accepting 1. Do not investigate one-lap gameplay. If playlist validation is touched while implementing the AI shop extension, it may be hardened to the 2-lap project minimum as a small defensive change.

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

## Deferred WHDLoad Slave memory/file-size cleanup

The current Slave contains several `ds.*` working buffers which appear as zero-filled storage in the compiled Slave.

A future optimisation should relocate suitable CUSTOM2-only scratch/workspace into the already allocated high Chip RAM.

This is deliberately **not** the next task.

The Pitlane/package and playlist shop-weight work may change:

- runtime sidecar sizes;
- scratch-buffer requirements;
- event metadata;
- high-memory allocation needs.

Use the separate `IndyHeat_WHDLoad_Deferred_Memory_Optimisation_Brief.md` only after the editor and remaining investigations are substantially complete. Re-measure all final sizes before assigning any new workspace addresses.

## Release boundary

The HTML5 editor remains a 0.x development product.

A true v1.0 should be a deliberate project decision after the core editor/package/runtime workflows have completed a consolidated regression pass.
