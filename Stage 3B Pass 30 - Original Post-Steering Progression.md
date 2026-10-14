# Stage 3B Pass 30 — original post-steering progression

**11 October 2026. Native Amiga candidate; owner acceptance pending.**

The owner clarified that `P28` in the latest runtime report was a copy/paste
typo for Pass 29. That run was visually unchanged, still had erratic facing,
and reported `P received, original state unchanged`. Pass 27 remains the last
accepted Amiga build. Version numbers advance for every changed deliverable,
even when an intervening candidate fails.

## Failure-line correction

Pass 29's close path set a nonzero return after an unmet route-state check,
then selected `FAIL: live car update/redraw` because the live failure code was
zero and at least one frame had elapsed. That diagnostic conflated a route
assertion with an actual scheduler/render failure. Pass 30 assigns explicit
failure code 3, which prints `FAIL: original route state absent`; codes 1 and
2 still represent live original-control and native-render failures.

The visual close path now requires a P event, an actual active-route change,
and entry into the original pit-approach steering branch before returning
`$RC=0`. It does **not** claim service commitment or repair completion.

## Extracted original-code change

The live host calls retail `$A43E..$A491` immediately after steering and
before feeding the already extracted `$A87E/$A8A0` input consumer. The
84-byte retail section retains its internal conditional branches, countdown
update, cadence call, opponent/waypoint comparisons and original progression
flow. The two outward `BSR.W` displacement fields are relocated:

- `$A458 → $A4E8`: original per-car cadence routine, already present.
- `$A48E → $AEBA`: bounded host opponent helper because the full original
  opponent/contact service is not extracted; each entry is counted.

The section's original fallthrough is an explicit relocated branch into
the already-extracted `$A492..$A4E7` waypoint/lap evaluator. The build script
compares the section against original `Disk.1` bytes, ignoring only those
two BSR displacement words and verifying their destinations. This verifies
structure and provenance, **not runtime behaviour**.

Pass 29's live host wrote `#4` to `car+$2DE.b` on every update. That cleared
all other retail state bits, including bit 7 before `$A3A2` could inspect it.
Pass 30 changes this to clearing only pickup-band bit 1 and setting the
existing live bit 2. The vertical pickup band remains a host-supplied bridge
using original `$B082` projection and `race+$2E`/30-pixel bounds.

Pass 29's host called `$A3A2` for a stable active route only after the car
entered the pickup rectangle. That ordering could never let an already-armed
service flag steer toward Route C on the approach. Pass 30 calls original
`$A3A2` whenever that flag is armed, records a descriptor change only if
`car+$2F2` actually changes, and counts the pickup-approach branch separately.
The host still does not write a Route C descriptor.

## Preserved engine and remaining host adapters

The accepted original scheduler/car-task execution, `$A1B6..$A1DF` A/B
initialisation, `$A3A2..$A43D` CPU route/direction/turn, `$A4E8..$A53D`
cadence/acquisition, `$C878..$C8D1` direction LUT and 1024-byte table,
`$A87E..$A98B` steering consumer, `$AA5A..$AB21` speed/movement,
`$B042..$B065` movement-vector lookup, `$B082..$B0BF` projection, resource
`$38` car frames, `$3A` masking and `$39` Illinois backdrop remain packaged.

Host-owned seams still include AmigaOS display/file setup, fixed pacing,
per-frame `$B082` projection and pickup-band publication, original-format
control mailbox adaptation, bounded ±4-world-unit waypoint arrival, `$AEBA`
opponent callback, `$A99E/$A98C` service callbacks and cleanup/finish
callbacks. The host arrival bridge still mutates `+$2FC/+$300` outside the
retail graph progression; inappropriate heading changes are therefore not
claimed fixed by this pass.

Critically, P only records the diagnostic key event. It does **not** create
an original service request. The original service-state producer, full
`$AE10..$AE46` route-switch interactions, `$A53E..$A59E` pit commitment,
actual servicing, and A/B rejoin are not extracted. A P event with unchanged
state should still return nonzero, and the PIT line should say so. Route C
must remain a legitimate lap/branch route, not be treated as a disposable
pit-only list.

## Amiga test

Run `tests/Stage_3b_Pass30` from `tests/`, with the enclosed 51,200-byte
`resource_39.bin` alongside it. Observe four-car movement and facing,
press P with the window focused, right-click to close, then capture both
status lines and `Echo $RC`. Distinguish a genuine live-control or native-
render failure from an unmet original route-state test. Do not advance the
accepted baseline without the owner's runtime result.
