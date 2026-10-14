# Stage 3B — Native pit pickup, service exit and graphics effect source map

**12 October 2026 · Research-only preparation · No new Amiga executable or Amiga acceptance claim.**  The current owner-tested baseline is Pass 57's reported successful diagnostics and fuel-like slowdown; Pass 58 has **not yet been tested on Amiga**. This research does not alter that candidate or its fixtures.

## Authority and non-duplication

Before tracing new edges, the current Dropbox Wiki pages were checked: [[Race, Car and Pit Runtime Structures]], [[Race Presentation and Graphics Resources]], [[Live Race Memory and Vehicle Contexts]], [[Waypoint, AI and Car Behaviour]], [[Player, Driver and Car Data Structures]], and [[Further Investigation]]. The earlier separate `Stage 3B - Fuel, Pit Service and Damage Event Source Research` page was also checked. **Already settled there:** Illinois and other pit rectangles, `race+$60` approach Y, screen-space pickup flags, `<$0100` speed gate and `<3` service-X tolerance, pit records and Pit Side, `A55E/A58A` native quarter-step/snap, Crew-linked fuel refill/repair at `A6A8`, MPG/fuel and damage reserves, four real car contexts and player layouts, resource identities. These facts should not be presented as newly discovered.

**Newly source-closed here:** the actual car-update branch into servicing, the distinction between native exit and the Pass 58 host release button, the tiny native event-task admission interface, the **original `$06` debris producer**, the `$07` effect's turbo input producer, and the `$09` rough-track spray producer. Remaining scheduling/visual parity is explicitly not claimed.

All `A5+offset` fields below are *car/task* offsets unless marked as an event task; `A6` is the original global workspace. All `$xxxx` addresses refer to the decrunched original executable's **runtime addresses**. For original raw bytes and hashes see `evidence/SOURCE_SLICE_MANIFEST.csv` in the ZIP.

## 1. Pickup is a multi-stage state machine, not a speed-only switch

The original flow is:

```text
$A33A..$A361  project-screen Y compared with race+$2E and (top+30)
               -> refresh car+$2DE bit 1 (vertical pickup band)
$A3A2..$A3D9  CPU steering source checks car+$2DE bit 7 (pit/service request),
               then bit 1, then strict |screenX - race centreX| < halfwidth
               -> select service-X plus race+$60 approach-Y as steering target
$A9D2..$AA19  timer/state, speed and service-X checks -> set bit 2 (committed)
$A36C..$A381  active bit-2 path: native movement, servicing and release
```

The Wiki's original numeric rectangle and thresholds remain authoritative. The crucial distinction is that **slowing down alone does not set the pit-request flag**. The original low-fuel/severe-damage warning routine `$ACE4` can set `car+$2DE` bit 7; the Pass 58 live harness currently does **not** execute that routine (it uses `Host_P58_A806_EventDeferred: RTS`). For its yellow-car experiment it injects bit 7 on a `P` keypress. A car may therefore enter the original automatic chain after a *genuine* warning in retail, but a slow car merely passing a rectangle is not sufficient without the additional flags/conditions.

At `$A9D2` the original code decrements `car+$2FA` until its gate permits proceeding, rejects already committed cars (bit 2), and normally requires `speed car+$246 < $0100` **unless car+$2DE bit 0 provides the native bypass**. It also requires pickup-band bit 1 and `abs(integer(car+$250) - integer(pit.serviceX)) < 3`, then `BSET #2,car+$2DE`. Preserve **the sequence and the conditional bypass**, rather than simplifying to a generic low-speed pickup.

**Testable future observation:** record per-car at each entry decision: `+$216/+$218`, bit 7, bit 1, bit 0, bit 2, `+$246`, `+$2FA`, selected pit X, current world X, `+$2F2` route descriptor; distinguish *band seen*, *approach acquired*, *commitment*, and *service-ready* events. A car can satisfy one but not the next.

## 2. Why Pass 58 can arrive but not perform a native pit exit

Retail `$A36C..$A381`, entered only with **bit 2 already committed**, contains this call/branch chain:

```asm
$A36E  BSR.W $A53E      ; original committed-pit movement / arrival state
$A372  BEQ.W $A4CA      ; branch based on result of the native movement path
$A376  BSR.W $A640      ; original pit-crew/service loop
$A37A  BSR.W $A6D6      ; native clear-commit + exit countdown
$A37E  BRA.W $A4CA      ; rejoin normal update continuation
```

The original `$A53E` sets speed/control to zero, manages state bits, invokes coast/animation-related work and uses the already-proven `A55E` quarter-step and `A58A` snap. It has internal yield/update interactions; its branch result **must** be retained before calling service. Its original endpoint is not reducible to `HostAdvanceCommittedPitBox` alone.

The original `$A640..$A6A7` allocates pit crew task `$B1A8`, associates it via event `+$232`, writes player status `+$36=2`, restores `car+$24C` from `+$24A`, calls genuine `A6A8` *incremental* repair/refuel, and calls original `A6E4` heading/orientation processing within its service loop. On normal completion it clears additional flags and player status. Original `$A6D6..$A6E3` then clears committed **bit 2** and writes **`$00C8`** to `car+$2FA`. `$A6A2` calls `$A5F4` during release; `$A5F4` checks committed bit 2 and can seed signed vertical velocity `$FFFFB000` before its own timed continuation. These source paths are distinct from route selection.

**Pass 58 gap:** the live host diverts committed cars to `HostAdvanceCommittedPitBox` *before* the native normal update. It runs the original quarter-step and snap but not the retail `$A36C → $A53E → $A640 → $A6D6` chain. It waits for a **second** `P`, then `HostReleaseCommittedPit` clears bits 2/7, reseeds `$2FA` with **`$0190`** (not native `$00C8`) and attempts to recover the A/B descriptor by one bounded call to `Original_A3A2_CPUGeneratedControl` on the current `$18EC` cadence. It does **not** refuel, repair, execute the native pit-crew task, or reproduce the full exit/orientation state. Consequently earlier bounded Pass 34/35 release successes do **not** prove this newer combined runtime can leave the pits reliably. The user's current “cannot yet exit” observation is consistent with the documented missing native chain; no specific failure instruction has been measured yet.

**Important release distinction:** clearing bit 2 is not identical to rejoining Route A/B. After service, inspect the retained initial `$2EE` route candidate, live `$2F2` descriptor, and `$2FC/$300` target pointers on the *subsequent* native acquisition cadence before declaring departure complete. The source proves `$A6D6` clears bit 2 and sets the countdown, but does not establish that **it alone** changes the route descriptor.

### Event task ownership needed for real servicing

At `$C780`, retail calls `$C790`, then copies the spawning car's projected `+$216.w/+$218.w` into the returned child task. `$C790` preserves the entry pointer in `A0`, calls the `$C7BE` allocation wrapper and, on failure, yields via `$CD0C` before retrying. `$C7BE` requests **`$244` bytes** through the existing original task allocator. `$C790` itself does **not** copy car screen coordinates. Spawn sites separately attach their owner `MOVE.L A5,$0232(A0)`. These are original task/coroutine allocations, not synchronous calls to a graphics procedure. The sound, renderer, original event scheduler and task retirement remain nontrivial dependencies.

Native pit crew `$A648` loads entry **`$B1A8`**, calls **`$C790`** (no screen-copy wrapper), and links the spawned task to the car. `$B1A8` uses `car+$2EA` pit record geometry, `pit+$14` side, and original descriptor `$42C4` for **resource `$05`**. Its presence in source does not mean crew animation or servicing currently renders in the standalone build.

## 3. Graphics/effect events — new code-proven producer links

| Retail emitter / source | Entry scheduled or selected | Original frame descriptor | Established resource | What can now be said |
|---|---|---|---|---|
| `$ACA8` impact cooldown/event path; `$ACAE` LEA | `$B4A0`; allocates at `$C780` | `$42A0` at `$B4B4` | **`$06` 64-frame debris/impact** | **Original source-proven producer**; not wall-exclusive. |
| `$A99E` original boost/turbo-use action; `$A9A0` LEA | `$B520`; allocates at `$C780` | `$42D0` selected at `$B520` | **`$07` 11-frame smoke effect** | Original *turbo* event uses this bank; old damaged-smoke-only wording is incomplete. |
| `$AFA4` from rough Surface wheel response | `$B4F0`; allocates at `$C780` | `$4288` selected at `$B4FE` | **`$09` 56-frame grass/gravel spray** | Source connects genuine rough-contact state to spray effect. |
| `$AC44` in exhausted-damage path | `$B3EA`; allocates at `$C780` | `$4294` at `$B3EA` | **`$0A` 33-frame fire** | Fire producer identified; not live in host. |
| `$AC38` in exhausted-damage path | `$B534`; allocates at `$C780` | `$42B8` at `$B534` | **`$0B` 26-frame out-of-fuel overlay** | Source proves event entry selection; visual/condition interaction still needs scheduler analysis. |
| `$ACF6` in shared warning routine `$ACE4` | `$B33E`; allocates at `$C780` | `$427C` at `$B38C` | **`$08` PIT-board attendant** | This is an attendant event; do not confuse with HUD notices resource `$0E`. |
| `$A648` service entry | `$B1A8`; allocates at `$C790` | `$42C4` at `$B1E0` | **`$05` pit crew** | Pit crew spawn and pit geometry are source-linked. |

**Specific `$06` closure:** `$ACA8` first checks `car+$2D6` (event cooldown) and only on the qualifying branch does `LEA $B4A0(PC),A0; BSR.W $C780; MOVE.L A5,$232(A0); MOVE.W #$0050,car+$2D6`. The event `$B4A0` assigns `MOVE.L #$000042A0,event+$21A`, which is the known resource `$06` descriptor. The impact routine `$ACA8` is reached by the native wall-contact path and also the opponent-collision continuation, so **“debris when hitting a wall” is plausible but too narrow**; which collisions generate visible debris depends on event gating and runtime rendering. No guessed particle spawn formula is introduced.

**Important `$07` correction:** the original `$A99E` action saves a register, creates event task `$B520` by calling `$C780`, links its owner at task `+$232`, and sets a short-lived boost timer `car+$314=$000A`. Because this is the original turbo-use input path, an exclusive “damaged car smoke” interpretation would mislead future extraction. The frame bank remains correctly identified as `$07`, but its **turbo-use producer is now proved**. Other usages remain possible until indirect consumers are exhausted.

**Original `$09` contact gating:** after non-road-wheel response, the tail at `$AF8C..$AFB3` checks speed and committed-pit bit 2, writes vertical movement and creates `$B4F0` via `$C780`. This is a *real* visual-effect event coupled to the retail Surface routine, not merely an art catalogue entry. The Pass 58 core returns before this callback, so a live `$09` spray is not yet asserted.

**Graphics still requiring bounded closure:** resource `$38` alternate 40-frame groups are not yet proven shake frames; PIT notice-board resource `$0E` has a confirmed 6-frame descriptor at `$4390` but its service/status HUD consumer remains unintegrated; `$0C` companion overlay selector exists at `$B52A` but its independent entry producer was not established in this scan; fire/smoke/crew/debris compositing and event lifetimes require the original renderer/scheduler. No evidence yet that a frame descriptor alone equals a working animation.

## 4. Differences between native sequence and current host (do not hide these)

| Dimension | Source-proven native path | Pass 58 candidate boundary |
|---|---|---|
| Pickup Y band | `$A33A..$A361` instructions; car bit 1 | Transcribed in `HostFeedOneRaceControl`; not original branch body. |
| Demand production | `$ACE4` warning event sets bit 7 | Deferred callback for fuel warning; `P` injects bit 7 for yellow. |
| Approach target | `$A3A2..$A3D9` genuine bit 7/bit 1/X gates | Original CPU control executes with host-prepared projection/flags. |
| Commitment | `$A9D2..$AA19` with native cooldown/speed/bit 0 bypass | Original routine is called; host observes commitment. |
| Inside-box movement | `$A53E..$A59F` full flow, update/yield | Native quarter-step/snap invoked under host timing. |
| Service/refuel | `$A640..$A6A7` and `A6A8` refill loop; task `$B1A8` | Absent; no fuel or damage restored. |
| Release | `$A6D6` clears bit 2, sets `$2FA=$00C8`; `$A5F4` included in service close | `HostReleaseCommittedPit` clears bits 2/7 on second `P`, sets `$2FA=$0190`. |
| Route rejoin | Original `$A3A2/A4FE` and per-car timer/cadence | Re-entry attempted from host with retained A/B candidate, not guaranteed. |
| Visual effects | `$C780/$C790` allocate real `$244` event tasks | Deferred / no matching retail scheduler or effect render. |

These are **verified implementation differences**, not proposed physics changes. Future test passes should replace the bounded adaptations with original execution where all dependencies are available, and must label any remaining host bridge explicitly.

## 5. Future pass preparation — implementation contracts, not a second backlog

**Contract P59: observe the original pit lifecycle without altering it.** Add state-transition counters/traces for vertical-band flag, bit 7 demand, route C, commitment bit 2, quarter-step completion, original service `+$36` changes, fuel/damage before/after, release bit 2 and A/B target reacquisition. Distinguish whether the car failed to *service*, *release*, *select A/B*, or *depart physically*. Avoid declaring all four as one `PIT PASS`. No fabricated refill, no auto-warp. Test harness should preserve Pass 58 fuel physics while source status remains pending.

**Contract P60: native pit service and exit.** Admit the genuine `$B1A8` crew task at the `$A640` boundary with the original `$C790/$C7BE` semantics, preserve `$A53E` arrival result, then run native refill/repair iterations and `$A6D6` release. Only replace scheduler/OS hardware boundaries as explicit adapters. Track exact `+$2FA` native cooldown versus prior host `$0190`. Include snapshot of A/B/C route and target pointers on subsequent updates.

**Contract P61: original effect-event admission.** Introduce original `$C780` and bounded `$244` event-task ownership; enable one source-proven producer at a time, first `$ACA8->$B4A0->$06` debris, then `$AFA4->$B4F0->$09` surface spray, then `$A99E->$B520->$07` turbo smoke. Audit event lifetimes and thread yield before rendering. Preserve both wall and opponent collision physics.

**Contract P62: presentation parity.** Once native events can be admitted and retired, connect original PIT attendant/crew, `$0E` warning HUD, fire `$0A`, fuel `$0B/$0C` and `$38` special car frames **only** with original source selection conditions. Frame maps alone are not substitute state logic.

Specific open questions belong solely in [[Further Investigation]]; this page records the above **source dependency contracts**, not an alternate issue tracker.

## 6. Verification/provenance

Original main program came from public `whdload/data/Disk.1` using the repo's existing `app/indyheat.js` File Imploder decoder; original runtime address = decompressed image offset + `$1000`. The attached slice manifest gives original *start-inclusive/end-exclusive* addresses and SHA256 hashes. The `Original_A3A2`, `Original_ACA8`, and `Original_A6D6` slices were recovered from already accepted/original-code fixtures; the additional short source regions were retrieved by original runtime address and checked for exact lengths. These are **reference bytes, not complete runnable `.s` routines**. The earlier source research ZIP retains other slices already extracted and should be preserved instead of being recopied wholesale.

**Runtime acceptance remains authoritative.** This documentation neither changes the Pass 58 executable nor claims restored pit exit, damage animations or successful post-depletion racing.
