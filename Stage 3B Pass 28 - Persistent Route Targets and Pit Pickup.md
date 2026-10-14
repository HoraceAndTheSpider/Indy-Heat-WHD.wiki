# Stage 3B Pass 28 — persistent route targets and original pit pickup integration

**11 October 2026. Corrected native Amiga candidate, revision 3, not yet accepted.**

## Corrected candidate handover

The first P28 candidate was rejected after the owner observed a printed PASS
with `$RC=10`. The corrected candidate makes the result gate explicit: a
clean close returns `$RC=0` only after a delivered P key event and a real
active-route transition. A close without those events prints FAIL and returns
non-zero. Revision 3 also restores preflight startup compatibility by
accepting Illinois A/B's 46-record descriptor and legitimate Route C's
45-record descriptor.

The P bridge now supplies the original `$A3A2` service-state prerequisite
(`player+$26.w == 13`) for the yellow car, then lets original
`$A3A2..$A43D -> $A4FE/$B0C0` select and acquire Route C. It does not write
`car+$2F2` as a substitute for that original transition. On release it
restores the player's prior `$26` value and lets the same original path
rejoin the selected A/B route. Transition diagnostics are counted only after
`car+$2F2` actually changes.

The pickup-band bridge also rejects projected Y values below
`race+$2E`; the original 30-pixel upper-bound test is not allowed to classify
negative relative Y as inside the pickup band. Persistent linked-target
steering remains the original `$C878/$A412` path, and the bounded host
arrival threshold remains the only host-owned waypoint adapter.

The live failure boundary is now explicit. Calls from the original steering
consumer into the still-unextracted `$A99E/$A98C` nested service closure are
counted as host-service seams and return to the original `$AA5A/$AAB0` path in
the live display adapter. They remain hard failures in the bounded preflight
tests, so this does not claim that turbo stock or countdown servicing has been
extracted. A live scheduler failure and a native car-render failure now print
different failure lines, and the P-delivery/route-transition diagnostic is
printed even after a live-loop failure. Preflight route admission accepts the
established Illinois A/B count of 46 and Route C's legitimate count of 45;
Route C is therefore not rejected as malformed before the display opens.

The complete original sections exercised by this candidate are the scheduler
and car tasks, `$A1B6..$A1DF`, `$A3A2..$A43D`, `$A4E8..$A53D`, `$B0C0..$B105`,
`$C878..$C8D1` plus its `$400`-byte direction table, `$A87E..$A98B`,
`$AA5A..$AB21`, `$B042..$B065`, `$AB22..$AB55`, `$481C..$489D` and
`$B79C..$B7AD`. Host adapters remain Intuition/graphics/file I/O, fixed
update pacing, visual resource loading, the bounded waypoint-arrival check,
the P diagnostic input and the limited cleanup/finish seams.

## Owner runtime authority

Pass 27 was confirmed on Amiga:

```text
Stage 3B P27 PASS: original CPU route selection and pit switch.
0
```

The owner additionally reported ongoing erratic car steering/rotation; the yellow car no longer becoming trapped, but pressing **P** did not visibly enter the pits. **Route C is genuinely part of the service path**, including subsequent pit commitment, servicing and return to A/B. Its normal lap-chain and branches must be preserved rather than globally prohibited. The original source/Wiki make clear that route selection and pit pickup are separate conditions.

## Specific Pass 27 live-adapter defects

1. `HostFeedOneRaceControl` called original `$A3A2→$A4FE/$B0C0` **every live update**. That reacquired the nearest graph waypoint continuously, even while following a valid target. In a dense or branching area, the target could change abruptly and the CPU heading legitimately snapped to match. The live adapter was also advancing the linked graph target independently at ±8 world units, introducing further discontinuities. This is a host-integration issue, not evidence of a broken original `$C878` direction lookup or `$38` rotation decode.
2. Original A3A2 pit steering consults `car+$216.w` (projected X) and `car+$2DE` **bit 1** (vertical pickup band). Pass 27 updated `+$218` only in the sprite renderer, never updated `+$216` and did not produce pickup bit 1. Its **P** request set bit 7 but could not reach the proper original X/Y approach gate. Choosing the Route C descriptor alone does not execute a pit service.

## Pass 28 integration

All accepted Pass 1–27 bounded preflight tests, four original cooperative tasks, `$AA5A/$AAB0/$B042` speed/physics, original `$C878` direction and `$A412` steering, resource `$38` car graphics, `$3A` foreground masking, display and mouse behaviour remain present.

The live adapter now:

- Uses the original `$B082` projection **before AI steering** each update to populate `car+$216` and `car+$218`.
- Computes the existing retail pickup Y-band test `race+$2E <= projectedY < race+$2E+30` and sets `car+$2DE` bit 1 accordingly. This **host bridge** implements the documented original condition while the full retail producer remains to be integrated.
- Requests service for yellow only when **P** is toggled on, setting original `car+$2DE` bit 7 and selecting the genuine race `$18` Route C descriptor.
- Executes original `$A3A2..$A43D`, including `$A4FE/$B0C0` route acquisition, when the requested A/B/C descriptor changes; thereafter maintains the linked waypoint pointer until actually reached. Other ticks use exact original `$C878→$A412` steering against that target. When the bounded arrival adapter advances a signed link, it mirrors the original `$A4FE` progress publication into both the car-local progress byte and associated `player+$63`; leaving the latter stale could make the next route/state decision turn back toward a previous branch. The temporary host arrival threshold narrows from ±8 to ±4 world units; neither value is claimed as retail parity.
- When service requested and inside the original vertical and horizontal pickup rectangle (`abs(screenX-centreX) < race+$30`), executes `$A3A2` **every update**, allowing the original **pit-box X / `race+$60` pit approach Y** steering branch to operate.
- Exposes post-exit console diagnostics for no P key event, request with no C transition, C route request without pit pickup reached, or confirmed use of the original pit-approach branch. This is intentionally CLI-only; diagnostic route overlays are not restored to the display.

Note the live adapter still sets the per-car service-request bit and vertical pickup-band flag. The original game's full fuel/damage *producer*, pit-entry timer/state, speed-and-position commitment, repair/crew and normal route rejoin remain to be transplanted. A yellow car following Route C but not yet reaching the pickup is **not** an error by itself. P is a toggleable service request, not instant service.

## Amiga visual acceptance

Run `Stage_3b_Pass28` with the previously accepted `resource_39.bin` present in the working directory. Test ordinary four-car movement, look particularly for more stable turns (no frequent wrong-heading flips), press **P** while viewing the window, allow time for yellow to approach pits, press **P** to release if appropriate, right-click to exit. Check `$RC=0`, the `Stage 3B P28 PASS` line and the *additional pit-status line*, reporting both. A pass message confirms prior tests and no fatal runtime exception; it does **not** independently certify visual steering or complete original pit servicing.

## Next integration boundary

The full retail `$A336` progression and `$AE10..$AE46` route switch/state interactions, `$A53E..$A59E` pit commitment and speed/service timers, pit crew servicing and return to normal A/B need integration. Prefer one functional milestone for the complete entry/service/exit path, not individual small code probes. Do not reinterpret legitimate Route C self-links as data errors or substitute a made-up pit loop.

The complete original game data is still sourced from the accepted Illinois fixtures; the 51,200-byte backdrop `$39` continues to be provided externally by the owner. Static opcode/byte-identity checks pass; **native Amiga execution is pending**.
