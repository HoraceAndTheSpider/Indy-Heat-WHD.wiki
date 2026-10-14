# Stage 3B Pass 47 — Retail AI, Input, Waypoint and Projection Disassembly

## Baseline and Amiga acceptance

Pass 46 was owner-tested and passed its visual/preflight checks for native route target progression, external throttle and motion, surface/Recovery sampling, original lap counter and four-car driving. The owner reported the complete Pass 46 PASS/PIT/INPUT/EDGE/SURF/SURF4/REC/LAP/AB lines; no explicit `$RC` value was given for Pass 46. Pass 47 is a **source-extraction** milestone; its Amiga acceptance is pending.

## What has changed

Seven connected retail code areas (eight entry ranges) have been translated from executable `dc.w` opcodes to explicit Motorola 68000 mnemonics. Instructions, operand widths, immediate values, branch conditions and instruction lengths were matched against the Pass 46 executable and available original binary fixtures. This provides approximately **638 bytes of original disassembled code**, plus a relocated synthetic branch to the existing lap handler. There are **no new gameplay algorithms**.

| Original address range | Source label | Contents |
| --- | --- | --- |
| `$A3A2..$A411` | `Original_A3A2_CPUGeneratedControl` | CPU steering-input production, original pit pickup and A/B/C route decision, call to `$A4FE`, then `$C878` heading. |
| `$A43E..$A491` | `Original_A43E_PostSteeringProgression` | Native AI cadence timer, potential opponent helper, waypoint/progress transfer. A relocated branch continues to `$A492`. |
| `$A8A0..$A915` | `Original_A8A0` | Original relative steering, throttle/braking, service-condition tests and flags. |
| `$A916..$A949` | `Original_A916` | Alternate original control profile and service-condition gates. |
| `$A94A..$A97B` | `Original_A94A_A98B` | Original steering/handling arithmetic, signed turn comparison and indexed lookup. |
| `$B082..$B0BF` | `Original_B082_WorldToScreen` | Original perspective/projection arithmetic. The multiplications are `MULS.W`, not `MULU.W`; byte comparison confirms this. |
| `$B0C0..$B105` | `Original_B0C0_Nearest` | Original nearest-waypoint scan, signed six-byte record stride, bound check, distance ranking and `DBRA`. |
| `$C878..$C8D1` | `Original_C878_CPU_Direction` | Original CPU direction/heading decision using `$C8D2` table. |

* `Original_A97C_Table` remains genuine 16-byte lookup data (`dc.w`); `Original_C8D2_DirectionTable` remains the genuine 1024-byte table (`incbin`).
* Branch destinations and PC-relative table references are symbolic where relocation requires it. `Original_A94A_CutIn` and `Original_A94A_Return` expose branches into the original common tail.
* `$A3A2->$A4FE`, `$A40E->$C878` and `$A43E->$AEBA` remain explicit relocated calls. `$AEBA` is still a bounded HOST callback, **not** retail collision logic. `$ACD8`, `$A98C`, `$A99E` and the full service closure remain pending.
* A few host adapters now use explicit mnemonic `BTST`, `SUBQ`, `LSR` and `TST` instead of declared opcodes. These are tagged as host adapters, not passed off as original source.

## Verification boundary

The local structural builder produced a valid standard Amiga HUNK. Comparison to the full Pass 46 source-generated HUNK shows equal code size, equal BSS size and equal relocation count. **All executable instruction bytes are identical**; the only 42 differences anywhere in the CODE section are the P46-to-P47 digit in fixed-length diagnostic and title strings. Original source fixtures for `$A3A2`, `$A87E..$A98B`, `$B082`, `$B0C0`, `$C878` and surrounding spans still match. This does not prove the independent BarFly assembler output; the user's Amiga test remains authoritative.

## Next extraction boundary

Actual retail wheel/surface friction, car-to-car and environment contact, retail screen boundaries, `$ACD8` coasting, input side effects and pit servicing must be extracted from original game machine code before enabling their effects. No guessed car steering, invented collisions, physics clamps or substitute friction values are added in Pass 47.

The original `race+$6C.l` four-car **starting** route polarity is unchanged and must remain intact: it prevents early collisions by distributing cars across Route A/B. Subsequent CPU route changes are a separate mechanism.
