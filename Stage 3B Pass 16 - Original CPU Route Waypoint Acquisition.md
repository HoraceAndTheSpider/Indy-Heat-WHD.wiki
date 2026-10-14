# Stage 3B Pass 16 — Original CPU Route Waypoint Acquisition

Updated: 10 October 2026. **Status: NATIVE AMIGA CANDIDATE; owner's PASS and `echo $RC=0` not yet received.**

## Accepted baseline

The owner confirmed Pass 15: `Stage 3B P15 PASS: Illinois original waypoint lap progress` with AmigaDOS `echo $RC=0`. Passes 4–15 are accepted. This package retains Pass 15's two-generation private scheduler, original A87E dual steering and retail table, original AA5A/AAB0/B042 motion, three routes including exact signed links, four car/pit contexts and Surface/Recovery. The original A492 waypoint lap-wrap evaluator remains tested with a bounded AA1C finish seam.

## New original native code

This pass advances the *original 68000 CPU waypoint acquisition* boundary, not just the host link walker. The original routines are extracted from the unmodified retail Disk.1 main file as binary fixtures:

| Retail address | Bytes | Function | Adaptation |
|---|---:|---|---|
| `$A4E8..$A4FD` | 22 | `MOVE.W $278(A5),D0`, double car index, read four-word PC-indexed cadence table (`$0190,$017C,$0154,$0168`), store to `car+$312.w`. | Byte-identical, including original PC index and table. Called from each original task entry. |
| `$A4FE..$A53D` | 64 | Activate route descriptor, use `A6+$18EC.w & 3` against live `car+$278.w` to decide when to reacquire a waypoint, read world X/Y, invoke original nearest-point scan; store current waypoint `car+$2FC`, linked target `car+$300`, current low-seven-bit progress to `player+$63`, return target in A0. | Only original `BSR.W $B0C0` displacement relocated. Everything else retained byte-for-byte. |
| `$B0C0..$B105` | 70 | Scan original `$0C` route descriptor and six-byte native waypoint records, compare absolute X/Y differences, exclude Manhattan distance beyond `$30`, minimise integer squared distance. | Entire routine byte-identical and with original internal branches unchanged. `LEA $0030.W,A4` loads the **numeric limit 48**, without dereferencing absolute low memory. |

The original nearest search operates on prepared runtime Illinois A/B/C links; no generic replacement route finder or trigonometry is introduced. The original A4FE fast branch is also tested with a nonmatching scheduler selector. The match/no-match decision is **original game logic**; the host chooses a deterministic value of `A6+$18EC` for each finite testcase rather than installing the game's full cadence writer/IRQ.

## Native acceptance conditions

After the four accepted four-car steering/movement rounds and original lap-progress tests, with the scheduler back on the host stack, the harness calls A4FE on all four actual allocated car contexts. For each, it supplies world integer X/Y coordinates *equal to one selected original Illinois route node*, then verifies the original B0C0 returns that node as the nearest result. The host supplies an input position and *does not select or write the resulting waypoint*.

| Car | Route | Input world X,Y | Expected nearest record | Expected `player+$63` | Original next relative link |
|---:|---|---|---:|---:|---|
| 0 | A | `-63,-29` | 0 | 0 | `+6` → point 1 |
| 1 | B | `-43,+25` | 10 | 11 | `+6` → point 11 |
| 2 | C | `-118,+47` | 20 | 20 | `+6` → point 21 |
| 3 | A | `-28,-6` | 40 | 6 | **`-198` → point 7** |

The original routine must set `car+$2FC`, `car+$300`, live `player+$63`, and return A0 = the linked target pointer. Exact current pointer and link arithmetic are checked, not just the progress byte. A fifth check sets car0's selector to 1 while carID=0 and verifies the original bypass does not change target pointers. Each car task must first seed its original `$312` cadence word. The entire verification repeats after the accepted private-arena generation reset.

## Scope and deferred source seams

This is a **native original nearest-waypoint acquisition test**, not a complete independent CPU driver. The host supplies positional test inputs and the finite `$18EC` selector; the full runtime's `$A3A2..$A640` autopilot/arrival triggering, AI steering/control bit producer, scheduler tick writer, original `AA1C` race completion, four-wheel collision and hardware draw/audio adapters are not yet integrated. These remain in the existing [[Further Investigation]] page, not in a duplicate open-work page.

The original `$B0C0` nearest-node caller and `$A4FE` are retained, but the rest of the AI path has not been declared safe or complete. Original Surface and Recovery maps remain present and validated but are not yet consumed by original wheel-contact routines. Do not conflate the exact nearest-node scan with full steering, pit following or lap validation.

## Owner acceptance

Prefer assembling the included full Motorola .s with BarFly or test the supplied mechanically encoded HUNK as a separately identified test. AmigaDOS Shell:

```
Stage3B_Pass16_IllinoisNativeWaypointAcquireSmoke
echo $RC
```

Expected:

```
Stage 3B P16 PASS: Illinois original waypoint acquisition
0
```

Mark accepted only after the owner's actual Amiga PASS and `echo $RC=0`.
