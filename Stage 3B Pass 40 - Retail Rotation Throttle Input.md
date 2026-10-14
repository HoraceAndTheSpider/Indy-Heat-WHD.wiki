# Stage 3B Pass 40 -- original relative-steering controller

Candidate, 11 October 2026. User's P39 finding: red rotates but does not
accelerate. The initial P39 four-direction nibble was incorrectly used as
if the control mode were push-in-direction. Retail Indy Heat instead has
separate relative rotation, acceleration, and turbo controls.

## Extracted source provenance and regression boundary

- `$A38A..$A395`: exact retail sample from `player+$20.l` into `car+$2E0.w`.
- `$A87E..$A898`: exact original selector samples previous input into
  `car+$2E2` after consuming the current input.
- `$A8A0..$A915`: original relative-steer control profile, exact source
  instructions except the already-documented unsafe service relocations.
  Original bit 7 is positive acceleration demand, bit 1 adds handling step
  to heading, bit 3 subtracts it, and bit 0 edge requests boost.
- `$AA5A/$AAB0`: exact original physics/position calculation unmodified.
- P39 was feeding low-nibble direction bits into **profile A ($A8A0)**
  while erroneously documenting profile B. That explained steering with
  absent acceleration. P40 removes that erroneous mapping, not the source
  steering code.
- Host AmigaOS RAWKEY mapping: cursor Left/Right -> bits 3/1, cursor Up
  -> boost bit 0, Left Shift -> throttle bit 7; press/release tracked
  independently. No cardinal-heading or direction-based throttle.
- An input-bit acceptance proof also checks **actual changed car X/Y**
  after the original AAB0 update while acceleration is held. Passing
  key samples alone cannot produce a false PASS.
- Original `race+$6C.l` and `$A1B6` alternating A/B starting-route choice
  remain intact, as does P38 task-local sequencing and P34-P38 pit behaviour.

## Known incomplete original code

The original `$A99E` stock-consuming turbo routine is still a guarded seam,
so boost is not claimed working even though the input bit can be supplied.
The original coasting `$ACD8`, collisions, surface feedback and pit service
also remain unextracted. The engine does not yet claim retail parity.
