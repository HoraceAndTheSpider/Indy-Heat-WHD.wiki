# Stage 3B Pass 34 — Bounded pit release and original A/B rejoin

**11 October 2026. Native Motorola 68000 candidate; Amiga test reported PASS/$RC=0, but visual A/B rejoin **NOT accepted**: yellow circled at the pit exit, apparently following Route C after release. See Pass 35.**

## Authoritative Pass 33 result

On real Amiga the owner reported both `Stage 3B P33 PASS: original pit box reached` and `Stage 3B P33 PIT: original pit box reached, service pending`. Yellow visibly reaches the individual pit slot, but cannot leave; motion remains jittery. This is the accepted baseline.

## Purpose of Pass 34

Prove that the **existing original `$A3A2..$A43D` CPU route decision plus `$A4FE..$A53D` route acquisition** can return the released yellow car from Route C to its own original A/B candidate, and that resumed `$AA5A/$AAB0` physics produces real movement away from the service position. Retain original `$A9D2..$AA1B` commitment, `$A55E..$A57D` quarter-step and `$A58A..$A59F` snap unchanged.

Because the retail service callback body and original release/repair timing are not available here as a verified slice, the **request to release** and the **bit-clear/timer boundary** are explicitly HOST-owned diagnostic adaptations, not assertions of original servicing. Pass 34 **does not repair or refuel**, and does not claim that a complete pit stop has been extracted. No invented steering, speed, positioning or graphical smoothing has been added. Jitter is not addressed by this pass.

## Amiga test

1. Keep `resource_39.bin` alongside the executable in `tests/`.
2. Run `Stage_3b_Pass34`. Wait for cars to race, press **P once**.
3. Wait until yellow has actually stopped at its assigned pit box. Only **then**, press **P a second time**. A second press before box arrival is deliberately ignored.
4. Watch yellow regain Route A/B and move off its service position. Leave the display running until visibly departed. Right mouse button exits.
5. Photograph the two Shell status lines and `Echo $RC` if convenient.

The PIT line distinguishes missed first P, no Route C, no pickup, no commitment, no pit box, **box reached but second P missing**, **second P received but original A/B not joined**, **A/B rejoined but car not departed**, and **A/B rejoined and car moved**. `$RC=0` requires the whole bounded second-P → original A/B route change → actual positional departure. A no-op close cannot yield PASS.

## Implementation and provenance

- Original `$A9D2`, `$A55E`, `$A58A`, `$A3A2`, `$A4FE`, `$C878`, `$A412`, `$AA5A/$AAB0` and the accepted scheduler/car-graphics path are carried from Pass 33 with original slices unchanged.
- After the second P, `HostReleaseCommittedPit` clears `car+$2DE` bits 2 and 7, restores the recorded player `$26` word, reseeds original `$0190` timer field via the original `$A218` instruction, then **calls original `$A3A2`** rather than assigning an A/B route manually. Timer re-arming is an unverified host release adaptation.
- The observed A/B route check compares `car+$2F2` to the original candidate `car+$2EE`. A separate post-physics observer compares the car's real 16.16 position to the selected `car+$2EA` service coordinates, so route-pointer reassignment alone cannot pass.
- Host-generated P request remains active only in phase 1, and is not inadvertently reasserted after release.
- The original `HostAdvanceOneNativeRouteLink` and `$18EC` host timing remain unverified seams. Do not infer movement-rate or jitter parity from PASS.
- The source's original `$A262` engine-cap extraction address is preserved. The older Pass 32 note mentioning `$A260` is obsolete.

## Build / acceptance

`tests/Stage_3b_Pass34.s` is the complete Motorola 68000 source for the user's BarFly assembler. `tests/Stage_3b_Pass34` is a mechanically constructed HUNK candidate from the same complete source. The carried fixture and source checks passed locally; **neither BarFly assembly nor Amiga runtime acceptance is asserted**. Dropbox and GitHub remain read-only.

The next true retail service pass needs verified original service/crew/fuel/damage code and the original service/release state transitions; Pass 34 deliberately stops at the bounded return-to-road milestone.
