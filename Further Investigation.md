# Further Investigation

Updated: 24 September 2026

This is the single Wiki page for unresolved work. Settled findings must be moved to the relevant subject/data page and removed from here. Do not create additional “research backlog”, “unknowns”, “future investigation” or equivalent Wiki pages.

## Race graphics still unresolved

The major graphics locations and normal selectors are settled on [[Race Presentation and Graphics Resources]].

Remaining questions are narrow:

- identify resource `$09`;
- identify resource `$0C`;
- classify the 80 non-normal-driving `$38` frames inside each 112-frame perspective block (`+0..39` and `+72..111` relative to each block);
- determine the exact consumer/state distinction between `$10` and `$11`, particularly why IDs `04,05,13,15,26,37` are not simple mirrors.

Do not re-investigate whether `$38` is the racing-car bank, whether `$10/$11` are faces, the established `$05/$08` frame-family ranges, the settled `pit+$14` Pit Side selector, or the confirmed female-driver `+$1B` lookup.

## Race-record semantic refinements

The full native `$82` race record is structurally mapped on [[Race, Car and Pit Runtime Structures]]. There are no wholly unmapped byte ranges remaining.

The remaining race-record work is deliberately narrow.

### Route descriptor final words

Determine the semantic purpose of the final word in each `$0C` route descriptor:

```text
race+$0A.w  Route A descriptor final word
race+$16.w  Route B descriptor final word
race+$22.w  Route C descriptor final word
```

All checked retail race records currently store `$0000`.

Do not invent a meaning merely from structure. This may also connect to the remaining lap-wrap threshold naming question because the lap logic reads a `+$0A` value from the current runtime route object.

### AI upgrade-choice weight ordering

The six words at:

```text
race+$50
race+$52
race+$54
race+$56
race+$58
race+$5A
```

are proved AI upgrade-choice weights.

The executable names six Gasoline Alley upgrade families:

```text
Turbos
Brakes
Tyres
Crew
MPG
Engine
```

The weighting arithmetic and six corresponding upgrade-state records are established, but the direct:

```text
weight index 0..5 -> named upgrade family
```

association still needs one source-level proof.

This is a priority because the planned Playlist Editor extension will allow per-event AI shop weighting/bonuses. Do not implement named playlist controls until this mapping is settled.

Do not reopen the established route descriptor start/end/count layout, `race+$24/+26` HUD base, `race+$2A` event number, `race+$46` preview descriptor pointer, `race+$4A/+4C/+4E` regional marker group, `race+$6A` Grid X direction or `race+$6C.l` Route A/B Y-sign polarity selector unless contradictory evidence appears.

## Pit-entry activation and Pitlane authoring

The positional pit-pickup region is established:

```text
race+$2C.w  centre X
race+$2E.w  top Y
race+$30.w  horizontal half-width
vertical height = 30 screen pixels
race+$60.w  pit approach/guide Y used with selected pit service X
```

The existing `$68` `race_setup.bin` does not serialise/override these words, so a custom circuit still inherits them from its structural retail template.

That is a proved format/runtime gap, not a hypothesis.

### Remaining investigation

Finish only the missing pieces required to author the pitlane safely:

- trace the additional speed/state gating that converts presence inside the established pickup region into automatic pit commitment;
- confirm whether `race+$60` has any consumer beyond the proved pit-approach path before assigning a narrower permanent name;
- confirm any additional race-level field needed by the pit-entry/approach behaviour before freezing a new package structure.

The user's runtime observation remains important evidence: low speed made the inherited pickup region on the normal road reproducibly trigger the pit behaviour.

Do not re-investigate `pit+$14`: it is the settled Pit Side selector used by the normal `$05` pit-crew presentation.

Do not re-investigate `race+$6A`: it is the settled Grid X direction (`$0000 = +X`, `$8000/negative = -X`).

### Planned Pitlane editor

Once the above field set is settled:

- add a dedicated Pitlane authoring UI;
- show the race-level pickup rectangle visually;
- expose/visualise the approach target;
- continue to expose the four per-car pit service/PIT-board/crew/Pit Side records;
- make custom packages carry the proved race-level pit controls explicitly;
- retain import compatibility with existing `$68` race setup files.

Do not decide the final binary extension merely to begin the UI. It may be an expanded/versioned setup or a dedicated sidecar; choose after the final field set is known.

## Lap-wrap threshold semantics

Human lap progression is proved to use:

- current waypoint low-seven-bit progress;
- `car+$316.b` as previous-progress latch;
- `car+$318.w` as lap/progress count.

A possible forward lap begins when the new progress is below 4 and the previous progress is sufficiently late.

The late threshold is derived from `(car+$2F2)+$0A`, shifted right once.

The remaining question is the best semantic name/ownership of that `+$0A` runtime-route value. Do not reopen the basic late -> `0..3` wrap mechanism unless contradictory runtime evidence appears.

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

Before declaring WHDLoad 1.3 complete, still perform a consolidated regression after the remaining Pitlane/shop-weight/package work:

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

This is a planned feature, blocked only by the exact six-weight semantic ordering.

Current IHPL v1/v2 events store only:

```text
circuit / Track ID
lap override
```

After the six `race+$50..+$5A` weight indices are mapped to named upgrade families:

1. define the desired per-event authoring semantics (explicit values and/or inherit);
2. extend the Playlist Editor;
3. preserve existing IHPL v1/v2 import compatibility;
4. introduce any expanded runtime representation explicitly/versionedly rather than silently enlarging v2;
5. apply the selected six words to the live race record after the circuit/template has been prepared and before Gasoline Alley/race AI shop selection consumes them;
6. runtime-test mixed retail/custom championships.

Use the research term **AI upgrade-choice weights/priorities** in technical documentation. “AI shop bonuses” is acceptable user-facing shorthand but these values are not shop prices.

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
