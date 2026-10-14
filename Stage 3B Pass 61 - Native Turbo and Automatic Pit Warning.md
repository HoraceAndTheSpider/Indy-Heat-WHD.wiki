# Stage 3B Pass 61 — Native Turbo and Automatic Pit Warning

**14 October 2026.** **Accepted on Amiga, `RC=0`.** The owner accepted Pass 60 with `RC=0`, including `P60 PIT: retail A4FE targets changed`, original vertical collision kick, native fuel/repair and cooldown release. All previous P60 PASS diagnostics are retained; no independent PC test proves Amiga gameplay acceptance.

## Purpose and scope

Pass 60 had functional pit servicing but the real game still never automatically requested a stop when fuel became low. Original `$A43E` also generated Turbo marker requests, yet the temporary input adapter discarded bit 0 and `$A99E` was still stubbed. Pass 61 connects these **existing original production-to-consumer routes** rather than adjusting CPU speed, steering, vehicle collision impulses or damage maths. It also provides a bounded original event-admission I/O boundary. The original graphics/audio coroutine lifecycle and the full `$A98C` continuation are **not** claimed complete.

## New original 68000 ranges — active source and exact verification

| Original runtime span | Exact bytes | Connected purpose | Reconnection boundary |
|---|---:|---|---|
| `$A99E..$A9D1` | 52 | Native Turbo-use routine: stock decrement, temporary cap `$0190`, `$310` timer `$002D`, `$314` state `$000A`, original caller register handling | Original `$C780` event entry and external `$AC58` audio service relocated to explicit adapters; original field instructions unchanged |
| `$ACE4..$AD0D` | 42 | Native low-fuel/pit warning: `$2FA` gate, request bit 7, original event producer, `player+$36=1` | Calls native `$C780` spawn wrapper; external graphics event not executed |
| `$C780..$C78F` | 16 | Native event spawn wrapper: child creation call, projected car X/Y copied to child `+$216/+$218` | Original `$C790/$C7BE` allocator replaced at this boundary by four fixed `$244` child records |
| `$B520..$B54F` | 48 | Exact original Turbo/smoke event entry data retained for source lookup | Original instructions/data retained **but not executed** as an event coroutine |

The **active source** above totals 110 original bytes (52+42+16), plus 48 source bytes retained but not scheduled. Original byte parity is checked by `tests/build_pass61.py` against four fixtures. For `$A99E`, only the four `LEA/BSR.W` PC displacement operands are permitted to differ from original bytes; for `$ACE4`, only two `LEA/BSR.W` displacement operands. The first 16 bytes of `$C780` are exact. `$B520..$B54F` is byte-exact as stored, and is intentionally not treated as an executable renderer. External callbacks use explicit relocation labels instead of copying retail absolute memory addresses.

## Live flow and original state semantics

**AI Turbo:** Original `$A43E` continues to detect the authored high-bit waypoint marker and to set `car+$2E1` bit 0 under the original car-specific `$312` cooldown. The standalone control mailbox now transfers `$008B` (previously `$008A`), preserving that source-generated bit without changing the relative turn or throttle bits. `$A8A0` checks original `player+$34` stock, throttle and bit-0 rising edge, then runs original `$A99E`. This decrements actual per-player stock and applies the original cap/timers. For this **standalone test fixture only**, player stock is initially supplied as **2 Turbo charges per car**; retail upgrade/purchase initialisation remains to be extracted. Yellow remains governed by its original shorter `$A4E8` opportunity timer rather than an invented difficulty multiplier.

**Temporary `$A98C` boundary:** The exact retail maintenance instructions have not yet been incorporated. After an original boost begins, a small host cadence adapter advances the `$310` countdown and, at zero, invokes the **existing original `$ACD8` cap restore**. It does not invent a substitute acceleration coefficient. While active, `$A8A0` follows its original boost-active control branch. This is explicitly incomplete Turbo lifecycle parity and is a priority for source extraction; do not call the complete boosted dynamics proven. The F field-service test override is prevented from wiping an active boost ceiling.

**Automatic low-fuel demand:** Original `$A7D2` threshold call now reaches original `$ACE4` (with a live-mode guard excluding isolated preflight), rather than returning from a fake warning no-op. The original countdown gate, bit-7 request and `player+$36=1` now execute. CPU route `$A3A2` may select C under this request; subsequent original `$A9D2` pickup and original `$A6A8/$A6D6` servicing still apply. The existing test host service/exit adapter has been extended to **all four vehicles** rather than refusing any committed car that is not manually requested yellow. A separate automatic-release I/O boundary avoids restoring yellow's saved manual player data to another car. The final route reacquisition, bit-7 cleanup and absence of original `$A640` crew coroutine remain host-bounded.

**Original event wrapper:** `$C780` copies the original projected positions into child records. The temporary child allocation supplies one independent `$244`-byte record per car indexed by original `car+$278` and retains the original scheduled entry pointer and parent association `child+$232`. It does **not** run `$C790` yield/retry, `$CD18` retirement, `$B520` smoke presentation, `$B33E` warning graphics or Amiga sound. No sprite/effect is claimed visible. The original child source may emit an event but is not yet an authentic coroutine lifecycle. The event record may be reused by later emissions for its owner car; this is an admitted harness limitation.

## Accepted baseline — user report for Pass 60

Owner confirmed `RC=0` on 14 October 2026 and reported working pit behaviour, with original vertical collision impulse exercised. Reported statuses were: PASS target progression; PIT A4FE targets changed; INPUT OK; EDGE untested; Surface/non-road/four-car samples; rough contact and speed loss; wall recovery and original rebound; **original vertical kick**; collision and damage reserve reduction; CAP and RESET unobserved; running counters and condition changed; MPG low and fuel empty reached; RNG unexercised; elevation, recovery and lap change observed; initial A/B retained; CPU handling active; no preferred-route conflict swap observed; F field service used; native pit refill active; native cooldown released. **No individual absence here proves a failed missing feature.** The owner's concern about progress after 60 passes and about collisions not visibly separating cars remains valid; Pass 61 does not alter accepted collision arithmetic or claim that missing translation is fixed.

## Testing on real Amiga

Copy `tests/Stage_3b_Pass61` and `tests/resource_39.bin` to the same directory. Run `Stage_3b_Pass61`; close with RMB, then `Echo $RC`. Existing `T` red manual input, `P` yellow optional pit request and `F` original per-car refill test aid remain. With **F off**, run long enough to see low fuel and eventual native warning; ordinary CPU cars should be able to request/approach servicing without `P` when the original conditions are met. Press F later if desired to keep a long-running race alive, noting F is a non-retail test override. Turbo can happen through original waypoint markers; not observing it on one short run does not mean a failed test. No event sprites should be expected yet.

Additional exact-width CLI result lines:

```text
Stage 3B P61 WARN: native pit request produced
Stage 3B P61 TURBO: original boost activated
Stage 3B P61 EVENT: original emitter admitted
```

Each has a corresponding `no ... sampled (optional)` result. They record original calls and events **not full rendered effects**. Report all P60 inherited diagnostics and `Echo $RC`. If the HUNK fails or a previously accepted diagnostic regresses, fix that exact failure before broadening another pass.

## Next source-first integration target

Prefer a **larger connected event/scheduler module** instead of another single-field diagnostic: extract the original `$C790/$C7BE` `$244`-byte task admission, original scheduled entry execution/retirement and original `$A640` pit crew lifecycle, then `B520` Turbo smoke and `$B4A0` collision debris, maintaining original timing and presentation fields. Separately close original `$A98C` and original end-of-service `$A5F4/A6E4` before claiming full Turbo/pit parity. No host-created bounce, steering fix or Turbo physics substitute should be added.

## Owner acceptance on 14 October 2026 (supersedes historical candidate heading)

Owner reported `RC=0` with active native Turbo activation, original low-fuel warning/event admission, cars switching A/B to Route C for pit service then returning to the circuit. Natural A↔B opponent-preference switching was not visually confirmed. Some cars pitted approximately every other lap; do not change original fuel maths without a reproduced source-based discrepancy. No original HUD bars, Turbo smoke or sound were shown, so the diagnostic confirms native event and stock changes rather than visible effects. The attached Pass 61 file remains the accepted baseline for Pass 62; see [[Stage 3B Pass 62 - Original Damage Events and Live Gauges]].
