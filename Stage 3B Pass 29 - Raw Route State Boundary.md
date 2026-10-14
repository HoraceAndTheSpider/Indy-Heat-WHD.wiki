# Stage 3B Pass 29 — raw route-state boundary

**11 October 2026. Native Amiga candidate, not yet accepted.**

## Pass 29 candidate handover

Pass 28 was rejected after the owner observed live car update/redraw failure,
erratic facing and a P event without a visible Route C transition. Pass 29 is
an explicit raw-extraction boundary candidate. It records P, but does not
write player+$26, car+$2DE or car+$2F2 from the host side. A clean close does
not claim PASS until an actual original service-state transition occurs.

The P bridge now only records the original Amiga raw-key event. The service
producer and route-state closure are intentionally left visible as missing
original dependencies instead of being replaced by a host-forced Route C
selection. Transition diagnostics are counted only after `car+$2F2` actually
changes.

The pickup-band bridge also rejects projected Y values below
`race+$2E`; the original 30-pixel upper-bound test is not allowed to classify
negative relative Y as inside the pickup band. Persistent linked-target
steering remains the original `$C878/$A412` path, and the bounded host
arrival threshold remains the only host-owned waypoint adapter.

The live failure boundary is explicit. Calls from the original steering
consumer into the still-unextracted `$A99E/$A98C` nested service closure are
counted as host-service seams and return to the original `$AA5A/$AAB0` path in
the live display adapter. No turbo/countdown extraction claim is made. A live
scheduler failure and a native car-render failure print different failure
lines, and the P-delivery/route-transition diagnostic is printed even after a
live-loop failure. Preflight route admission accepts Illinois A/B's 46-record
descriptor and legitimate Route C's 45-record descriptor.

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

## Pass 29 integration boundary

All accepted Pass 1–27 bounded preflight tests, four original cooperative tasks, `$AA5A/$AAB0/$B042` speed/physics, original `$C878` direction and `$A412` steering, resource `$38` car graphics, `$3A` foreground masking, display and mouse behaviour remain present.

The live adapter now:

- Uses the original `$B082` projection **before AI steering** each update to populate `car+$216` and `car+$218`.
- Computes the existing retail pickup Y-band test `race+$2E <= projectedY < race+$2E+30` and sets `car+$2DE` bit 1 accordingly. This **host bridge** implements the documented original condition while the full retail producer remains to be integrated.
- Observes P for the yellow car but does not set player service state, car request bits or active route pointers from the host.
- Retains original `$A3A2..$A43D`, `$A4FE/$B0C0` and `$C878→$A412` slices for the existing A/B route diagnostic. The bounded host arrival bridge remains explicitly provisional; full `$A43E..$A4E7` progression and `$AE10..$AE46` switching are not claimed.
- Exposes post-exit diagnostics for no P event, P with unchanged original state, an actual original route transition without pickup, or an actual original pickup-approach branch. This is intentionally CLI-only; diagnostic route overlays are not restored to the display.

The live adapter still supplies the documented projection and vertical pickup-band bridge for diagnostics, but does not convert P into a synthetic service request. The original game's fuel/damage *producer*, pit-entry timer/state, speed-and-position commitment, repair/crew and normal route rejoin remain to be transplanted. P is an observation request, not instant service.

## Amiga visual acceptance

Run `Stage_3b_Pass29` with the previously accepted `resource_39.bin` present in the working directory. Test ordinary four-car movement, record whether facing still changes erratically, press **P** while viewing the window, and right-click to exit. Report `$RC`, the main status line and the additional raw P/route-state diagnostic. Pass 29 is expected to remain non-zero until the original service producer and route-state closure are integrated.

## Next integration boundary

The full retail `$A336` progression and `$AE10..$AE46` route switch/state interactions, `$A53E..$A59E` pit commitment and speed/service timers, pit crew servicing and return to normal A/B need integration. Prefer one functional milestone for the complete entry/service/exit path, not individual small code probes. Do not reinterpret legitimate Route C self-links as data errors or substitute a made-up pit loop.

The complete original game data is still sourced from the accepted Illinois fixtures; the 51,200-byte backdrop `$39` continues to be provided externally by the owner. Static opcode/byte-identity checks pass; **native Amiga execution is pending**.
