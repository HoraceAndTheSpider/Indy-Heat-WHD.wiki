# Stage 3B Pass 39 — original external input source / four-car split

Candidate, 11 October 2026. Owner accepted P38 task-local timing as much smoother, P38 PASS/PIT/CTRL, RC=0. The current four original CPU tasks and pit entry/rejoin are retained.

## Original source provenance (no new driving algorithm)

- `$A1B6..$A1DF` exact original four-car starting A/B choice; `race+$6C.l` XOR car `+$6C.l` Y-sign selects A/B. **Never replace this with AI skill or a static route label**. P39 leaves `HostAdmitOneLiveRoute` and this exact extracted code alone. Original authoring polarity still controls staggered A/B starts that avoid early collision.
- `$A38A..$A395`: existing exact original `MOVEA.L car+$2E6,A4; MOVEA.L player+$20,A0; MOVE.W (A0),car+$2E0` external-input sampler. P39 measures real subsequent `car+$2E0` after that call.
- `$A87E..$A898` unchanged exact original dispatch and prior-word storage, leading to `$A916..$A98B` for external nibble-heading profile with `player+$65=0`; the 16-byte original `$A97C` heading lookup is unmodified.
- `$A4FE->$B0C0`: for manual RED car, same original route/nearest target acquisition in place of AI `$A3A2` generation, on the original `$18EC` cadence. `$A43E..$A491` original progress evaluator still runs.
- `$A854 -> $A87E -> $AA5A -> $AAB0`: full accepted task-local order retained in each coroutine.
- `$9BC4..$9C5A` original Amiga hardware joystick/CIA producer already documented in manifest §10, but deliberately not called from AmigaOS host. The host instead offers normal IDCMP RAWKEY events as an independent input producer which places only 16-bit original game control words in `player+$20`.

## Manual red acceptance

`T` toggles RED between accepted original CPU `$A3A2` control and an external keyboard-fed sample. Arrow key down/up events maintain a 4-bit direction nibble for original `$A916` input profile. Nibbles 1,2,4,8 index the unchanged `$A97C` table at the original `($20,PC,D0.W)` use site; zero follows the original no-direction braking path. No made-up steering angle, acceleration constant, or arrival radius is involved.

`P` twice still requests yellow pit/exit as accepted P38. P39 PASS requires this plus >=80 actual red `A38A` samples and >=24 nonzero nibble samples. It verifies *the chosen original control input path was exercised*; do not confuse this with controller timing or parity with original raw Amiga joystick registers. The old host-first `J` mode is removed; accepted P38 task-local ordering is fixed.

## Remaining edges

Preserve `$AB68` four-wheel collision/contact, `$A82A` speed-related helper, `$A7D2` player state, missing `$ACD8` coasting, original pit service/heading, and direct surface sampling as next original source extraction milestones. The test does not claim those behaviours are present.
