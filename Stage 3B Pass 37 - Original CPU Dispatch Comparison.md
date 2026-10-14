# Stage 3B Pass 37 — Original CPU dispatch comparison

**Candidate for Amiga test; Pass 36 accepted on Amiga.**

## Accepted P36 result

`PASS: native target progression`, `PIT: retail A4FE targets changes`, `$RC=0`.
P pit and P release worked, routes visibly plausible, but steering direction
corrections were *more jittery than in Pass 35*. The owner has accepted route
acquisition and pit functions but NOT retail steering parity.

## Purpose

Isolate the steering jitter while preserving the accepted complete original
`$A3A2` route/turn decision, original `$A4FE` (cadence-gated nearest-linked
target), `$B0C0` route scan, `$C878` direction LUT and `$A412` heading law.

**Default J-off = unchanged P36:** `$A3A2->$A4FE->$B0C0->$C878->$A412`,
then original `$A43E` and original `$A854/$A87E/$AA5A/$AAB0` movement.

**Diagnostic J-on = isolated ORIGINAL leaves:** host enters original `$A4FE`
against the already-active normal A/B descriptor to run the same `$18EC`
original cadence, then invokes original `$C878` and `$A412` with the same
`car+$300` linked target and real current position. This comparison replaces
*only the call graph*, not the physical equations, LUT, driving inputs or
waypoint writes. Any armed P servicing flag continues to use the full original
`$A3A2`, preserving Route C and the accepted service-admission path.

Both paths are deliberately selectable by J while the same cars and positions
remain in memory. The isolated mode is a **diagnostic host adapter**, not a
claim of retail call parity or a final fix. The original code bytes in fixtures
are unchanged. User visually compares direction correction in each mode.

## Pass gate

The pre-existing native P36 tests still apply. `$RC=0` additionally requires
J used and 100 yellow live-road CPU-control updates in both modes. The third
console line says whether that comparison actually ran. Report subjective
behaviour even if all three lines and `$RC=0` indicate PASS: P36 already proved
that passing route pointer checks cannot substitute for good steering.

## Still missing

Full original `$A336/$A6FE` dispatch; original `$ACD8` throttle-release and
coasting; collisions and surface/recovery integration; true input producers;
retail refuelling/repair/pit crew and release timer. No new native behaviour
is fabricated here. Next implementation depends on the comparison result.
