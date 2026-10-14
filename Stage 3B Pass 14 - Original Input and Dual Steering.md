# Stage 3B Pass 14 — Original Player-Referenced Input and Dual Steering

Updated: 10 October 2026. **Status: native Amiga candidate, pending owner's PASS / `echo $RC = 0`.** Stage 3B **Pass 13 is accepted** on the Amiga: `Stage 3B P13 PASS: Illinois routes + original steering`, `$RC=0`. Passes 4–12 were previously accepted. This document is the bounded Pass 14 extraction result; it does not replace [[Standalone 68000 Race Engine Extraction Manifest]], [[Waypoint, AI and Car Behaviour]], or [[Live Race Memory and Vehicle Contexts]].

## Bounded original-code seam

Pass 13 proved the original `$A94A..$A98B` steering suffix and signed Illinois waypoint-data hops under the four-car scheduler. Pass 14 connects that accepted suffix to the **original input sampler and original two-profile dispatcher**, while retaining all Pass 13 motion/route tests.

| Retail range | Included native behaviour | Qualification |
|---|---|---|
| `$A38A..$A395` | **Exact 12 instruction *bytes* (three instructions):** `MOVEA.L car+$2E6,A4`, `MOVEA.L player+$20,A0`, `MOVE.W (A0),car+$2E0`. | Host supplies each player's live, even-aligned 16-bit input cell. Not a claim about keyboard/CIA input producers or original `$A382` mode gating. |
| `$A87E..$A89F` | **Complete exact original** profile selector. Tests `car+$2DE` bit 0 and `player+$65`, chooses `$A8A0` or `$A916`, saves current `+$2E0.w` into previous `+$2E2.w` *after* update. | `$A87E` is invoked in each of four original A5 tasks. The host seeds the test modes. |
| `$A8A0..$A915` | Original profile A: positive drive from input bit 7 and relative steering from bits 1/3, controlled by original `A6+$42A4` gate. | One car uses word `$0082`: positive drive + add heading step. External calls to turbo/cooldown/control services remain **guarded**, not mocked as original behaviour. |
| `$A916..$A98B` | Original profile B including current/previous reads, acceleration/braking decision, low-nibble target steering, signed step and the original 16-byte direction table. | Three cars use original low-nibble words `$0001/$0002/$0004` and exercise unchanged PC-indexed `$A97C` table. |
| `$AA5A..$AA83`, `$AAB0..$AB21`, `$B042..$B065`, `$E310..$E58F` | Accepted speed core, movement and original lookup table, unchanged. | As before, `$AA5A` speed core terminates at its deliberate synthetic RTS; the full `$AA84+` effects tail is separate. |
| `$CDF4..$CE33`, `$C7FC..$C807`, `$CD0C..$CD17` | Accepted original scheduler insertion, epoch binding and cooperative A5/A7 switching. | Retail hardware critical section, original heap and task retirement remain outside harness. |

The ZIP contains the **unaltered 270-byte retail `$A87E..$A98B`** source fixture. Every internal branch and direction-table byte remains in precisely its original relationship. Five outward `BSR.W` extensions, which originally target `$A99E`, `$A98C` or `$ACD8`, are relocated to an explicit **fail tripwire** rather than executing unsafe services without their complete dependencies. Calls are unreachable under the supplied, deliberately non-boost test inputs; unexpected calls make the test FAIL. All other instructions in that 270-byte region remain byte-for-byte identical. Retargeted instructions retain their original four-byte lengths.

## Native test and expected data

Four separately allocated `$31A` contexts each perform four rounds and use actual four-player context pointers. For every round, the original sampler **dereferences `player+$20` to read the live word**, the original `$A87E` dispatcher selects a profile, the original speed and position arithmetic runs, and the established Pass 13 route adapter follows the original 6-byte waypoint signed link. The original `$A87E` writes `car+$2E2.w`, providing a direct hardware-verifiable saved-input assertion. The test runs two entire host-controlled admission/arena-reuse generations with epoch increments; original task retirement is not claimed.

| Logical car | Actual test input | Profile | Last heading `+$272.w` | Last speed `+$246.w` | Last X `+$250.l` | Last Y `+$258.l` | Final route byte offset |
|---:|---:|---|---:|---:|---:|---:|---:|
| 0 | `$0001` | B, target `$4000` | `$2000` | `20` | `$FFC128C0` | `$FFE71B45` | `24`, A progress 4 |
| 1 | `$0002` | B, target `$8000` | `$6000` | `20` | `$FFC0E4B7` | `$FFE728C0` | `300`, B progress 5 |
| 2 | `$0004` | B, target `$C000` | `$A000` | `20` | `$FFC0D73D` | `$FFE6E4B7` | `816`, C progress 1/self-link |
| 3 | `$0082` | **A**, bit 7 drive + bit 1 turn | `$5000` | `148` | `$FFC0C569` | `$FFE9216B` | `60`, A backward-branch origin |

All four also require `$2E0.w` **and** `$2E2.w` to equal their sampled live-word values, 16 total samples per generation, original scheduler ring count 4, unchanged Illinois Surface and Recovery checksums, the route-link assertions above, and no visits to any unsafe service tripwire. No custom track formats or graphics are introduced.

## Acceptance procedure

Prefer the complete source `tests/standalone68k/Stage3B_Pass14_IllinoisOriginalControlSmoke.s`, assembled with BarFly, with `fixtures/` alongside. The supplied adjacent executable is a statically checked mechanically encoded Amiga HUNK *candidate* (not accepted until real Amiga observation). In AmigaDOS Shell:

```text
Stage3B_Pass14_IllinoisOriginalControlSmoke
echo $RC
```

Expected: `Stage 3B P14 PASS: Illinois original input + dual steering`, followed by `0`. Failure prints `Stage 3B P14 FAIL: controller/scheduler/motion` and normally exits with `20`. **Do not record accepted status until the owner confirms both PASS and `$RC=0`.**

## Next bounded integration choice

The most significant outstanding gap remains the *original CPU route/waypoint-arrival and control-word generation* around `$A3A2..$A53E`, before using the real `$A87E` steering consumer to operate without host test words. Original progress/lap processing around `$A494..$A4E6`, unsafe turbo/cooldown services `$A98C/$A99E/$ACD8`, Surface/Recovery contact readers, and retail task teardown each remain separate later boundaries. Retain unresolved items in the existing [[Further Investigation]] page rather than opening a second outstanding-work document.
