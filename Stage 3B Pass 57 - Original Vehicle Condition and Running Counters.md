# Stage 3B Pass 57 — Original vehicle condition and running counters

**Date:** 12 October 2026  
**Status:** Native Amiga HUNK **candidate**, local source and opcode checks passed; owner Amiga runtime acceptance outstanding.  
**Baseline:** Pass 56 accepted by project owner on Amiga: all diagnostic lines successful, numerical **`RC=0`**, with speed reduction noticeably observed. In Pass 56 the original `$0080` reserve-depletion cap was applied, and the existing original input/control code subsequently restored the cap. No new speed tuning is justified.

## What this pass restores

The original live per-car update calls, in order, `$A82A` at original main loop `$A71C`, `$A7D2` at `$A720`, then `$AB56` screen projection at `$A724`. The standalone runtime previously called `$AB56` immediately after `$AAB0` movement. **Pass 57 now uses exactly the two original missing routines in their original sequence**, retaining the later projection, contact, graphics and AI dispatch. These are real retail instructions, not a host-equivalent mathematical recreation.

* **`$A82A..$A853` (42 bytes, byte-exact):** Unless global state `A6+$45BD` or pit-commit bit 2 at `car+$2DE` gates it, use actual car speed `+$246` and the game's immediate multiplier `$00E1`; shift the long result by 8, store `car+$24E`, accumulate into the associated player `+$3C.l` and increment the player `+$40.w`. The game executes this after position integration. The host records when the actual player tick value advanced, without adding any running distance formula.
* **`$A7D2..$A829` (88 bytes of original 68000 instructions):** Read the player `+$CC.w` condition/upgrade input, consume `car+$2E4.w` through the original signed speed/control-dependent calculation, apply the original reserve-limited speed ceiling branch, and check its associated thresholds. A6, A5 and player ownership follow existing original per-car structures. **This field is distinct from the collision damage reserve `car+$2D2.w`** and is **not yet conclusively classified as fuel, wear or another condition**. Do not infer that it causes debris/fire effects or that it was correctly initialised under a retail player-setup sequence.

Both routines are retained as readable Motorola 68000 **mnemonics**, checked against original decompressed `Disk.1`. The `$A82A` 42 bytes are exact. The `$A7D2` 88-byte body matches exactly except for two **relocated BSR.W external callback destinations** at retail `$A806` and `$A810`; branch order and original calculation opcodes are otherwise unchanged. The two original callbacks depend on event/service code that is not transplanted into this bounded HUNK. The current host callbacks return with **no invented physics, audio or visual event effects**. Therefore **complete condition-depletion behaviour is not claimed**: at full depletion the original post-callback arithmetic cannot be trusted to match retail while `$6E38` is absent. This test is meant to exercise and observe early reserve progression, not to validate exhaustion or repair.

The live task explicitly observes the original `player+$40` before and after `$A82A` and `car+$2E4` before and after `$A7D2`. Those are **read-only diagnostic comparisons**, not engine inputs. The previous preflight remains unchanged and skips these new live-only calls to preserve the established four-pulse check.

## Two new diagnostics

| Diagnostic | Evidence | Limits |
| --- | --- | --- |
| `P57 RUN: native player running counters advanced` | Actual original `$A82A` increased at least one `player+$40` during the run. | Does not establish race-long retail timing or speed balance. |
| `P57 RUN: no running counter progression` | No such sample observed. | A very brief run or persistent pit/global gating may explain it. |
| `P57 COND: native condition field changed` | Actual original `$A7D2` changed at least one `car+$2E4` value. | Does not imply collision damage, fire or frame changes. |
| `P57 COND: no condition change observed` | No such sample observed. | Positive control delta and original state gates are required. |

Every inherited P56 message is now tagged **P57**, preserving separate `DMG`, `CAP`, `RESET`, `COLL`, `REBOUND`, `IMPULSE`, `AIR`, `SURF` and `LAP` status. Both new messages are written using their checked exact byte lengths to avoid the prior message over-read regression.

## Clear retail/host boundary

**Original executed:** Existing P56 scheduler, control, movement, wall and car collision, Surface, Recovery, lap, projection, and *new* A82A/A7D2 calculations and native ordering. 

**Host adapters:** Four separate task contexts, live frame pacing, supplied player controller cells, renderer/list scheduling, the original-code callback relocation and read-only counters. New A7D2 routines run **only during live update**, not preflight. Existing host viewport manual guard and pending pit servicing remain separate. 

**Unresolved:** Exact meaning and retail input values for `player+$CC`/`car+$2E4`; code ownership for the `$A806`/`$A810` callbacks; fully automatic damage service / events; retail bump/shake sprite selection and original `$38` alternate frames; `$06` debris, `$07` smoke, `$0A` fire overlays; precise initial car performance and native CPU scheduling. No fabricated animation thresholds or acceleration modifications are introduced. The original A7D2 downstream path below zero is **not validated** until its service callback returns the correct retail result.

## Amiga test

Copy `tests/Stage_3b_Pass57` and `tests/resource_39.bin` into the same AmigaDOS directory. Run `Stage_3b_Pass57`; optionally press `T` to control red, hold Left Shift for acceleration and use Left/Right for steering. Right mouse exits. Test sustained acceleration on a normal surface as well as wall contact and car-to-car impacts. Please send all P57 console lines and **`Echo $RC`**; particularly note `RUN` and `COND`. Pit testing remains optional. If unexpected speed collapse appears only after prolonged running, report that separately; it may indicate an unintegrated A7D2 service dependency rather than a verified retail feature.

**Package:** Full `Stage_3b_Pass57.s`, self-contained runnable HUNK `Stage_3b_Pass57`, original Illinois resource `$39` and prior fixtures, new `$A7D2/$A82A` retail reference fixtures, `build_pass57.py` for parity, this page **only**. No Dropbox/GitHub writes, repo modification or manual patch fragments.
