# Stage 3B Pass 42 — optional pit regression and packed Surface diagnostic

Candidate, 12 October 2026. Baseline: owner-tested P41 returned `Stage 3B P41 FAIL: pit release incomplete` even though `INPUT` and `EDGE` were reported; owner reports `$RC=0` and considers the old temporary edge guard too aggressive. P41 original steering left/right correction is retained.

## Original provenance (unchanged)

- `$A1B6..$A1DF` is the original initial A/B polarity assignment using `race+$6C.l` and signed starting Y. The 2+2 starting split is **not** replaced by an AI-skill choice; it prevents initial car overlap.
- `$A3A2`, `$A4FE`, `$B0C0`, `$C878`, `$A412` are the original route, target and steering instruction slices. P38 task-local order remains default.
- `$A38A..$A395`, `$A87E..$A98B` are the original external input consumer and throttle/rotation state path. `AA5A`, `AAB0` and `B042` remain exact retail movement/vector blocks.
- `$B082..$B0BF` provides original 16.16-world-to-screen projection.
- The Illinois Surface fixture (`4480` bytes) and original `$4296(A6)` map-pointer binding are unchanged.

## P42 host adaptation — no claim of retail contact physics

The P41 red-only boundary reverted 16.16 X/Y at a centre of X `<12` or `>=308`, Y `<12` or `>=244`. This rejected movement while the car was still well within the visible field. P42 reverts the original movement step only when projected *centre* is outside X `[0,319]`, Y `[0,255]`. There is still no invented steering, braking, friction or collision impulse.

`HostProbePackedSurface` performs **read-only** two-bit class sampling against the original Illinois packed map (40-byte rows, 112 rows; four horizontal 2-pixel cells per byte and 2-pixel vertical cells). It reads through the original `$4296(A6)` pointer and samples the projected centre after `$B082`, only for red manual mode and Y `0..223`. `SURF` reports whether the sample was taken and whether any sampled class differed from road class 1. Class extraction does **not** feed vehicle speed, heading, tyre contact, damage or collision state. The actual original surface/wheel contact routine still needs extraction. This narrow probe is intentionally separate from real gameplay physics.

## Test contract corrected

The user does not need to retest yellow pits on every unrelated pass. `PIT: not tested (optional)` is normal if `P` was never pressed. Once `P` is pressed, all existing yellow pit-entry/release/A/B checks are still enforced. Red pit servicing is not implemented; P continues to address yellow only. The manual-red input acceptance remains mandatory (T, throttle and movement), while actual edge contact and non-road Surface samples are diagnostic rather than $RC prerequisites.

The shell return code is captured in `visualExitCode` immediately after the live result is determined, before invoking the diagnostic DOS Output/Write path, so printing `FAIL` cannot subsequently change the CLI return code.

## Remaining boundaries

Still outstanding: original `$ACD8` coasting, contact-point-based surface lookup/friction, vehicle/object collision and physical screen guard, red pit servicing, and retail service closure. The host perimeter, visual background, resource initialisation and input mailbox are not presented as extracted game behaviour. Do not infer full surface integration from `SURF: packed non-road cells seen`.

## Amiga acceptance

Assemble `tests/Stage_3b_Pass42.s` in BarFly and run beside `resource_39.bin`. Press T, accelerate with Left Shift, steer with Left/Right, visit different surfaces and an edge. Right-click to exit; record PASS, PIT, INPUT, EDGE, SURF and `$RC`. `P` is optional for the established yellow-car regression. User's Amiga observation remains authoritative.
