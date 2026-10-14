# Stage 3B Pass 27 — original A/B/C CPU route selection in live four-car test

**11 October 2026.** Candidate for owner Amiga testing; **NOT runtime-accepted** as of packaging. Owner accepted Pass 26 (`PASS`, `$RC=0`) but reported erratic heading changes and a yellow car apparently stuck at a pitlane terminus. The remaining diagnostic waypoint-line flicker is out of scope and not used in the Pass 27 live scene.

## Motivation and corrected diagnosis

Pass 26 deliberately seeded the third/yellow car on **Route C waypoint 43** as an earlier graph/signed-link smoke test, then carried that test state into continuous live racing. The adjacent Route C record 44 has a **zero/self relative link** in the original Illinois graph. Consequently, the yellow car did not have a normal A/B racing-route start. The source-level seed (old `SeedFour`) was a strong cause of the reported visual trap; this does not establish that the retail game would make that initial route choice.

**Crucially, A/B/C are descriptor identities, not simple main/main/pit track categories.** All three contain ordinary lap-chain nodes and appended branches. The original CPU logic deliberately selects the C descriptor in a status-dependent pit/service path. Do not globally ban Route C, remove its legitimate zero links, or rewrite the shipped Illinois graph to hide the problem.

## Larger original-code integration

Pass 27 retains all accepted Pass 26 graphical assets, per-car native scheduler, original speed/position/steering routines, original $38 car frames, exact $3A foreground mask, and standalone tests, but integrates two **complete contiguous original retail code sections**:

| Runtime address | Exact native section | Adaptation |
| --- | --- | --- |
| `$A1B6..$A1DF` | Original 42-byte **A/B candidate initialiser**: reads `player+$6C` and `race+$6C`, XOR/sign-tests, optionally swaps A0/A1 descriptors, writes car `+$2EE/+2F6` candidate and `+$2FC/+300` point fields. | Original bytes unchanged; synthetic `RTS` after end for host-call seam. |
| `$A3A2..$A43D` | Original CPU **drive, A/B/C selection, nearest waypoint, direction and steering**: `A3A2` sets drive bit, `A3DA..A3FA` chooses candidate A/B or C according to flags and player state, calls original A4FE/B0C0 waypoint acquisition, calls C878 direction, falls into A412 turn/drive gate. | Source bytes unchanged **except two 16-bit BSR displacement fields**, from `$A3FA->$A4FE` and `$A40E->$C878`. Existing original A412 contiguous. |

The original CPU service-route decision at `$A3DA..$A3FA` uses `car+$2DE` bit 7 and `player+$26.w` comparison to 13; when the corresponding original condition selects the race's third route descriptor, the original A4FE/B0C0 routines acquire the waypoint on **Route C**. The live host does not manufacture a replacement C-route lookup table or a fourth route.

### Live-only starting conditions

The existing Pass 26 smoke tests still use their original Route A/B/C test records and verify the original signed links. **Only after the bounded tests pass**, the host puts the four car contexts at spread-out on-graph test positions for a visible race, rather than retaining test waypoint 43 as a race start:

| Car/colour | Host test position world X,Y | Selected by original A1B6 |
| --- | --- | --- |
| 0 red | −63, −29 | A for Illinois sign polarity `$FFFFFFFF` |
| 1 grey/white | −43, +25 | B |
| 2 yellow | −96, −29 | A |
| 3 blue | −114, +45 | B |

The positions are diagnostic **staggered start locations**, not a claim to reproduce the retail formation grid. The host writes the selected player's Y-side grid discriminator, calls the original `$A1B6` routine, binds its primary descriptor and performs original `$A4FE/$B0C0` nearest-point acquisition; the initial heading is derived with original `$C878`, then converted to original `$272.w` fixed-point format. Thereafter, the control feed calls the original `$A3A2..$A43D` path for all four cars rather than hand-invoking `$C878` and `$A412` separately. All previously accepted bounded tests run unchanged before this live-only re-admission.

### Pit route request — demonstrable but not full pit servicing

The live diagnostic accepts **Amiga RAWKEY P** (key-down `$19`). Pressing **P** sets a host-owned service-request bit for the **yellow car only**, supplying the appropriate original car-state bit for `$A3A2` to choose the race's Route C descriptor. Pressing P again releases that request so the normal A/B selection is restored on the next eligible original waypoint-acquisition cadence.

This is a functional **test of the original CPU route-selection branch**, not a reproduction of fuel/damage detection, full pit approach or commitment, active pit crew, service times or completed pit exit. P26's host ±7-world-unit waypoint arrival remains for ordinary target advances and is not yet original retail path-progression semantics; the original route selector may override a target when original cadence permits. No claim of fully corrected AI or exact retail handling is made without owner visual testing.

## Testing on Amiga

Place `Stage_3b_Pass27` alongside your original 51,200-byte `resource_39.bin`, or supply that file in the current working directory as in previous passes. The ZIP includes the original `$3A` foreground fixture, normal `$38` car frames and all other code/test data; it **does not contain** the user-held 51,200-byte backdrop, which remains external. No source-file changes to the original WHDLoad code are required.

1. Run `Stage_3b_Pass27`; confirm four cars appear at different points on Illinois and move without an immediate forced yellow pitlane loop. Check rotations/route choices closely: native build verification cannot confirm behaviour.
2. Press **P** once to request Route C for yellow; later press **P** again to release it to normal A/B. Watch for the transition. Runtime C handling is bounded and should **not** be interpreted as full pit servicing.
3. LMB keeps the accepted red-car foreground-mask display-position toggle; RMB exits. Check `echo $RC` for **0** and `Stage 3B P27 PASS: original CPU route selection and pit switch.`
4. A `PASS/$RC=0` with strange routing is still a **behavioural defect to report** separately, just as in Pass 26; actual motion and original-state correctness require owner observation.

## Remaining integration

Original per-car A3A2 CPU intent/selection now executes, but the live module is not yet the retail engine's complete A336 dispatcher, its full A43E..A4E7 waypoint progression and AE10..AE46 route-switching lifecycle, original A53E/A55E pit-entry/servicing state machine, retail collision handling, fuel/damage and race management. Its host Intuition graphics layer is still a temporary adapter. These remain future **functional** integration work, preferably grouped in meaningful passes rather than isolated instruction tests.

Do not repeat settled Disk.1 extraction, $38 frame decoding or A/B sign-polarity research. All included native displacements and original bytes are statically checked by `build_pass27.py`; **the owner's Amiga execution is the acceptance authority**.
