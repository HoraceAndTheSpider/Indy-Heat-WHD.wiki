# Stage 3B Pass 43 — Native lap evaluation and four-car Surface/Recovery sampling

Baseline: Pass 42 accepted by the owner (all five status lines PASS, `$RC=0`).

## Native game routines and original provenance

- `$A1B6..$A1DF`: original `race+$6C.l` initial A/B route selection, unchanged. This preserves two-car start splits and prevents initial overlap. No skill-based assignment has been invented.
- `$A3A2 / $A4FE / $B0C0 / $A43E`: original CPU control, nearest route waypoint and post-steering progression remain within each original car coroutine (accepted P38 timing).
- `$A43E -> $A492..$A4E7`: existing original post-steering call into waypoint sequence/lap word (`car+$318.w`). The Pass 43 host now observes changes in this **existing** original result, without installing a synthetic lap-counter or modifying original lap arithmetic. As before, the original `$AA1C` finish/championship callback remains a bounded counting seam.
- `$AA5A / $AAB0`: original speed and movement, unchanged.
- `$B082`: original world-to-screen projection, used to classify points in the **actual** host-supplied packed map.
- `$4296(A6)` holds original Illinois Surface resource, 4480 bytes; `$429A(A6)` holds original 40x28 Recovery grid, 1120 bytes. Original resource bindings and data remain intact.

## Added adapter (not extracted physics)

`HostProbeFourCarFootprint` is called after AAB0 for every active original car task. It samples a five-point diagnostic screen-space footprint (centre and four diagonally displaced 4px points) against the two-bit packed Surface resource using the existing map reader; it also samples one 8x8 Recovery cell via +$429A. These are **host-side observers** and are **not** original `$AEF0` tyre/wheel positions, wheel contact, traction, damage, nor collision calculations. They never change speed, steering, game flags, position, or route pointers.

`visualDynamicABSwitches` observes genuine ordinary A-to-B or B-to-A descriptor changes from original `$A3A2`, excluding host P pit requests. The initial `race+$6C.l` route assignment is not changed, and no claim is made that the original AI must switch during a short test.

`visualLapBefore`, `visualLapTicks`, `visualLapChanges` count native `$A492` participation and existing `car+$318` changes. `SURF4` confirms 32+ four-car task samples. `REC` confirms native Recovery field reads; neither is falsely treated as successful physics integration.

## Acceptance and test

Run `Stage_3b_Pass43` with `resource_39.bin` beside it. Wait several seconds and right-click. `T` remains an optional manual-red test (Shift/left/right); `P` an optional yellow-pit regression. Once a test key is used its established acceptance contract remains. Report status lines, `$RC`, and driving observations.

## Unresolved extraction boundaries

- Genuine native `$A730->$AB68->$AEF0` four-wheel contact and collisions; `$AEF0->$AFCA/$B026` Surface/Recovery interactions are not implemented in this pass. Restoring these requires actual retail code/dependencies, not invented traction or turn cool-down.
- Original `$ACD8` no-throttle helper remains host no-op; original retail screen/contact boundary and pit refuel/release are not transplanted.
- The current test's viewport guard for manually driven red is host safety, not retail collision.
