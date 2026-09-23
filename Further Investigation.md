# Further Investigation

Updated: 23 September 2026

This is the **single wiki page for unresolved work**. Settled findings must be moved to the relevant subject/data page and removed from here. Do not create additional “research backlog”, “unknowns”, “future investigation” or equivalent wiki pages.

## Race graphics still unresolved

The major graphics locations and normal selectors are now settled on [[Race Presentation and Graphics Resources]]. Remaining questions are deliberately narrow:

- identify resource `$09`;
- identify resource `$0C`;
- classify the 80 non-normal-driving `$38` frames inside each 112-frame perspective block (`+0..39` and `+72..111` relative to each block);
- determine the exact consumer/state distinction between `$10` and `$11`, particularly why IDs `04,05,13,15,26,37` are not simple mirrors;
- confirm the semantic name of the driver/car `+$1B` 0/1 selector. Its **effect** is already proved: it chooses male/female `$08` PIT-board attendant sequences. The current portrait evidence strongly suggests a driver sex/gender flag;
- if needed for UI wording, identify which physical side corresponds to normal `$05` pit-crew presentation 0 versus presentation 1.

Do not re-investigate whether `$38` is the racing-car bank, whether `$10/$11` are faces, or the established `$05/$08` frame-family ranges.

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

## Broader `race+$6A` meaning

The code-proven grid effect is settled: a negative value mirrors local grid-car X before origin addition.

Only the broader semantic meaning of the field remains unresolved. Do not investigate this unless a feature genuinely requires more than the proved mirror/orientation behaviour.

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
