# Stage 3B Pass 38 — car-local control dispatch versus host-first

Candidate, 11 October 2026. P37 accepted on owner Amiga for P→C→pit→P→A/B, `$RC=0`. J compared full `$A3A2` against original `$A4FE/$C878/$A412` leaves, with *no significant jitter difference*, and an occasional pit-box sprite not aligned to the pit.

## Proven source-order problem in the harness

Retail calls `$A2F4 -> $A336` **inside each car task**, then `$A2F8 -> $A6FE`, whose full update branch starts `$A70C -> $A854`, `$A710 -> $A87E`, `$A714 -> $AA5A`, `$A718 -> $AAB0`. See `Live Race Memory and Vehicle Contexts.md`, Stage 2.

Previous P37 host called `HostFeedFourRaceControls` for **all four** car contexts before resuming **any** car coroutine via `$CD0C`. Although the original `$A3A2`, `$A4FE`, `$B0C0`, `$C878` and `$A412` bytes were retained, this scheduler call order was NOT retail-equivalent.

## P38 exact change and two-mode comparison

- **Default J-off:** the existing original `$A3A2` wrapper is called from `TaskRound` in the *current* live car coroutine immediately before `$A854 -> $A87E -> $AA5A -> $AAB0`. Its complete `$A3A2` instruction slice is unchanged.
- **J-on:** the prior pre-batched `HostFeedFourRaceControls` path is restored for comparison. The same full `$A3A2` is used; the obsolete P37 isolated-steering alternative is removed.
- J does NOT change original C878/A412 steering maths, tyre threshold, heading integrator, route selection, `$18EC` epoch advancement or pit-state handling.
- The comparison counters still measure 100 yellow-road CPU calls in each order and require a J switch. A PASS does not assert a subjective jitter cure.
- Fixture bytes and original route/physics instruction slices are carried forward unchanged.

## Outstanding original-game extraction

The host task body still substitutes for original `$A336` dispatch; the full `$A6FE` conditional update and `$A82A/$A7D2/$AB56/$AB68` helpers have not been transplanted. `$ACD8` is a bounded no-op in live operation (not an extracted coasting law). Scheduler-level original interrupt cadence is not reproduced; WaitTOF/host timing only imitates a fixed epoch. Original pit crew service/heading alignment, collision physics, surface map and control input producer remain future extraction targets.

This pass resolves one ordering mismatch and tests its impact. Do not interpret differing visual speed after pressing J as automatic proof of a new turn cooldown. Original code provenance is explicit.
