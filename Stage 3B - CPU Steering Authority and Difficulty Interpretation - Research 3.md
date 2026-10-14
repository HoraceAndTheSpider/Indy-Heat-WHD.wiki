# Stage 3B — CPU steering authority and difficulty interpretation (research round 3)

**13 October 2026.** Source-only follow-up. This page **corrects and extends** `Stage 3B - CPU Throttle, Turbo Availability and Yellow Pace - Research 2`; it is not a new 68000 gameplay implementation. Current Pass 58 is still awaiting Amiga testing. It does not re-identify Turbo markers, frame banks, route A/B swaps or player records.

## 1. Significant correction: `car+$248` is BOTH turn-error tolerance and actual steering increment

The previous page source-proved the CPU multiplier at `$A854..$A87D` and connected it to the generated-control acceleration decision at `$A412..$A43D`. It inaccurately implied that this multiplier does **not** directly change steering angle. The complete original consumer at `$A8A0..$A915` shows that it **does**:

```asm
; from original $A8A0 control profile, after drive/coast processing
TST.B   $42A4(A6)          ; global steering-enabled gate
BEQ.S   done
MOVE.W  $0248(A5),D1      ; actual per-update signed turn step
BTST    #1,D0
BEQ.S   nextTurn
ADD.W   D1,$0272(A5)      ; positive direction command
nextTurn:
BTST    #3,D0
BEQ.S   done
SUB.W   D1,$0272(A5)      ; negative direction command
```

The **same** field `+$248.w`, produced from the Tyres upgrade and original mode flag, also controls the generated AI's decision to maintain positive drive on a bend. `$A412` scales the absolute target-versus-heading error right by two and compares it with `+$248` before potentially clearing generated throttle bit 7. Thus the CPU modifier has **two directly established consequences**:

1. The generated opponent can **continue accelerating through greater heading error** before the command clears positive throttle.
2. When steering commands are applied through original relative-control profile `$A8A0`, its **heading changes more per update** (higher turning authority).

Both follow **retail code**, not an invented difficulty algorithm. Neither directly changes the original engine-derived speed cap `car+$24C` or implies a different collision coefficient. Perceived agility and lap pace can nevertheless change substantially.

## 2. Source-checked magnitudes; don't mix step, error threshold, speed and wall-clock

The unchanged formula from `$A854` is `base = ($0280 + 40 × Tyres_current_amount) mod 65536`. When CPU-generated-mode bit 0 of `car+$2DE` is set, the original word operations form `(3×base) >> 1` (without a general unlimited-integer guarantee at extreme injected values).

The heading is a 16-bit wraparound angular accumulator. Original `$A412` forms a target from an 8-bit bearing `<<8`; `$A8A0` adds/subtracts `+$248` to `car+$272.w`. A full revolution therefore corresponds to `$10000` units. For typical low Tyres values without signed overflow:

| Tyres amount | Sampled-mode step (word units) | Generated-CPU step | Sampled per-update angular turn | CPU per-update angular turn | Approx. positive-throttle error limit |
|---:|---:|---:|---:|---:|---|
| 0 | 640 | 960 | 3.52° | 5.27° | sampled ≈14.1°, CPU ≈21.1° |
| 1 | 680 | 1020 | 3.74° | 5.60° | sampled ≈14.9°, CPU ≈22.4° |
| 5 | 840 | 1260 | 4.61° | 6.92° | sampled ≈18.5°, CPU ≈27.7° |

Angles use `360 × step / 65536`. Error limits are illustrative `(4 × +$248) × 360 / 65536` because `$A412` tests `(abs(error_word) >> 2)` and permits equality. Word quantisation makes these approximate thresholds. The table represents **per invocation of the original input/steering routine**, **not degrees per real-time video frame**: standalone host and retail schedules have not been proven to execute at identical cadence.

The original `$A8A0` global `$42A4` gate still applies. Its positive- and negative-turn bits are independently tested; if both are simultaneously set, the pair of word adds/subtracts cancels the net turn in that invocation. This should be observed, not 'fixed' by creating a new priority rule.

## 3. Why this matters to the yellow-car comparison

The earlier research established a **car-index-specific** Turbo opportunity timer (yellow car 2 has 340 vs red car 0's 400), and a **driver-mode-specific** 50% steering multiplier (not yellow-only). These are *different mechanisms*. The original yellow `CPU` record normally uses generated control; other cars in an eligible CPU mode can receive the same steering advantage. Therefore, yellow's observed retail pace does not establish a standalone yellow-only agility multiplier.

The latest Pass 58 source still forcibly clears every car's `+$2DE` mode byte before feeding generated controls, then sends those controls through an adapted mailbox and `$A8A0`. This means its generated opponents use the **smaller steering increment** in addition to the smaller cornering-throttle tolerance. It also drops the AI Turbo request bit in the adapter, and does not yet run the original `$A99E` boost closure. **Both missing steering authority and missing boost are genuine sources of behavioural divergence**. Do not tune host acceleration to conceal them.

Important separation for future tests:

| Parameter | Source | Mode/car identity | Effect |
|---|---|---|---|
| Engine speed ceiling | `$A260` → `$24A/$24C` | player Engine descriptor | ceiling, not unique yellow skill |
| Turn step & corner drive | `$A854` → `$248`; `$A412`; `$A8A0` | **control mode** bit 0 | angular turn and throttle gating |
| AI Turbo request spacing | `$A4E8` timer table → `$312` | **car index** 0–3 | minimum repeat interval at marked points |
| Turbo success | `$A8A0` rising-edge/stock → `$A99E` | player `$34` Turbo stock + running state | boost may actually start |
| Selected lap path | `$A1B6/$A3A2/$A4FE` | player start polarity, race graph, rival conflict | waypoint and marker exposure |
| Actual speed loss/recovery | existing impact/fuel/Surface routines | current live state and upgrades | other separate causes |

This table is an **inventory**, not a formula for one 'difficulty number'. There is no proof of a single original 0..N global difficulty scalar in these bounded routines.

## 4. Concrete later Amiga parity test without guessed physics

**Controlled 4-car input test:** Set the same Tyres amount, same speed, same Engine amount, same waypoint bearings and same input command for two otherwise equivalent car contexts. Flip **only** `car+$2DE` bit 0 and run the original `$A854` preparation followed by original `$A8A0` steering with `$42A4` enabled. Observe heading deltas: 640 vs 960 for Tyres=0, *provided the same single turn bit is set*, and record the generated `$A412` throttle decision for a controlled heading error. Repeat with `$42A4=0`: no heading step in either case. Keep the vehicle contexts independent; do not change stock car configurations or suppress original collision code in the main race.

**Why mode alone cannot be blindly toggled in the live harness:** `$A382` and `$A87E` branch on it, and the sampled-input path may skip the CPU-only `$A43E` progression. A safe live correction needs to restore the **full original generated-versus-sampled branch and control-word ownership** together. For source-level comparison, the bounded standalone test may feed a predetermined original-format `+$2E0` control word, with the host seam explicitly labelled.

**Success criteria:** distinct original `$248` values, distinct angular increments, same Engine ceiling, and the right generated-control throttle cut; then observe actual route and Turbo differences only in a later live pass. `RC=0` from a synthetic test alone cannot establish retail difficulty parity.

## 5. Research limits and update hygiene

This research does not prove how many original car updates occur per Amiga display frame; how several player-upgrade histories diverge over a championship; or whether any additional adaptive difficulty exists elsewhere. Retain those as *one bounded open item* in `[[Further Investigation]]`. Amend the previous Round 2 page's inaccurate claim about steering increments rather than presenting both statements as simultaneously true. The supplied merge-ready fragments explicitly identify the wording to replace.

**Evidence:** `Original_A854_A87E.bin` (mode-dependent coefficient), `Original_A412_A43E.bin` (generated throttle), `Original_A87E_A98C.bin` (direct relative-heading consumer) and corresponding manifest. They were retained from retail-verified previous passes. The research verifier checks exact opcode subsequences and the example arithmetic. No Amiga runtime test was run.
