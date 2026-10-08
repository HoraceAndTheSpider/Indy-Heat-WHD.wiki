# October 2026 Development Status

Snapshot from the **current Dropbox mirror** inspected 8 October 2026; current checked-in source/tests and user browser/FS-UAE results take precedence over earlier handover prose. This page is a milestone/status reference; **all unresolved questions remain indexed on [[Further Investigation]]**, not in a second backlog.

## WHDLoad 1.3 line

The current `whdload/IndyHeatHD (1.3).asm` explicitly declares **`1.3 test 52`**, superseding Wiki headings which still say test 50/51. It retains the established test 43–50 architecture (one active `$82` record, high-memory custom resource arena, private MiniMap descriptor, no retail-template inference). The checked-in assembly comments describe two subsequent focused changes:

| Build | Source-confirmed change | Acceptance distinction |
|---|---|---|
| `1.3 test 50` | Completed removal of `template.bin` dependency; clean custom race record and private Backdrop/Foreground/Surface/Recovery/MiniMap resource pointers | Previously user-tested custom/retail transitions and broad operation |
| `1.3 test 51` | **IHWP boundary validation**: boundary records are legal descriptor-end/link targets, but their own `+4.w` link is *not* tested as ordinary route-local topology; ordinary waypoint links remain strictly six-byte aligned and in the arena | Source is checked in; any later FS-UAE acceptance result should be recorded separately |
| `1.3 test 52` | New lower three-player HUD offset **0..12 pixels**, encoded as `race_setup.bin +$74.w` (file length `$76`); at event preparation patches lower bar destinations plus PIT/status and speedometer Y; zero restores retail operands for subsequent retail events | Source is checked in; full runtime regression not inferred from static code |

Original main game graphics/track resource mapping, route links, and chip-memory architecture did **not** need to be rediscovered to make these changes. Test 51 fixes the exact boundary-validation concern from custom-route failures rather than forbidding valid non-closed Route C/same-point boundary patterns. Test 52 applies signed/word screen positioning changes through a **single event-specific setup setting**, without changing original game sprite resources.

**Runtime contract:** `CUSTOM2=1` for custom mode; physical retail circuits still supported; circuit IDs `0..99`; established 11-event championship and 2–20 custom laps, with internal event-handling safeguards documented in [[WHDLoad Runtime Overrides and Custom Track Loading]]. Do not describe the development test number as final release `1.3` acceptance.

## HTML5 editor

Recent Dropbox files include `app/index.html` (modified 7 October 2026) and a named **`IndyHeat_Editor_v0.193_RaceSetup_Export_Fix.zip`** deliverable, together with `app/race-setup.js` containing `COMPACT_SIZE = $76`. The older `app/README.md`/Wiki Home statements `v0.189` and `$74` are **not reliable indicators of the newer production state**. The precise `INDY_HEAT_EDITOR_VERSION` value rendered from the current Dropbox index was not machine-readable via the text-extraction connector; do not claim a runtime-accepted v0.193 solely from the ZIP name. The latest local mirror must win over an older GitHub `master` where versions differ.

The `$76` compact race setup retains all `$74` bytes without relocating them and appends a **single word**:

```text
+$00..+$01   authored laps
+$02..+$05   flag X/Y
+$06..+$0F   grid/start coordinate and direction
+$10..+$67   four 22-byte pit records
+$68..+$6F   pit pickup centre X, top Y, half-width; approach Y
+$70..+$73   Race A/B starting-assignment polarity
+$74..+$75   lower HUD offset word, 0..12 (new)
```

The current `race-setup.js` imports legacy `$68`, `$70` and `$74` variants, filling a missing HUD offset with zero. The newer authored file is `$76` bytes. See [[Race, Car and Pit Runtime Structures]] and [[Editor and Track Package Workflow]] for the fixed-byte field references.

Other verified/current authoring responsibilities are unchanged: layer-isolated undo histories (Backdrop / Foreground / Surface); individual procedural Special Functions; catalogue `.ihbrush` brushes; race graphics inspector rendering original `$38` cars using source index 1 as black detailing; Foreground 1 = artwork in front of the car / 0 = behind; circuit ZIP and playlist editing, Recovery, waypoints and surface classes.

## Special Functions: current on-disk module inventory

The current `app/special-functions/manifest.js` registers **23 JavaScript modules**. The presence of a registered implementation does **not** by itself certify every option as browser-tested or error-free. It **does** supersede the older Wiki claim that the procedural functions exist only as placeholders.

- `app/special-functions/alternate-curbs.js`
- `app/special-functions/bollard.js`
- `app/special-functions/footbridge.js`
- `app/special-functions/grandstand-people.js`
- `app/special-functions/grandstand.js`
- `app/special-functions/grass.js`
- `app/special-functions/gravel-trap.js`
- `app/special-functions/hazard-hatching.js`
- `app/special-functions/hud-panels.js`
- `app/special-functions/mesh-fence.js`
- `app/special-functions/overhead-advert-board.js`
- `app/special-functions/parapet-walls.js`
- `app/special-functions/pit-wall.js`
- `app/special-functions/racing-line.js`
- `app/special-functions/random-people.js`
- `app/special-functions/rough-track.js`
- `app/special-functions/run-off-areas.js`
- `app/special-functions/toilet-blocks.js`
- `app/special-functions/track-gradients.js`
- `app/special-functions/track-markings.js`
- `app/special-functions/trees-foliage.js`
- `app/special-functions/tyre-wall.js`
- `app/special-functions/water.js`

Current examples: HUD Panels is version **`1.002`** in source and coordinates fixed catalogue panel brushes with the Race lower-HUD offset. Footbridge source contains established cuboid/support/stair/open-top rendering and remains at an older **`0.1.43`** version label; Gravel Trap source reports **`0.2.1`**, Racing Line **`0.1.3`**. `AGENTS.md` now instructs that *new plugin revisions* use `1.xxx`, reserving `2.xxx` for complete replacements. Existing legacy `0.x` module headers should be updated **when each module next changes**, not by a speculative project-wide rewrite.

**Current rules:** each procedural Special Function lives in its own module and registers through the host/manifest; use the editor's shared Backdrop/Foreground/Surface transaction and correct Foreground polarity; never embed independent duplicate artwork tables in a generic brush module; do not inadvertently undo unrelated Foreground changes via Backdrop history. Existing tools include Track Gradients, Tyre Walls, Mesh Fence, Grandstand, Footbridge, Grass, Overhead Advert Board, Race Line, Trees/Foliage, Water and HUD Panels, among others in the exact module list above.

Consult [[Special-Functions-Architecture-and-Rules]] and [[Special-Functions-Current-State]] for design background. Those older pages contain genuine historical experiments, **not current active bug status**; for example the `v0.188` overhead-board polarity failure must not be uncritically presented as a bug in the newer source without reproducing it.

## Original graphics / audio availability

The byte-exact master `Disk.1` can be obtained via the GitHub raw path for analysis, with the current app's `indyheat.js` and `indyheat_race_graphics.js` decoders. A direct-from-disk functional check decoded **all 14 known race-object banks** (`$05..$11`, `$38`) and their **1,066 combined frames**; black source-index-1 pixels were verified on frames 40/152/264 of `$38`. This **does not** mean every other resource has already been contact-sheeted or that the complete disk graphics index is finished.

The physically indexed `$00..$6A` resource schedule is on [[Original Disk.1 Resource Schedule]]. ChipTracker music files `$01/$51` and headerless 8-bit 8SVX-style PCM sound bodies `$24..$37` are on [[Audio Resources and Formats]].

## Next structural documentation boundary

The race-record and pit-record layouts are substantially mapped. The next bounded research target is **static DRIVER and live player/car record ownership, allocation/stride and remaining fields**, without re-identifying portraits or racing-car graphic banks. The known offsets, code addresses and open byte spans are recorded on [[Player, Driver and Car Data Structures]].
