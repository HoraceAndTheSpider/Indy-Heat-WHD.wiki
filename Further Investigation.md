# Further Investigation

Updated: 9 October 2026 — Stage 3B pass 3 resolves initial per-car internal/external control-source selection and the two original 68000 input profiles. Full closure and native Amiga assembler/run verification remain open; Stage 2C remains closed.

This is the **single Wiki page for unresolved work**. Settled data findings live on their subject pages and are not to be rediscovered. The Stage 1A result is on [[Live Race Memory and Vehicle Contexts]] and [[Player, Driver and Car Data Structures]]. The current code-level milestone, not older v0.172/test 50 handovers, is described on [[October 2026 Development Status]].

## Current completion priorities

The remaining work is deliberately narrow:

1. **Standalone 68000 race engine — Stage 3B pass 3 control-source and bit semantics documented.** [[Standalone 68000 Race Engine Extraction Manifest]], §9 now traces `player+$5F.b` at `$A1E8` setting car `+$2DE` bit 0, the `$A382` internal-generation versus `player+$20.l` sampling split, and two exact original input profiles: `$A8A0` (bit 7 positive drive, bit 0 qualified boost edge, bits 1/3 opposing relative turn) versus `$A916` (bits 0..3 lookup heading, bit 7 boost edge). Both reach the stock-consuming `$A99E` action. The remaining Stage 3B tasks are the physical input-word writer, full nested relocation closure, safe native Amiga coroutine/tick veneer and **an actually assembled 68000/HUNK smoke test**. **The execution target is the Amiga**, never a PC/HTML5 physics rewrite. Stage 2C stays closed; Stage 3A ABI remains provisional.

2. Resolve genuinely unknown static DRIVER/player/upgrade/car semantics through original consumers; do not revisit the four-player `$124` stride or four heap-car `$31A` allocations.
3. Complete remaining graphic-resource **presentation and frame-state** classifications only where genuinely undecoded; produce source-clean contact sheets for graphical resource families not yet illustrated. The comprehensive index is [[Original Disk.1 Resource Schedule]].
4. Progress/refine the already-implemented procedural Special Functions and their authoring workflow individually, not through a speculative full rewrite.
5. Final WHDLoad/package/storage size cleanup and low-memory/runtime regression.
6. Keep audio follow-up bounded to the `$30` collision trigger distinctions, `$36` starting-gun timing, `$37` engine pitch/loop path and playback parameter semantics. The other **17 sample identities are owner-confirmed**; see [[Audio Resources and Formats]].

## Standalone race engine: remaining bounded research

**Stage 3A — initial standalone interface DESIGN documented (not implemented).** [[Standalone 68000 Race Engine Interface Contract]] records the proposed host-supplied input graph, lifetime tables, coroutine/tick boundary, output snapshots and incremental testing path. Its API names are proposals, *not* source-proven original game exports. Do not revisit Stage 2C teardown or treat the Stage 3A proposal as an executable build.

**Stage 3B pass 1 — source-grounded Amiga-native extraction manifest documented.** [[Standalone 68000 Race Engine Extraction Manifest]] records exact first-level routine addresses (`$A70C..$A730`), the `$A38A/$A392` pointer-to-word input read, the `$A87E` control-processing branches, original Surface and Recovery A6 readers (`+$4296/+429A`), the `$B042` lookup, and native AmigaOS-vs-bare-metal IRQ/stack/OS-library constraints. This is **not** a claim of complete transitive code closure, an exported ABI, or a compiled 68000 engine. The module is for a **native Amiga program**, not a PC-compatible physics rewrite; genuine Amiga graphics/audio are supported optional backend work, not forbidden.

**Stage 3B pass 2 — ORIGINAL control mailboxes and one more call level settled.** The retail bootstrap gives players `A6+$3DDA/+$4146/+$4022` input pointers `$E5A2/$E5A4/$E5A6`, respectively, i.e. original A6 offsets `+$12/+$14/+$16`; the remaining original player’s initialiser does not set a matching constant. `$6D62..$6D82` processes the same three A6 words, `$A38A..$A392` samples the selected `player+$20` word into car `+$2E0`, `$7D24/$7D28` also reassigns this pointer dynamically, and `$A87E` chooses the `$A916`/`$A8A0` handling variant using `A5+$2DE` bit 0 and `player+$65`. The `+$65` byte has an actual conditional producer at `$6CA2..$6CB6`. Audited nested calls include `$A336` dispatch, `$A7D2` speed/player helper, `$AB56->$B082`, `$AB68` four-wheel path through `$AEF0/$AD0E`, and `$AEF0->$B042/$B082`. Full original code and caveats are on [[Standalone 68000 Race Engine Extraction Manifest]], §8. **Do not re-investigate the three original mailbox locations.**

**Stage 3B pass 3 — original control-source selector and two car-level input profiles settled.** `$A1E0..$A1F4` initially clears car `+$2DE` then sets bit 0 if the associated `player+$5F` is zero. At `$A382` this bit switches between the internal AI/route-generated control path at `$A3A2` and the sampled pointed-to word at `$A38A..$A392`. `$A87E` selects `$A8A0` or `$A916`, retaining the `$A898` previous-sample update. The former uses bit 7 for positive drive, bit 0 for qualified boost rising edge, bits 1/3 for opposite relative turns; the latter uses low bits 0..3 for a table-derived heading (`$A97C` bytes) and bit 7 as boost rising edge. Both call `$A99E` to change player turbo stock and live car boost/speed fields. This is a **68000 consumer mapping**, not a full keyboard/CIA writer or proof of which Amiga device sets which bit. Source evidence and precise guards are on [[Standalone 68000 Race Engine Extraction Manifest]], §9. **Do not redo this source trace.**

**Next bounded Stage 3B continuation / Stage 3C preparation:** (1) identify the actual Amiga hardware/keyboard/joystick *writers* of the pointed-to 16-bit control words and the other producers of `player+$65` (physical bindings may differ between the two established car-level profiles); (2) finish instruction-boundary-based transitive callee/PC-relative/absolute-data closure for `$A336`, `$AB56`, `$AB68`, `$A99E->$C780/$AC5C`, plus presentation-adjacent helpers; (3) implement a safe **native Amiga** main-task / A5-A7 scheduler and interrupt tick adapter, with own-stack and A6 restoration guaranteed before calling Exec; (4) assemble/link a genuinely relocatable 68000 original-code leaf and obtain native Amiga HUNK and actual Amiga-runtime validation; (5) only then move to Stage 4 parity. Leave the existing circuit package, Stage 2C and HTML5 project untouched.


**Stage 1A — completed, do not repeat.** The original race constructor at `$9D48` is called from `$65EC`. Through `$C776` and `$CDC8/$B8A8`, it allocates **four separate `$31A`-byte live car/task contexts**. Their addresses are stored at `A6+$45BE` (car 0), `+$45C6` (car 1), `+$45CA` (car 2) and `+$45C2` (car 3). Each task holds three peer pointers at `+$304/+$308/+$30C`. The cooperative task switch at `$CD0C` saves A7, selects a new A5 through `(A5)` and restores that task's A7. Thus there is **no fixed four-car stride**; A5 is the *currently scheduled task context*. A5 `+$000/+004/+008` are scheduler linkage/stack metadata; `+$214` holds the allocation length, and car working fields reach `+$318`. The old `A5+$6C` world-Y label was a register-base mistake: the original code reads `$006C(A4)` with A4 the player pointer; `player+$68/+6C` are grid-local X/Y, ultimately written as world-grid `A5+$250/+$258` after adding the race origin. Primary disassembly and exact offset conversion are retained on [[Live Race Memory and Vehicle Contexts]].

**Stage 1B — completed, do not repeat.** Original bootstrap `$6230` sets `A6=$E590` and A7=`$13066`; `$6250..$625C` clears `$4ADA` bytes through `$13069`. The `$1000` memory descriptor specifies a retail `$80000`-byte/type-2 region; `$6E5A..$6EA2` registers free memory after the loaded image, with **initial aligned heap `$13070..$7FFFF`**. Root `A6+$18AE` manages type-2 allocations, `+$18B6` the alternate list; `$6292->$9DF6` initialises four *global* `$124` player records; `$65EC->$9D48` builds four *per-race* `$31A` car tasks. Scheduler roots are `+$18D0/+$18DC`; interrupt count includes `+$18C8`; race pointer is `+$3DD6`, with graphics/other shared globals at `+$3DB6`, `+$3DC6`, `+$18A6/+$18AA`. Audio descriptors around `$D0CC` belong to the executable image, not A6 BSS. Ownership, original code and pointers are on [[Live Race Memory and Vehicle Contexts]], Stage 1B. **Do not treat all `$4ADA` bytes as per-race data: the block also contains main stack and whole-game state.**

**Stage 2 execution established; four-car teardown closed in Stage 2C.** Original boot `$62EA -> $CD02` enters the primary scheduler root; `$63B0 -> $6574` is the race runner; `$65EC -> $9D48 -> $C776` constructs four `$31A` tasks; `$A2FE` and `$A7CA` yield through `$CD0C`. When active, `$A70C..$A730` dispatch the ordered handling, forward-speed, position, navigation, pit and presentation helpers. `$62A6` explicitly installs interrupt vector `$006C.w = $6B96`; its handler saves/restores registers around `$6C52`, increments `A6+$18EA` subject to the `$45B0` gate and uses the second scheduler root at `$6C26 -> $CD08`. `$CD44` waits against the shared time counter, `$CD5A` counts scheduler yields. `$66B0 RTS` returns from the selected race runner. These are **settled Stage 2 source findings**, documented with 68000 excerpts on [[Live Race Memory and Vehicle Contexts]]; do not rediscover them.

**Stage 2C – task teardown resolved (do not reopen without conflicting runtime evidence).** Each race-car task's constructor at `$C7FC..$C804` stores `A6+$18C4` as a live epoch pointer in `A5+$20C` and snapshots that word in `A5+$210`. The ordinary car update tail `$A7CE -> $CCD2` returns a zero/non-zero comparison; `$A2FC` loops while the value is unchanged. The race runner at `$6696` increments `A6+$18C4`, then waits 20 timebase ticks at `$66A4` before unloading track resources at `$66AC`. When a car detects the change it yields at `$A2FE`, waits for `A5+$2DE` bits 6/7 to clear, finalises its player statistics at `$A312..$A330`, then executes **`$A332 BRA.W $C874 -> $C874 BRA.W $CD18`**. `$CD18` unlinks the task, decrements `A6+$18E8` and tail-branches to allocator-free `$B900`. This proves the previously missing **car-specific original exit path**, not just the existence of the generic destructor. The four A6 pointer slots need not be cleared, so stale slot values alone are not proof of retained tasks. A second shared-epoch increment appears at `$73B6` in another transition. See [[Live Race Memory and Vehicle Contexts]] Stage 2C for full original 68000 excerpts, pointer/word distinction and timing qualifications.

**Remaining Stage 3/runtime checks rather than unresolved Stage 2 code ownership:** execute two consecutive races and sample the scheduler roots and `A6+$18E8` after the epoch bump/20-tick wait; check whether the bits 6/7 and task scheduling allow all four frees before resource unload; demonstrate that task memory is reusable without stale peer pointers. Establish precise interrupt-to-update cadence, resource/audio/render separation, controller/input protocol and required A6 workspace subset as extraction-interface tasks. The original `13/14` finish sentinel and variable race lap totals were settled in Stage 2B; do not redo them. **Stage 2 is complete as a source-level call-graph/teardown investigation; dynamic acceptance has not yet been performed.**

**Stage 1C — core field map documented; retain specialised unknowns.** Original `$AA54..$AA80` proves speed field `A5+$246` is updated by the signed `$244` control delta and capped against `$24C` (current engine-derived ceiling). `$B042` uses speed and heading `$272` plus the static `$E310` table to return two planar steps; `$AAB0..$AB1C` integrates X/height/Y `+$250/+$254/+$258`, step longs `+$25C/+$260`, additional damped planar components `+$264/+$26C`, and signed vertical `+$268`. Input and previous-input words `+$2E0/+$2E2`, selected route/waypoint pointers, and the car presentation node are source-traced. Exact original instruction excerpts and confidence qualifiers: [[Live Race Memory and Vehicle Contexts]] and [[Player, Driver and Car Data Structures]]. **Do not repeat this pass.** Still open for later routine-specific extraction: detailed tyre handling law (`+$248`, `$274/+$276`), precise `+$2DE..+$2E5` bit/timer semantics, contact/terrain impulse creators and vertical triggers, individual turbo/fuel/damage/pit service counters, AI/human input bit contract and alternate car frame-state selectors. These are not blockers to identifying car memory owners and their locations, but must be addressed before a faithful standalone race can be considered fully executable.

**Stage 2 — completed source-level execution, finish and cleanup flow.** Stage 2/2B proved the race runner, `13/14` finish sentinel, timebase/coroutine scheduler and `$58DA` resource-entry cleanup. Stage 2C established the exact car-task stop condition (generation mismatch via `$CCD2`), epoch increment at `$6696`, and final `$A332 -> $C874 -> $CD18 -> $B900` unlink/free path. The runner's 20-tick delay before unloading the graphics is code-proven; complete retirement under every status/pause scenario still requires a focused emulator/standalone runtime acceptance check. See [[Live Race Memory and Vehicle Contexts]]; do not re-open the original source-level car ownership problem.

**Stage 3 in progress; Stage 4 not yet begun.** Stage 3A defined the proposed host/data interface; Stage 3B passes 1 and 2 document native Amiga input and routine dependencies. No four-car standalone engine has yet been assembled or run. Finish the actual 68000 extraction, relocation and a safe Amiga harness before Stage 4 gameplay parity. The separate JavaScript/HTML5 game idea remains outside this effort.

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





