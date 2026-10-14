# Stage 3B Pass 35 — Cadence-aligned A/B route target rejoin

**11 October 2026 — candidate for native Amiga testing.**

## Owner's Pass 34 observation

Real Amiga printed `PASS: A/B rejoin and departure`, `PIT: released, A/B rejoined and moving`, `RC=0`. P to enter and second P to depart worked, but the yellow car visibly circled at the end of the pitlane as though following Route C. Direction correction remains erratic. **Pass 34's bounded release/departure test is mechanically passed, but a sustained A/B rejoin is not accepted.**

## Concrete source issue and change

Original `$A4FE` always records the chosen route descriptor at `car+$2F2`, but its **nearest-node `$B0C0` acquisition and `$2FC/$300` linked-target publication happen only when `($18EC & 3) == car+$278`**. Pass 34's `HostReleaseCommittedPit` called original `$A3A2` once, at arbitrary host time; if the A4FE per-car cadence did not match, `car+$2F2` could become Route A/B while the steering still followed a stale Route C `$300` target. Its PASS check only required descriptor identity and *any* motion away from the pit box, so this failure would score `$RC=0`.

Pass 35 holds the pit-box state until the **already-original** car cadence matches. It then calls the same original `$A3A2->$A4FE->$B0C0` logic, so the original A/B descriptor and the native linked waypoint pointers are acquired together, without forcing a route pointer, manually choosing a target, changing heading, smoothing or replacing physics. The accepted pit-entry and box quarter-step remain unchanged.

## Stronger acceptance

Require first P, original Route C/pickup/commitment/box, second P, original A/B transition and real departure **plus at least four subsequent **non-self-link** signed A/B waypoint-link arrivals and 100 yellow live racing ticks** with no observed reversion away from the stored original A/B descriptor. These extra conditions are diagnostic only, not steering/physics changes. `$RC=0` no longer means one-frame A/B descriptor identity.

Run `tests/Stage_3b_Pass35` with `resource_39.bin` alongside; press P, wait for box, P, allow car to run over several waypoints, right-click, report two lines and `$RC`. The user can alternatively compile the full `tests/Stage_3b_Pass35.s` with BarFly. If car still circles, the test should fail with a distinct progress message, focusing the next correction on the existing host-owned arrival threshold or a route-graph self-link rather than claiming success.

## Boundaries

This is a cadence/target consistency fix and stronger diagnostic, *not* original repair/refuel/crew integration. The existing `HostAdvanceOneNativeRouteLink` ±3 arrival window remains a host seam, and jitter has not been changed. Unmodified retail `$A3A2`, `$A4FE`, `$B0C0`, `$A9D2`, `$A55E`, `$A58A`, `$C878`, `$A412`, `$AA5A/$AAB0` slices remain byte exact. GitHub and Dropbox unchanged.
