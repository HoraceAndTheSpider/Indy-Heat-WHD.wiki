# Stage 3B Pass 13 — Illinois Routes and Original Steering

Updated: 10 October 2026. **Status: native Motorola 68000 candidate, pending owner testing.** The owner explicitly accepted **Stage 3B Pass 12**, `Stage 3B P12 PASS: Illinois circuit + original motion` with `echo $RC = 0`. Passes 4–12 have reported Amiga acceptance. This page records **only the new bounded Pass 13 test**, and does not supersede the canonical [[Waypoint, AI and Car Behaviour]], [[Race, Car and Pit Runtime Structures]], [[Live Race Memory and Vehicle Contexts]] or [[Standalone 68000 Race Engine Extraction Manifest]] pages.

## Precise question and result sought

Can four original scheduler-created A5 contexts (with the accepted Illinois circuit bindings, original speed law and original movement law) exercise the **retail nibble-to-heading steering suffix** and traverse real A/B/C signed waypoint links through multiple Amiga-native motion frames, including non-linear links and a self-link, without disturbing A5/A6/A7 or the original scheduler? The test is *not* a substitute for the original CPU waypoint-arrival / direction-selection code.

## Exact original executable bytes

| Original runtime range | Implementation | Confidence limit |
|---|---|---|
| `$A94A..$A97B` | 50 original instruction bytes, **unchanged**. Original low-nibble `ANDI.W #$000F,D0`, braking/nonzero acceleration choice, `MOVE.B ($20,PC,D0.W),$0274(A5)`, signed heading difference, signed steering-step adjustment. | **Original profile-B steering suffix only.** The original `$A916..$A948` boost/conditional preamble is bypassed by a synthetic bounded entry which supplies `D0` from `A5+$2E0.w` and `A4` from `A5+$2E6.l`. Every test nibble is nonzero, so the player `+$8A` zero-nibble braking case does not execute. |
| `$A97C..$A98B` | **Exact original 16-byte table**: `00 40 80 60 C0 00 A0 00 00 20 00 00 E0 00 00 00`. Its PC-indexed relationship remains unchanged (including `$0020` index extension). | This is not a sine table or a newly generated direction converter. |
| `$AA5A..$AA83` | Original speed arithmetic, previously accepted, with existing synthetic RTS after byte `$AA83`. | Does not include AA84+ effects tail. |
| `$AAB0..$AB21`; `$B042..$B065`; `$E310..$E58F` | Previously accepted exact original movement and vector/table data. BSR.W / LEA PC-relative displacements alone remain retargeted. | No sprite, contact or sound calls. |
| `$CDF4..$CE33`; `$C7FC..$C807`; `$CD0C..$CD17` | Previously accepted original scheduler admission, epoch binding and A5/A7 coroutine switch. | Original Amiga-chip critical section, retail heap and task retirement remain outside test. |

The new exact reference bytes are included in `fixtures/Stage3B_Original_A94A_A98C.bin` (66 bytes), next to the complete BarFly source and an optional mechanically generated HUNK candidate. `build_pass13.py` statically compares the installed retail steering slice byte-for-byte, checks the preserved original speed/movement/table slices, validates HUNK relocations and the `ADDA.W D0,A0` and `ANDI.W #$007F,D0` route-adapter encodings.

## Original Illinois route graph consumed at runtime

The accepted `Illinois_routes_stored.bin` is the complete **828-byte**, complemented source. The original decoding (byte XOR `$FF`) prepares 138 six-byte records including explicit A/B and B/C boundary aliases. Route descriptors point to actual host-allocated run-time addresses in the active `$82` race record. The portable host progression adapter operates on `A5+$2FC` by reading **the decoded signed word at `waypoint+$4`**, adding the signed word displacement to the waypoint address, then recording the new byte-2 low-seven-bit sequence in `A5+$316`. This follows the **original data format** but **is not presented as extracted original `$A3A2/$A494` route-decision code**: the real game advances only when its own geometry/route logic decides it should.

The fixture intentionally checks four different link behaviours over **four original scheduler updates per car**:

| Car | Selected descriptor | Initial waypoint | Four consumed link destinations | Final pointer offset in 828-byte runtime route arena | Final `A5+$316` |
|---:|---|---:|---|---:|---:|
| 0 | A | ordinary index 0 | 1 → 2 → 3 → 4 (four `+6`) | `24` | `4` (underlying route progress `$84` has AI Turbo marker) |
| 1 | B | ordinary index 0 | 1 → 2 → 3 → 4 | `300` (`276+4*6`) | `5` |
| 2 | C | ordinary index 43 | 44 → 44 → 44 → 44 (`+6`, then zero self-links) | `816` (`552+44*6`) | `1` |
| 3 | A | ordinary index 40 | 7 → 8 → 9 → 10 (**initial `-$00C6`/−198 branch**) | `60` | `10` (`$8A & $7F`) |

Route C's non-closed/self-link behaviour is deliberately preserved; there is **no fabricated loop closure or physical-index increment**. Neither waypoint proximity nor pit entry nor progress-wrap lap count is called. The route step is a bounded test-adapter service using original-format data, not new game AI.

## Independent heading / motion assertions

The host seeds four nonzero **test-only** low nibbles in `A5+$2E0.w`, respectively `1, 2, 4, 8`. Original `$A94A..$A98B` maps these to target high bytes `$40/$80/$C0/$00` in `A5+$274`, applies the original signed compare and `A5+$248.w=$0800` step to `A5+$272.w`, and writes `A5+$244.w=+5` (nonzero profile-B nibble). The original speed and vector arithmetic then run. This is **an original steering consumer**; it is not yet the original AI producer of direction nibbles.

All start at **original Illinois `race+$62/+66` signed 16.16** (`X=$FFC10000`, `Y=$FFE70000`), *not* a fabricated graphical-grid origin. After four pulses, exact native-context expectations are:

| Car | Test input | Final target `$274.w` | Final heading `$272.w` | Speed `$246.w` | X `$250.l` | Y `$258.l` |
|---:|---:|---:|---:|---:|---:|---:|
| 0 | `$0001` | `$4000` | `$2000` | `20` | `$FFC128C0` | `$FFE71B45` |
| 1 | `$0002` | `$8000` | `$6000` | `20` | `$FFC0E4B7` | `$FFE728C0` |
| 2 | `$0004` | `$C000` | `$A000` | `20` | `$FFC0D73D` | `$FFE6E4B7` |
| 3 | `$0008` | `$0000` | `$1000` | `148` | `$FFC2AB15` | `$FFE8583A` |

The test also asserts four original A5 task entries, four updates per task, valid A6-linked race data and all four waypoint destinations, then repeats the entire procedure after a host-controlled epoch increment and safe reuse of the private arena. Original allocator `$B8A8`, teardown `$CD18/$B900`, input controller producer, original `$A3A2` AI path, `$A194` retail grid constructor, lap counting, original Surface/Recovery contact and graphics are **not** executed. Retain these as distinct original-code closure questions in the existing [[Further Investigation]] page.

## Owner test and status gate

Preferred route: assemble the complete `tests/standalone68k/Stage3B_Pass13_IllinoisRouteSteeringSmoke.s` in BarFly, with `fixtures/` alongside, or first try the supplied executable candidate. As with previously accepted stages, the mechanical builder is not a substitute for native Amiga observation; the earlier mechanical Pass 7 discrepancy is a known caution.

```text
Stage3B_Pass13_IllinoisRouteSteeringSmoke
echo $RC
```

Expected successful text: `Stage 3B P13 PASS: Illinois routes + original steering`; AmigaDOS return code `0`. Failure prints `Stage 3B P13 FAIL: route/steering/motion/scheduler` and returns `20` if DOS reporting is available. **Do not mark Pass 13 accepted until the owner has observed PASS and `$RC=0` on the Amiga.**

After acceptance, extend toward the *original* `$A3A2..` CPU route/waypoint reach-and-advance conditions or separately the original A87E/A916 profile-B preamble, with hardware-dependent calls intercepted only after full effects are understood. No custom graphics, AI balancing or HTML5 game implementation in this Stage 3B pass.
