# Further Investigation

Updated: 24 September 2026

This is the **single wiki page for unresolved work**. Settled findings must be moved to the relevant subject/data page and removed from here. Do not create additional “research backlog”, “unknowns”, “future investigation” or equivalent wiki pages.

## Race graphics still unresolved

The major graphics locations and normal selectors are now settled on [[Race Presentation and Graphics Resources]]. Remaining questions are deliberately narrow:

- identify resource `$09`;
- identify resource `$0C`;
- classify the 80 non-normal-driving `$38` frames inside each 112-frame perspective block (`+0..39` and `+72..111` relative to each block);
- determine the exact consumer/state distinction between `$10` and `$11`, particularly why IDs `04,05,13,15,26,37` are not simple mirrors;

Do not re-investigate whether `$38` is the racing-car bank, whether `$10/$11` are faces, the established `$05/$08` frame-family ranges, the settled `pit+$14` Pit Side selector, or the confirmed female-driver `+$1B` lookup.



## Race-record semantic refinements

The full `$82` race record is now structurally mapped on [[Race, Car and Pit Runtime Structures]]; there are no wholly unmapped byte ranges remaining. Two naming/order questions remain deliberately narrow:

- determine the semantic purpose of each route descriptor's final `+$0A.w` (`race+$0A`, `+$16`, `+$22`); all checked retail race records currently store `$0000`, so do not invent a meaning merely from structure;
- prove the exact index-to-name ordering of the six `race+$50..+$5A` AI upgrade-choice weights. The six corresponding Gasoline Alley families are Turbos, Brakes, Tyres, Crew, MPG and Engine, and the weighting arithmetic is established, but the direct `weight 0..5 -> family name` association still needs one source-level tie.

Do not reopen the established route descriptor start/end/count layout, `race+$24/+26` HUD base, `race+$2A` event number, `race+$46` preview descriptor, `race+$4A/+4C/+4E` regional marker group, or `race+$6C.l` Route A/B Y-sign polarity selector unless contradictory evidence appears.

## Pit-entry activation and custom race setup

The positional pit-pickup region is now established and documented on [[Race, Car and Pit Runtime Structures]]:

```text
race+$2C.w  centre X
race+$2E.w  top Y
race+$30.w  horizontal half-width
vertical height = 30 screen pixels
race+$60.w  pit approach/guide Y used with selected pit service X
```

The current `$68` `race_setup.bin` and test-34 loader do not serialise/override these fields, so custom circuits currently inherit them from the chosen retail template. This is a proved format/runtime gap, not an unresolved hypothesis.

Remaining investigation is deliberately narrow:

- finish tracing the **additional speed/state gating** that converts presence in the proved pickup region into automatic pit commitment; the user's runtime observation is that low speed makes unwanted pickup reproducible;
- confirm whether `race+$60` has any consumer beyond the proved pit-approach path before assigning a more specific permanent name;
- when the package/runtime format is next revised, carry these proved fields explicitly rather than relying on the structural template.

Do not re-investigate `pit+$14`: it is the settled Pit Side selector used by the normal `$05` pit-crew presentation.
Do not re-investigate `race+$6A`: it is the settled **Grid X direction** field (`$0000 = +X`, `$8000/negative = -X`) used to mirror the local start-grid X offsets before origin addition.

## Lap-wrap threshold semantics

Human lap progression is now proved to use the current waypoint's low-seven-bit progress value, `car+$316.b` as the previous-progress latch, and `car+$318.w` as the lap/progress count. A possible forward lap begins when the new progress is below 4 and the previous progress is sufficiently late.

The late threshold is derived from `(car+$2F2)+$0A`, shifted right once. The remaining question is the best semantic name/ownership of that `+$0A` runtime-route value. Do not reopen the basic late -> `0..3` wrap mechanism unless contradictory runtime evidence appears.

## Runtime-test the experimental per-route sequence squash

`Clean route data` has an experimental **Per-route sequence squash** mode which compacts each route's sequence values independently. It is OFF by default.

Retail North California Route C deliberately omits several progress values used by Routes A/B. Static spatial comparison indicates that independently compacting C makes same-number cross-route points align substantially worse, so those gaps may be meaningful cross-route progress alignment.

Required acceptance test: export a circuit with the experimental mode enabled and confirm AI progress, route switching, recovery and lap behaviour in-game before treating route-local compaction as safe.

## WHDLoad 1.3 release validation

Current checked-in source is **1.3 test 34**. Consolidated release validation should cover:

- several consecutive custom races;
- two custom circuits sharing the same retail structural template;
- custom → custom, custom → retail and retail → custom transitions;
- all four main graphical resources changing between events;
- MiniMap, circuit name, regional map, race setup, pits and routes together;
- `MemConfig=1` with `CUSTOM2` off: retail should run with the original `$80000` footprint;
- `MemConfig=1` with `CUSTOM2=1`: clean abort through the intended memory failure path;
- final decision on retaining/removing the `$95F00` diagnostic page for release 1.3.

Do not reopen the old `$75A90/$75AE8`, `$7E000` or deferred-background schemes unless new runtime evidence contradicts test 34.

## Variable championship length

IHPL contains a count word and the editor parser/serializer is structurally count-driven, but the runtime still requires exactly 11 events.

If variable championship length is later wanted, native progression/end-of-championship logic and any championship-statistics divisor must be made count-driven rather than assuming 11.

## Championship average MPH divisor

The retail championship calculation was previously observed as a running total divided by 11.

It remains to be proved/updated only in the context of future variable championship length. It is not a blocker for the current 11-event runtime.

## Auto Foreground validation

The current Auto Foreground algorithm uses seed colours `0,4,5,6,7`, connected-area filtering, waypoint-backed selection, slight road expansion and bounded route gaps as likely bridge/underpass occlusion.

It still needs visual testing across the retail circuits and representative custom circuits, particularly where scenery shares track greys, routes run closely in parallel, or bridges create multiple candidate gaps.

## Brush Manager / IHBR v2 regression pass

The v0.101 refactor separated `brush-manager.js` and `foreground-auto.js` from `brush-library.js`. Browser regression should cover catalogue discovery, local-folder fallback, IHBR v1/v2 round-trip, fixed HUD/Lap Tower placement, Magic Picker, free rotation, recolouring and write-to-folder behaviour.

Detailed specialist Foreground/Surface payload editing can remain deferred until real brush definitions require it; the schema already preserves those payloads.

## Procedural Special Functions

The current Special Functions entries are metadata/placeholders only. Procedural implementations remain open for:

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

These should remain procedural rather than being forced into ordinary raster-brush semantics.

## Release boundary

The HTML5 editor remains a 0.x development product. A true v1.0 should be a deliberate project decision after the core editor/package/runtime workflows have completed a consolidated regression pass.
