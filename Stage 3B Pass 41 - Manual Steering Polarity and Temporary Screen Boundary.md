# Stage 3B Pass 41 — Manual steering polarity and temporary screen boundary

Candidate, 11 October 2026. Baseline: **user-accepted Pass 40**, with live
P40 PASS/PIT/INPUT and `$RC=0`; the red car accelerated and moved but the
left/right controls were observed to be reversed, and could leave the screen.

## Retail provenance retained unchanged

- Original `$A1B6..$A1DF`: initial **Route A/B polarity assignment** from
  `race+$6C.l` and grid Y sign remains byte-identical. The 2+2 starting
  arrangement must not be replaced by an AI skill allocation.
- Original `$A3A2`, `$A4FE`, `$B0C0`, `$C878`, `$A412` and task-local control
  ordering (accepted P38) continue governing CPU route/steer acquisition.
- Original `$A38A..$A395` samples the user-supplied control word through
  `player+$20`; original `$A87E/$A8A0` consumes rotation/throttle bits.
- Original `$AA5A/$AAB0`, including `$B042` heading-to-displacement vector
  and X/Y 16.16 integration, remain instruction-identical.
- Original `$B082..$B0BF` projects the car's 16.16 X/Y into screen coordinates.
- Existing pit-entry, position snap, A/B release/rejoin and link-progress
  tests retain their Pass 40 behaviour.

## New host-side adapters (not extracted retail code)

**Key translation polarity:** only the AmigaOS `IDCMP_RAWKEY` to original
control-word producer changed. The user's P40 live observation was that the
keys were reversed. Pass 41 maps cursor LEFT (`$4F`) to `$A8A0` bit 1 and
cursor RIGHT (`$4E`) to bit 3; Left Shift still supplies bit 7 throttle and
cursor Up supplies the currently bounded bit 0 turbo request. No new steering
maths or yaw cooldown has been introduced. The key mapping is a host adapter,
not a claim about the retail hardware key-to-joystick translation.

**Temporary manual-red screen guard:** just after unmodified `$AAB0` advances
world X/Y, the host projects its location with **original `$B082`**. If the
red manual car's projected centre would lie outside `[12,307]` X or `[12,243]`
Y, only the world X/Y from before that one tick are restored. Normal heading,
steering and speed calculations are left unchanged. The guard is intentionally
limited to manually driven red; it is NOT an AI, CPU, car-to-car, object or
surface collision replacement. A new `EDGE` diagnostic reports whether it was
triggered during the test. It is not a new RC=0 prerequisite.

## Remaining extraction boundary

The existing Illinois surface fixture is present but not integrated into
original contact/collision physics. `$ACD8` coasting, retail track surface
contact, car-to-car/object collisions, boost service and full pit repairs are
still not part of the standalone live loop. A screen guard is merely a test
safety aid and must be superseded by the original game path. Do not change
route selection or invent approximated friction/collision behaviour to match
the guard.

## Amiga verification

Use `tests/Stage_3b_Pass41.s` in BarFly. Run the executable with
`resource_39.bin`. Press **T** for the red car, **Left Shift** for acceleration,
**Left/Right** to verify corrected rotation. Drive towards the screen boundary
and make sure the `EDGE` line confirms at least one contact and the car stays
visible. Press **P** to enter the pits and **P** again to depart; exit with the
right mouse button. Record the four status lines and `$RC`.

Static build tests verify the original A/B initial polarity bytes and routine
slices are intact. Runtime behaviour is accepted only after the owner's Amiga
test.
