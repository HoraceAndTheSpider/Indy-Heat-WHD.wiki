# Further Investigation

Updated: 8 October 2026

This is the **single Wiki page for unresolved work**. Settled data findings live on their subject pages and are not to be rediscovered. Prioritise the **static DRIVER / player / live car** structure pass next; use [[Player, Driver and Car Data Structures]] as the current field map. The current code-level milestone, not older v0.172/test 50 handovers, is described on [[October 2026 Development Status]].

## Current completion priorities

The remaining work is deliberately narrow:

1. Resolve the static DRIVER/player/car record ownership, strides, specific code consumers and genuinely unknown fields in short, documented passes.
2. Complete remaining graphic-resource **presentation and frame-state** classifications only where genuinely undecoded; produce source-clean contact sheets for graphical resource families not yet illustrated. The comprehensive index is [[Original Disk.1 Resource Schedule]].
3. Progress/refine the already-implemented procedural Special Functions and their authoring workflow individually, not through a speculative full rewrite.
4. Final WHDLoad/package/storage size cleanup and low-memory/runtime regression.
5. Keep audio follow-up bounded to the `$30` collision trigger distinctions, `$36` starting-gun timing, `$37` engine pitch/loop path and playback parameter semantics. The other **17 sample identities are owner-confirmed**; see [[Audio Resources and Formats]].

## Next focused research: static DRIVER, player and car

Do **not** start by rediscovering `$38`, `$10/$11` or the generic BOB loader. Their semantics are settled. Use the compiled known-offset map on [[Player, Driver and Car Data Structures]] and the code references there. The next pass should prove the static DRIVER record/table base and stride if such a distinct table exists; then prove how the chosen 0..43 driver index populates live presentation/upgrade/player records and on-track car state. Keep offsets relative to their actual pointer bases.

Known anchors include player `+$42/+44/+46` championship stats; upgrade-family starts `+$74/$8A/$A0/$B6/$CC/$E2`; chosen portrait `+$16`, transient `+$17` and female/PIT presentation `+$1B`; and on-track car `+$6C`, `+$218`, `+$21E`, `+$272`, `+$2EA`, `+$2F2`, `+$2FC`, `+$316`, `+$318`. The meaning of the *intervening bytes* is not yet documented, and the total record sizes/stride/owner pointers must be established rather than guessed.

**Acceptance/evidence:** original disassembly instruction addresses plus register/pointer chain, field size/read-write effects, and code examples. Update the subject Wiki page after each finite pass rather than retaining solved discoveries only in conversation.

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
- `$37`: engine-sound candidate at `$D022` in the running audio/vehicle update. **Open:** pitch/speed relation, loop/retrigger behaviour and meaning of the descriptor’s rate parameter.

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
