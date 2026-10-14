# Stage 3B — Pass 58 Acceptance and Pass 59 Handover

**Date:** 13 October 2026  
**State:** Documentation reconciliation / new-thread handover. **No Pass 59 code is produced or accepted here.**  
**Machine:** Original Motorola 68000 on Amiga; test host AmigaDOS HUNK, readable BarFly `.s`; owner runs Amiga tests.  
**Authority:** `AGENTS.md`, latest pushed Wiki, last successful owner's Amiga report, then existing Pass 58 complete source ZIP. Keep GitHub/Dropbox read-only; owner commits and uploads.

## Immediate start in the new thread

1. Read updated `AGENTS.md`, this page, current `Stage 3B Pass 58 - Original MPG Fuel and Empty-Fuel Random Return.md`, `Standalone 68000 Race Engine Interface Contract.md` and relevant canonical subject pages. New research is consolidated under `Stage 3B - CPU Route Steering and Difficulty.md`, `Stage 3B - Fuel Damage and Native Pit Service.md` and `Stage 3B - Original Race Effects and Event Tasks.md` **until fully absorbed into existing subject pages**. Do not re-extract these settled routines.
2. Use **`Stage_3b_Pass58_OriginalMPGFuelAndRandomReturn_Candidate.zip`** as the actual implementation baseline. Unpack the complete current `tests/Stage_3b_Pass58.s`, native HUNK, `resource_39.bin`, fixtures and builder. Do **not** begin from an older Github checkout or P50/P57 file.
3. Read the exact source/builder for every proposed change; respect accepted instructions and original byte-parity checks. Keep original game routines in readable assembly, not giant anonymous DC.W copies where source is understood. Preserve AmigaOS safety and the current rendering/input/physics adapter boundaries.
4. Implement **one narrow genuine original behaviour at a time**. Extract the original instruction body, bind original inputs/state, and provide one complete Pass 59 ZIP for owner Amiga testing. Do not invent AI, acceleration, fuel consumption, pit-release or sprite rules.
5. Delivery ZIP: complete `.s`, compiled native Amiga executable, `resource_39.bin`, required fixtures/builder and exactly one **complete** new Wiki page in `wiki/` recording what was changed and remaining coverage. If an existing Wiki subject page is changed, provide its complete replacement under the **original name**, never `-append`, `-merge`, or `wiki-merge`.
6. Owner's `Echo $RC`, actual handling, fuel/pit observations and all console status lines determine acceptance. Do not infer unobserved effects from source parity or the pass banner.

## Latest accepted target result — Pass 58

Owner confirmed **`RC=0`** and that variable speed feels **closer to retail**. This is the accepted source/HUNK baseline. Exact output:

```text
Stage 3B P58 PASS: native target progression
Stage 3B P58 PIT: not tested (optional)
Stage 3B P58 INPUT: throttle and motion OK
Stage 3B P58 EDGE: boundary not yet tested
Stage 3B P58 SURF: packed non-road cells seen
Stage 3B P58 SURF4: four-car samples completed
Stage 3B P58 CONTACT: rough retail path reached
Stage 3B P58 SPEED: native rough speed loss
Stage 3B P58 WALL: retail recovery impulse
Stage 3B P58 REBOUND: original impact speed/heading
Stage 3B P58 IMPULSE: no vertical kick sampled
Stage 3B P58 COLL: native impact detected
Stage 3B P58 DMG: native damage reserve reduced
Stage 3B P58 CAP: depletion threshold not observed
Stage 3B P58 RESET: no restored cap detected
Stage 3B P58 RUN: native player running counters advanced
Stage 3B P58 COND: native condition field changed
Stage 3B P58 FUEL: retail MPG low threshold reached
Stage 3B P58 EMPTY: original fuel exhaustion reached
Stage 3B P58 RNG: fuel random path not exercised
Stage 3B P58 AIR: original elevation rendered
Stage 3B P58 REC: original field sampled
Stage 3B P58 LAP: retail A492 lap word changed
Stage 3B P58 AB: initial A/B retained
RC=0
```

**Coverage distinctions:** `RNG` not exercised despite fuel reaching zero; `CAP/RESET` are specifically collision-damage speed-cap observations, not proof fuel cap is absent; vertical impulse not sampled in this P58 run (passed previously in P51/P56); optional pit and edge tests not run. Record each as unobserved, not failed or demonstrated. The owner's speed impression is a qualitative observation, not a measured original-game parity value.

## Stage 3B original-code milestone history

- Pass 26–36: four-car original CPU route target progression, original waypoint steering and first pit/Route C testing. Historic bugs included erratic heading, failure to exit pits and subsequent A/B rejoin shortcuts. Preserve the accepted fixes, but do not treat their host pit-release as retail.
- Pass 37–41: original control paths, external red-car manual controls, rotation/throttle; P42–P49 route/Surface/recovery instrumentation and meaningful retail contact path.
- **Pass 50:** four-car packed Surface, original rough-contact speed reduction, wall response; owner `RC=0`.
- **Pass 51:** original `$ABB0–$AC32` heading/speed rebound and `$ACA8` vertical kick; `RC=0`.
- **Pass 52:** original **two** collision/contact calls (not four-wheel duplicate add-ons); `RC=0`.
- **Pass 53:** native `$AD0E/$AD6A` linked-object opponent collision; `RC=0`.
- **Pass 54:** original `$AB56` elevation projection and `$AB22` racing-car frame selection; owner PASS.
- **Pass 55:** original `$A1FC` damage reserve initialisation `+$2D2=$0200`; owner PASS.
- **Pass 56:** original damage-depletion `$0080` ceiling and restoration observed; owner `RC=0`.
- **Pass 57:** original `$A82A` running counters, `$A7D2` condition/fuel reserve; owner observed fuel-like gradual crawl; P57 original event and RNG callbacks deferred.
- **Pass 58:** restores original empty-fuel RNG instruction body, original MPG-linked fuel state kept; **owner RC=0**, actual RNG branch not sampled in diagnostics. Retains many explicitly bounded host adapters.

## Confirmed source mechanics relevant to next extraction

### Original AI and route switching

- Original player/car ownership: four `$124` player records and four `$31A` task contexts. `A5` is current car/task, `A6` is original shared workspace. `car+$2E6` is selected player pointer, `+$2EA` selected `$16` pit record, `+$2F2` active route descriptor, `+$2EE/+$2F6` preferred A/B route pointers, `+$2FC` nearest waypoint and `+$300` next steering target (verify exact uses in chosen subroutine).
- `$A1E0`: original sets CPU mode `car+$2DE` bit 0 if the selected `player+$5F` is zero. Pass58 live host clears/overrides CPU mode for manual adapter use; owner-accepted movement is not proof of original relative CPU handling. Restore this distinction with actual original player inputs.
- `$A854`: tyre/handling `car+$248` is both heading-error tolerance and turn step; original internally generated CPU mode increases it 50%. `$A412` uses the threshold in acceleration/turn control. Do not graft a new difficulty multiplier onto yellow.
- `$A43E..$A491`: opponent target conflict checks; original `$AEBA..$AEC9` swaps preferred A/B pointers. **Pass58 presently calls `Host_AEBA_OpponentBoundary` which only increments `visualOpponentBoundaryHits`**; no real swap. Original `car+$2D8=$00C8` initial gate must be restored/checked before evaluating live switch cadence.
- `$A4E8`: original per-car AI Turbo cooldown; established table 400, 380, 340, 360 across retail red/white/yellow/blue slot identities. Yellow shortest, but not a proven universal top-speed/skill multiplier.
- The original player/car route selector uses race `+$6C` initial A/B polarity and player grid offsets. Retail Illinois yellow starts on B while Pass58 demonstration put it on A; avoid treating route-derived Turbo-marker exposure as intrinsic car difficulty.
- `$A4FE`: original staggered reacquisition gates `(A6+$18EC & 3) == car+$278` before full nearest-target update. `$B0C0` searches *ordinary* route records spatially, not links/boundary records, with Manhattan window and squared-distance ranking. After selecting nearest, its stored signed `+$4.w` link yields the steering target. If no in-radius candidate, original may leave descriptor pointer as fallback: test and preserve original handling, do not make up a null-return contract.
- Stage 3B still needs complete original Turbo request/activation chain. `$A99E` consumes stock and sets speed ceiling `$0190`/timer `$002D`; Pass58 host's `#$008A` control mask loses Turbo bit 0, so yellow's actual Turbo pace advantage is not proven in standalone.

### Original fuel, warning, damage and pits

- Original `$A7D2..$A829` fuel reserve is `car+$2E4` seeded `$7FFF`, sourced from **`player+$CC` MPG descriptor**. Positive **commanded** `car+$244` contributes to drain. `MOVE.L $244(A5),D0; SWAP D0; MULU.W` means the low multiply operand is `+$244`, *not current forward speed `+$246`*. Preserve original word semantics.
- Collision damage is a **separate** `car+$2D2` reserve initially `$0200`; depleted reserve can limit speed to `$0080`. Do not alias damage and fuel. `$A806 → $ACE4` low-fuel/condition warning event remains deferred in Pass58.
- Original `$A9D2..$AA1B` automatic pit commitment checks timer `$2FA`, pickup state, selected service X within 3 integer world units and generally speed `car+$246 < $0100` for human; **CPU mode (`car+$2DE` bit 0) bypasses that speed test**. The original commitment does **not** independently require a `P` request/Route C; approach steering and physical commitment differ. The approach-X half-width boundary is inclusive (`<=`) in the original `$A3C8` comparison; older canonical strict `<` wording must be corrected when its complete page is next replaced.
- `$A53E`: native committed car movement/snap to service position. `$A640` service loop and `$A6A8` incremental repair/refuel, damage +4 towards `$0200`, fuel +`$0100 + Crew*16` towards `$7FFF`. `$A6D6` clears committed state and seeds `$2FA=$00C8`, **does not itself switch directly back to A/B**. The Pass58 `HostAdvanceCommittedPitBox` and second-`P` host release are *temporary* and unaccepted as retail exit.
- Illinois Route C has a terminal ordinary self-link near fourth pit box; do not auto-delete all self-links via editor cleanup. Nearest-point inspection and route rejoin must preserve actual original topology.

### Original event/graphics state

- `$ACA8` impact event callback can launch `$B4A0` using graphics `$06` debris; both wall and opponent collisions can lead there, not wall exclusively.
- Original Turbo effects: `$A99E → $B520` resource `$07` smoke, so `$07` is not demonstrably only damaged-car smoke.
- Original fire event uses `$B3EA → $0A`; out-of-fuel uses `$0B/$0C`. `$09` rough tyre spray, `$05` crew and `$08` board families already identified. Original event task admission at `$C780/$C790` (separate `$244` byte task contexts) is an extraction dependency. Avoid fabricated host sprite timers and preserve original lifecycle/selector.

## Recommended small-pass sequence — implementation contracts, not new unvalidated gameplay

**Pass 59 recommended: restore retail CPU control-source classification and post-steering dispatch, including original `$A1E0` CPU bit and correct human bypass.** Verify original per-car `player+$5F` and mailboxes. Do not change unrelated collision/fuel/timing paths. On Amiga, log original CPU-mode bit for all cars and actual change to `$248` when tyre handling is run; preserve manual red-car controls. All four must continue racing, original fuel progression still seen, `RC=0` expected for accepted candidate. Do not force an artificial yellow skill value.

**Following pass:** restore exact `$AEBA` A/B preference swap in its existing natural conflict branch; seed/check `$2D8=$00C8`. Distinguish actual `$2EE/+$2F6` pointer swap, `$2F2` selected route descriptor and `$300` target reacquisition. No synthetic switch when none occurs. Expose read-only counters per event and per car.

**After:** restore original AI Turbo bit and `$A99E` request/activation/timer/cost (including sound/effect service boundary), then original automatic pit warning, commitment and `$A640/$A6D6` native service/release. Each stage independently validated on Amiga, human vs CPU pit-entry speeds and flags separately measured.

**Later:** retain original event-task lifecycle and render `$06/$07/$09/$0A/$0B/$0C` through supplied graphics; address additional `$38` car frame families only after source selector proof. Full engine/AmigaOS API and eventual AGA integration remain separate long-term work.

These are planning recommendations, **not a directive to implement every item in Pass 59**. When the next thread starts, implement only a bounded accepted next behaviour.

## Required provenance and delivery hygiene

- Do not repeat Disk.1 decompression/table extraction research; use the current Wiki and the accepted complete candidate package.
- Original source addresses should be checked against byte fixtures and code, because several older research labels were off by two bytes (`$6E36/$6E38`, `$ACE4/$ACE6` discussions). The original instruction bytes and branch target win.
- The code included original scratch fixtures and host `PREFLIGHT` tests; do not remove those just to force PASS.
- Pass 58 used a display fixture `resource_39.bin`, original car sprite bank `$38`, four car update contexts, five planes. Supplied asset input stays unchanged for focused development.
- No GitHub/Dropbox pushes or commits. Do not ask for desktop test files already present. User is now able to run Amiga candidates again.
- On completion, update the existing canonical subject Wiki pages with **full replacements**, never partial fragments, and modify `Further Investigation.md` as a **full replacement** to close newly settled items.

## The current Wiki reconciliation issue

The previous research assistant generated standalone pages plus `-append`/`-merge` fragments and transient `Research/{evidence,passes,tests,host-audit}` folders. The complete topical source research is retained within the new consolidated Wiki references listed above, and the full Pass58 test record is on its own canonical page. **The older, very large canonical subject pages were not deleted or silently replaced by shorter summaries in this handover package.** Before declaring the legacy subject-page cleanup complete, merge the consolidated findings into complete latest replacements for `Waypoint, AI and Car Behaviour.md`, `Race, Car and Pit Runtime Structures.md`, `Race Presentation and Graphics Resources.md`, `Player, Driver and Car Data Structures.md`, `Live Race Memory and Vehicle Contexts.md`, and `Further Investigation.md`. Do not instruct the user to overwrite those older pages with partial research snippets.

This handover page is an **implementation entry point**, not a second unresolved research backlog. The only canonical open-work list remains `Further Investigation.md`.
