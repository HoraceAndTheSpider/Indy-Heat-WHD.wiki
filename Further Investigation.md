# Further Investigation

Updated: 9 October 2026 — Stage 2B finish-sentinel and race-resource release established; four-car task teardown remains to be observed.

This is the **single Wiki page for unresolved work**. Settled data findings live on their subject pages and are not to be rediscovered. The Stage 1A result is on [[Live Race Memory and Vehicle Contexts]] and [[Player, Driver and Car Data Structures]]. The current code-level milestone, not older v0.172/test 50 handovers, is described on [[October 2026 Development Status]].

## Current completion priorities

The remaining work is deliberately narrow:

1. **Standalone 68000 race-engine investigation — Stage 2 car-task teardown next.** Stage 2B now proves the `$AA1C` lap reconciliation, fixed `13/14` finish sentinel, original retail race totals, `+$45AC/+$45BD` runner gate, and `$58DA` three-resource release. These are **not** the four-car task unlink/free operation. The one remaining Stage 2 ownership question is exactly when and how the four A5 contexts leave the scheduler and return memory. Obtain one focused emulator boundary trace if static indirect paths remain unproven; do not reopen solved setup, loader or physics work.
2. Resolve genuinely unknown static DRIVER/player/upgrade/car semantics through original consumers; do not revisit the four-player `$124` stride or four heap-car `$31A` allocations.
3. Complete remaining graphic-resource **presentation and frame-state** classifications only where genuinely undecoded; produce source-clean contact sheets for graphical resource families not yet illustrated. The comprehensive index is [[Original Disk.1 Resource Schedule]].
4. Progress/refine the already-implemented procedural Special Functions and their authoring workflow individually, not through a speculative full rewrite.
5. Final WHDLoad/package/storage size cleanup and low-memory/runtime regression.
6. Keep audio follow-up bounded to the `$30` collision trigger distinctions, `$36` starting-gun timing, `$37` engine pitch/loop path and playback parameter semantics. The other **17 sample identities are owner-confirmed**; see [[Audio Resources and Formats]].

## Standalone race engine: remaining bounded research

**Stage 1A — completed, do not repeat.** The original race constructor at `$9D48` is called from `$65EC`. Through `$C776` and `$CDC8/$B8A8`, it allocates **four separate `$31A`-byte live car/task contexts**. Their addresses are stored at `A6+$45BE` (car 0), `+$45C6` (car 1), `+$45CA` (car 2) and `+$45C2` (car 3). Each task holds three peer pointers at `+$304/+$308/+$30C`. The cooperative task switch at `$CD0C` saves A7, selects a new A5 through `(A5)` and restores that task's A7. Thus there is **no fixed four-car stride**; A5 is the *currently scheduled task context*. A5 `+$000/+004/+008` are scheduler linkage/stack metadata; `+$214` holds the allocation length, and car working fields reach `+$318`. The old `A5+$6C` world-Y label was a register-base mistake: the original code reads `$006C(A4)` with A4 the player pointer; `player+$68/+6C` are grid-local X/Y, ultimately written as world-grid `A5+$250/+$258` after adding the race origin. Primary disassembly and exact offset conversion are retained on [[Live Race Memory and Vehicle Contexts]].

**Stage 1B — completed, do not repeat.** Original bootstrap `$6230` sets `A6=$E590` and A7=`$13066`; `$6250..$625C` clears `$4ADA` bytes through `$13069`. The `$1000` memory descriptor specifies a retail `$80000`-byte/type-2 region; `$6E5A..$6EA2` registers free memory after the loaded image, with **initial aligned heap `$13070..$7FFFF`**. Root `A6+$18AE` manages type-2 allocations, `+$18B6` the alternate list; `$6292->$9DF6` initialises four *global* `$124` player records; `$65EC->$9D48` builds four *per-race* `$31A` car tasks. Scheduler roots are `+$18D0/+$18DC`; interrupt count includes `+$18C8`; race pointer is `+$3DD6`, with graphics/other shared globals at `+$3DB6`, `+$3DC6`, `+$18A6/+$18AA`. Audio descriptors around `$D0CC` belong to the executable image, not A6 BSS. Ownership, original code and pointers are on [[Live Race Memory and Vehicle Contexts]], Stage 1B. **Do not treat all `$4ADA` bytes as per-race data: the block also contains main stack and whole-game state.**

**Stage 2 established execution and outstanding release blocker.** Original boot `$62EA -> $CD02` enters the primary scheduler root; `$63B0 -> $6574` is the race runner; `$65EC -> $9D48 -> $C776` constructs four `$31A` tasks; `$A2FE` and `$A7CA` yield through `$CD0C`. When active, `$A70C..$A730` dispatch the ordered handling, forward-speed, position, navigation, pit and presentation helpers. `$62A6` explicitly installs interrupt vector `$006C.w = $6B96`; its handler saves/restores registers around `$6C52`, increments `A6+$18EA` subject to the `$45B0` gate and uses the second scheduler root at `$6C26 -> $CD08`. `$CD44` waits against the shared time counter, `$CD5A` counts scheduler yields. `$66B0 RTS` returns from the selected race runner. These are **settled Stage 2 source findings**, documented with 68000 excerpts on [[Live Race Memory and Vehicle Contexts]]; do not rediscover them.

**Exactly unresolved:** the **four-car task-specific stop/unlink/free edges** during or after `$6574 -> $66B0`. The code-proven race-finish path at `$AA1C..$AA58` sets a shared `+$45BD` sentinel at internal lap 14, after a configured-total match forces lap 13; `$665E` tests that flag. `$66AC -> $58DA -> $BB1A` releases race foreground, surface and recovery resource allocations **rather than the four A5 contexts**. The generic task remover `$CD18..$CD40` is established, but car-specific callers remain unproved and the A6 `+$45BE/+$45C2/+$45C6/+$45CA` slots have no confirmed clearing writes. Do not claim either guaranteed clean teardown or a retail memory leak. **Next required evidence:** watch scheduler membership, `A6+$18E8` and all four exact context addresses from after race 1 `$9D48`, across `$66B0`, through before race 2 `$9D48`; log A5 at every `$CD18`. The canonical [[Live Race Memory and Vehicle Contexts]] Stage 2B section has the full reproducible debugger observation plan. Until confirmed, **Stage 2 remains partially complete**. The hardware/sound/graphics update-to-host boundary and exact interrupt-to-car cadence are further targeted extraction dependencies for Stage 3 planning, not settled interfaces.

**Stage 1C — core field map documented; retain specialised unknowns.** Original `$AA54..$AA80` proves speed field `A5+$246` is updated by the signed `$244` control delta and capped against `$24C` (current engine-derived ceiling). `$B042` uses speed and heading `$272` plus the static `$E310` table to return two planar steps; `$AAB0..$AB1C` integrates X/height/Y `+$250/+$254/+$258`, step longs `+$25C/+$260`, additional damped planar components `+$264/+$26C`, and signed vertical `+$268`. Input and previous-input words `+$2E0/+$2E2`, selected route/waypoint pointers, and the car presentation node are source-traced. Exact original instruction excerpts and confidence qualifiers: [[Live Race Memory and Vehicle Contexts]] and [[Player, Driver and Car Data Structures]]. **Do not repeat this pass.** Still open for later routine-specific extraction: detailed tyre handling law (`+$248`, `$274/+$276`), precise `+$2DE..+$2E5` bit/timer semantics, contact/terrain impulse creators and vertical triggers, individual turbo/fuel/damage/pit service counters, AI/human input bit contract and alternate car frame-state selectors. These are not blockers to identifying car memory owners and their locations, but must be addressed before a faithful standalone race can be considered fully executable.

**Stage 2 — finish gate and resource exit now traced; car-task teardown remains.** The accepted-lap path `$A4A8 -> $AA1C` and shared `13/14` sentinel are documented on [[Live Race Memory and Vehicle Contexts]], including the 8–12-lap retail race totals and the issue posed by authored lap totals above 14. `$58DA` is specifically a resource-entry cleanup, not task destruction. Remaining *bounded* issues are the actual four-car scheduler membership/free transition and its race-to-race allocation consequences (best checked with the specified debugger watchpoints). Exact interrupt-to-car update cadence remains a later extraction-interface consideration, not grounds to reopen the finish gate.

**Stages 3 and 4 — not yet begun.** Plan the standalone 68000 race-module input/ownership contract, then implement a test harness from extracted original routines. Preserve original behaviour; do not start JavaScript/HTML5 architecture or gameplay changes as part of this standalone extraction.

## Other driver, player and car questions

Do **not** start by rediscovering `$38`, `$10/$11`, four static player addresses/stride, the generic BOB loader, or the `$31A` dynamically allocated A5 contexts. Their semantics/ownership are settled. Use [[Player, Driver and Car Data Structures]] as the field map and [[Live Race Memory and Vehicle Contexts]] for context ownership.

Separate still-open questions are: proof of any additional 44-entry static DRIVER statistics table (if one exists); the transient player `+$17` presentation override; meanings of the two upgrade-family auxiliary slots `player+$F8/+$10E`; the 8-byte tuning payload `upgrade+$06..+$0D` and its Engine/Brakes/Tyres consumers; unlabeled player record fields; the specialised collision/terrain/fuel/turbo/damage/control fields not settled in Stage 1C, and alternate car-state animation ranges. Track field-width/read/write and source addresses, with code examples; never infer from matching offsets across unrelated bases. Keep this separate from completion of the standalone Stage 1B memory milestone.

## Race graphics still unresolved

The main bank IDs, palettes, BOB formats and normal selectors are documented on [[Race Presentation and Graphics Resources]]. `$09` is established Grass/Gravel tyre spray, and `$0C` is the established companion out-of-fuel smoke bank. Do not reopen them.

- Exact car-state **consumers** for the two alternate `$38` 40-frame groups (`+0..39` and `+72..111`) within each 112-frame perspective block. Ordinary rotation selector `$AB24` reads only `+40..71`, so this is a bounded alternate-state code trace, not a fresh graphics format analysis.
- Narrow exact consumer/state link for `$07` damaged-car smoke.
- Internal `$0B` out-of-fuel animation grouping if it becomes useful to editing/visualisation.
- The nearby transient live-driver path copying `+$17` into confirmed `+$1B` and clearing `+$17` (also relevant to the DRIVER pass).

`$10/$11` remain corresponding opposite-facing portraits; hand-drawn mirror differences do **not** create separate identity/state. The `$05/$08` frame families, pit side and female-driver lookup are settled.

## Graphics resource schedule and visual catalogue

The complete index of **107 valid resource-directory entries `$00..$6A`**, including unknown content, lives on [[Original Disk.1 Resource Schedule]]; this is *already done*. Some unclassified graphics-sized payloads and the extra `$6A` entry require **specific** format/identity work if visual documentation is requested. A complete frame/scene catalogue should use reproducible clean output from original `Disk.1`, preserve raw decompressed data and palette information, and link each image from the index. Do not confuse a lack of a contact sheet with an unknown disk location.

## Audio follow-up — three bounded code/runtime questions

Music format and sample storage are settled on [[Audio Resources and Formats]]: `$01` and `$51` are extracted **ChipTracker** music resources; `$24..$37` are twenty extracted **raw signed 8-bit 8SVX-style sample bodies without container headers**. On 8 October 2026 the project owner positively identified **17 of the 20** effects by listening; preserve these names. The original executable ties the three remaining candidates to appropriate gameplay/audio paths, with sound selectors and code addresses recorded on the audio page:

- `$30`: contact/collision sound at `$AC08` and `$AE02`, referencing different playback parameters. **Open:** separate wall/obstacle from car-to-car and determine what selects each variant.
- `$36`: starting-gun candidate at `$B148` and `$B172` in the start/flag sequence. **Open only if useful:** exact race-start sound versus animation timing.
- `$37`: engine-sound candidate at `$D022` in the running audio/vehicle update. **Open:** pitch/speed relation, loop/retrigger behaviour and meaning of the descriptor's rate parameter.

Do not use new decompression, sample re-extraction or broad audio-format research to resolve these narrow trigger questions. Original sound-descriptor entries are at runtime `$D0CC..$D149`.

## Runtime-test experimental per-route sequence squash

`Clean route data` retains an experimental **Per-route sequence squash** option, OFF by default. Retail North California Route C deliberately omits progress values that A/B use, suggesting cross-route alignment is significant. Independently compacting C may therefore make same-number cross-route points align worse. In-game acceptance must cover AI progress, route switching, recovery and lap behaviour. `Refactor route IDs` is a **different** tool that changes physical record order/link deltas but preserves sequence values and targets; it does not settle per-route squash safety.

## Auto Collision validation

Surface Auto Collision uses Backdrop seed colours `0,4,5,6,7`, connected-area analysis, waypoint-backed road selection, slight road expansion and bounded route gaps as possible bridge/underpass traversable areas. It merits visual checks on retail and customs where grey scenery overlaps road palette, close parallel branches or bridges. It regenerates Normal/Edge classes and clears slowdown classes; it is an authoring aid, not an assertion about the game engine.

## Brush Manager / IHBR v2 browser regression

A consolidated user-browser pass remains worthwhile for catalogue discovery, local-folder fallback, IHBR v1/v2 round-trip, fixed HUD/Lap Tower placement, Magic Picker, free rotation/recolouring, save-to-folder and Foreground/Surface payload metadata retention. Specialist editing of arbitrary per-pixel extra layer payloads remains deferred unless a real brush needs it.

## Procedural Special Functions

The old assertion that Special Functions are *metadata placeholders only* is **superseded**: `app/special-functions/manifest.js` currently registers 23 actual JS procedural modules. See [[October 2026 Development Status]] for the current enumerated files and [[Special-Functions-Architecture-and-Rules]] for registration, painting-layer and versioning rules.

Additional possible authoring features **not established as current standalone modules** remain: Track Base, Track Edging, Track Limit Line, Grass Wear, Muddy Path, Crowd Fill, Woodland Fill and Mud Area. Existing registered Gravel Trap and Mesh Fence are **not** new placeholders. Evaluate these one at a time against already implemented tools (e.g. Track Markings, Grandstand People, Trees/Foliage) before creating duplicates. Preserve palette/stencil interaction and expected Foreground/Surface writes. Plugin revisions use `1.xxx`; legacy `0.x` labels in existing modules are not themselves evidence of a broken algorithm.

## Remaining WHDLoad/package/size cleanup

The large relocation/no-inheritance milestones remain complete:

- Test 47 moved CUSTOM2-only workspace to `$96000..$97FFF`.
- Test 48 eliminated duplicate `race_setup.bin` pit load.
- Test 49 removed throwaway retail preview and constructed private descriptors.
- Test 50 eliminated `template.bin`, route-count inference/maps and the preliminary waypoint pass.
- **Test 51** corrected ordinary-versus-boundary waypoint link validation. Boundary records remain valid targets, not independent ordinary-route links.
- **Test 52** added event-specific lower three-player HUD displacement with compact setup `$76`; `0` restores exact retail destination operands.

Retain a **measured**, bounded final audit: compile/check current slave size, inventory remaining `ds.b/ds.w/ds.l` data by lifespan, consider metadata-sidecar consolidation only where useful, decide fate of the `$95F00` diagnostic area, and remeasure. Do not reopen old `$75A90/$75AE8`, `$7E000` or deferred background schemes. Follow [[WHDLoad Deferred Memory Optimisation Brief]].

## WHDLoad 1.3 final regression

The current source advertises `1.3 test 52`, **not** an accepted final `1.3`. Test 43 remains the broad runtime baseline; confirmed later milestones include mixed retail/custom races, repeated championships, CPU look-forward, MiniMap, pits/laps and both Route-A/B polarity states. The source-only status of tests 51 and 52 must be distinguished from explicit user FS-UAE acceptance.

Keep these final checks: retail `MemConfig=1/CUSTOM2=0` within original `$80000`; low-memory `MemConfig=1/CUSTOM2=1` clean failure; final mixed retail/custom championship after package modifications; optional sidecar consolidation compatibility; and `$95F00` diagnostic-page decision. Avoid claiming release completion on the basis of static assembly alone.

## Release boundary

HTML5 editor remains a `0.xxx` development line; the Dropbox mirror includes a v0.193-labelled targeted package, but the actual running build string and user acceptance take precedence. A true `v1.0` release must be the owner's deliberate decision after Special Functions, size/package cleanup and browser/runtime regression.
