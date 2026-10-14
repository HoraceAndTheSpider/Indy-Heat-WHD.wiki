# Stage 3B Pass 58 — Original MPG fuel depletion and empty-fuel random return

**Date:** 12 October 2026  
**Status:** **ACCEPTED on Amiga, 13 October 2026** — owner-reported `Stage 3B P58 PASS`, `RC=0`; detailed per-path coverage below.
**Baseline:** Pass 57 succeeded in the reported test with eventual crawl; Pass 56 owner-confirmed `$RC=0`. Pass 58 now owner-confirmed `$RC=0`, with variable speed subjectively closer to retail.

## New source-level conclusion: the `+$2E4` reserve is fuel

The known player-descriptor table identifies `player+$CC` as the **MPG** upgrade. The byte-exact retail `$A7D2..$A829` routine reads `player+$CC.w`, forms `(11 − MPG value)`, takes the original signed long at `car+$244/+246` and swaps the words to use the **commanded signed acceleration/speed-delta word at `car+$244`**, multiplies the two, shifts right and subtracts it from `car+$2E4.w`. Original `$A206` seeds that reserve to `$7FFF`. The code clamps a nonpositive reserve to zero and, when `car+$310` permits, sets `car+$24C` speed ceiling to `$0080`. Thus this is the **MPG-dependent fuel subsystem**, not the independently proven collision-damage reserve at `+$2D2`. This clarifies the earlier tentative field classification in Pass 57.

The same original routine calls `$ACE6` when reserve is at or below `$2EE0`. The subsequent emptiness path at retail `$A810` calls `$6E36` (Pass 58 symbol named `$6E38`) and uses the returned low byte to alter the speed ceiling (original `$A814..$A828`). Pass 57 explicitly replaced **both** external calls with RTS adapters, leaving D0 stale at `$A814`; the resulting crawl was not an accurate demonstration of normal out-of-fuel random behaviour, even though the reserve depletion itself was genuine.

## Pass 58 restoration — original RNG entry `$6E36` (Pass 58 retained symbol `$6E38`)

Pass 58 replaces the `$A810` placeholder with a relocated `BSR.W Original_6E38_FuelRandom`, preserving the original A7D2 calculation and its `ANDI/SUBI/ADD` continuation. The original **22 bytes** at `$6E36..$6E4B` are reconstructed as Motorola 68000 mnemonics and verified byte-for-byte against the fixture recovered from `Disk.1`:

```asm
Original_6E38_FuelRandom:
    move.l  $18EE(a6),d0
    add.l   d0,d0
    bhi.s   .noFeedback
    eori.l  #$1D872B41,d0
.noFeedback:
    swap    d0
    move.l  d0,$18EE(a6)
    rts
```

**Precise opcode detail:** retail `$6E3C` is `BHI.S` (`$6206`), not `BCC.S`. Therefore the all-zero state **also** enters the feedback XOR (the branch is not taken because Z is set). No guessed nonzero seed is required. Original A6 workspace state is left intact and remains engine-owned; no fabricated random-number function or hand-adjusted speed curve is introduced.

### Original/host boundaries

| Element | Pass 58 treatment |
| --- | --- |
| `$A7D2` MPG-linked depletion, low reserve, zero reserve, speed cap | Original instructions; unchanged from P57 apart from callback target relocations |
| `$A810` call to `$6E38` RNG and `$A814` speed-cap adjustment | **Restored original RNG instruction body; live call** |
| `A6+$18EE` RNG state | Original workspace field, not artificially seeded |
| `$A806` call to `$ACE4` warning/task/event producer | **Still deferred**. The original fuel notification and event scheduling are **not** claimed |
| `$0B/$0C` out-of-fuel presentation, pit refuel/service, full retail task timing | Still outstanding |
| Diagnostics | Host only: read original fields before/after; no writes back to physics inputs |

### New live diagnostics

`P58 FUEL` reports whether original `car+$2E4 <= $2EE0` occurred; `P58 EMPTY` reports whether `car+$2E4` reached zero; and `P58 RNG` reports an actual change in original `A6+$18EE` while the original fuel update executes. These are independent observations: low fuel does not mean empty, and an RNG-state change is not proof of restored out-of-fuel graphics.

The existing `RUN`, `COND`, `COLL`, `DMG`, `CAP`, `RESET`, `SURF`, `SPEED`, `AIR`, `REC`, `LAP`, `AB` and optional `PIT` reports remain. **P58 CAP/RESET still refer specifically to the collision-damage cap, not fuel exhaustion.**

## Amiga acceptance test

Place `Stage_3b_Pass58` and `resource_39.bin` together, run `Stage_3b_Pass58`, and let the race continue long enough to see the fuel reserve empty. Observe whether low-speed behaviour now includes native variation instead of the prior constant crawl. If desired use `T` for red, Left Shift/Left/Right for manual control; use right mouse to exit. Send all diagnostics, `Echo $RC`, and whether the car speed varies once empty. All other testing remains as in Pass 57; pit testing optional.

**Verification:** `build_pass58.py` assembles a standard Amiga CODE/BSS HUNK and asserts exact original RNG 22 bytes, unchanged A7D2/A82A with masked original external BSR displacement words, original live order, and all inherited static/fixture checks. Local output does not substitute for owner confirmation on actual Amiga. The supplied `.s` remains the human-readable BarFly assembly authority; no executable `DC.W` dump substitutes for the restored RNG routine.

**Fixture-label caveat:** the Pass 58 fixture name `Stage3B_Original_6E38_6E4E.bin` and assembler symbol `Original_6E38_FuelRandom` are historically off by two bytes in their descriptive source-address labels; the 22 original opcode bytes are `20 2E 18 EE D0 80 62 06 0A 80 1D 87 2B 41 48 40 2D 40 18 EE 4E 75` starting at retail **`$6E36`**. Do **not** rename or modify the owner-accepted P58 executable merely to correct its research label. The original `$A810 BSR.W` targets `$6E36`, and `$A806 BSR.W` targets `$ACE4` based on the 68000 PC-relative displacement word address.

**Package:** full `.s`, executable test candidate, `resource_39.bin`, all prior necessary fixtures plus `Stage3B_Original_6E38_6E4E.bin`, builder, README, and **only this new Wiki page**. No Dropbox/GitHub write.

## Owner's Amiga acceptance — 13 October 2026 (supersedes candidate-only header)

The owner reported the following after running Pass 58 on the Amiga. This is the authoritative acceptance result; previous candidate-only descriptions above are retained solely as historical build notes.

```text
Stage 3B P58 PASS: native target progression
Stage 3B P58 PIT: not tested (optional)
Stage 3B P58 INPUT: throttle and motion OK
Stage 3B P58 EDGE: boundary not yet tested
Stage 3B P58 SURF: packed non-road cells seen
Stage 3B P58 SURF4: four-car samples completed
Stage 3B P58 CONTACT: rough retail path reached
Stage 3B P58 SPEED: native rough speed loss
Stage 3B P58 WALL: retail recovery impulse
Stage 3B P58 REBOUND: original impact speed/heading
Stage 3B P58 IMPULSE: no vertical kick sampled
Stage 3B P58 COLL: native impact detected
Stage 3B P58 DMG: native damage reserve reduced
Stage 3B P58 CAP: depletion threshold not observed
Stage 3B P58 RESET: no restored cap detected
Stage 3B P58 RUN: native player running counters advanced
Stage 3B P58 COND: native condition field changed
Stage 3B P58 FUEL: retail MPG low threshold reached
Stage 3B P58 EMPTY: original fuel exhaustion reached
Stage 3B P58 RNG: fuel random path not exercised
Stage 3B P58 AIR: original elevation rendered
Stage 3B P58 REC: original field sampled
Stage 3B P58 LAP: retail A492 lap word changed
Stage 3B P58 AB: initial A/B retained
RC=0
```

The owner also observed that variable car speed now feels closer to retail. Important interpretation: **FUEL/EMPTY passed**, but **RNG event path did not execute**, so do not claim the fuel random return has been observed on the Amiga. **CAP/RESET** are the collision-damage cap events, not the fuel cap; those were not reached in this run. The vertical impulse path was not sampled (it did pass in earlier builds); optional pit and boundary tests remain unrun. Do not convert these coverage reports into failures or silent successes.

### Source-correction note

The original MPG depletion routine at `$A7D2` works on the **commanded** control delta (`car+$244.w`) for positive inputs, not simply `car+$246.w` current velocity. `MOVE.L $244(A5),D0` followed by `SWAP D0` makes `$244` the low operand for `MULU.W`. Previous text treating this as current speed is superseded. This affects deterministic fuel-testing contracts and applies regardless of the human/CPU designation. The original 68000 RNG body has a historically variable label (`$6E36` retail entry versus `$6E38` displacement/mnemonic description in older research); future source integration must check the exact branch target against the bytes, not rely on a descriptive label.

**Next candidate:** Pass 59; the user requested **documentation cleanup and handover before any implementation**. No Pass 59 executable has been accepted or produced by this reconciliation.
