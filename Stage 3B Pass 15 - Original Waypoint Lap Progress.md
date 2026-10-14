# Stage 3B Pass 15 — Original Waypoint Lap Progress

Updated 10 October 2026. **Status: NATIVE AMIGA CANDIDATE — awaiting owner's PASS / `echo $RC=0`.**

## Accepted baseline

The owner confirmed Pass 14 printed `Stage 3B P14 PASS: Illinois original input + dual steering` and AmigaDOS `$RC=0`. Passes 4–14 are owner accepted. All Pass 14 four-context, original $CDF4 scheduler, original $CD0C stack switch, original $C7FC epoch, retail Illinois route/Pit/Surface/Recovery, $A87E dual steering, original $AA5A and $AAB0/$B042 movement verification remains exercised in Pass 15.

## Original retail source and host boundary

The source is the unchanged, decompressed `Disk.1` main code, retail runtime `$A492..$A4E7`, included as the separate 86-byte binary fixture `Stage3B_Original_A492_A4E8.bin`.

| Retail address | Original operation | Native pass 15 effect |
|---|---|---|
| `$A492` | `MOVEA.L $02FC(A5),A0` | Read active native waypoint pointer. |
| `$A496..$A4A2` | Read waypoint progress `$2.b & $7F`, previous `$316.b`, write current `$316.b` | Preserve existing AI-Turbo marker bit independently. |
| `$A4A4` | `BSR.S $A4CC` | Original low-sequence forward-wrap decision, using active route descriptor. |
| `$A4A8` | `ADDQ.W #1,$318(A5)` | Native lap increment only on qualified forward wrap. |
| `$A4AC` | `BSR.W $AA1C` | **Only changed relative displacement**: host finish callback seam counts how often native code invokes the terminal-race service. Full `$AA1C` dependencies NOT entered. |
| `$A4B2` | `EXG D0,D1` then `BSR.S $A4CC` | Genuine original reverse-wrap candidate test. |
| `$A4B8..$A4C8` | Read player `$26.w`, compare current lap `$318.w`, conditional decrement | Retain original minimum/current lap interplay and conditional reverse decrement. |
| `$A4CC..$A4E7` | Test new `<4`, read `route+$0A.b`, `ASR.B #1` and compare old progress; emit true flag through `CMPA.L A6,A7`, false via `CMP.W D0,D0` | Original signed condition-code behaviour is retained byte for byte. The `$BFCE` opcode is deliberately the original `CMPA.L A6,A7`, and does **not** denote a corrupted branch. |

Original `BSR.S` displacements within the extracted sequence remain unchanged. The original external `BSR.W` continues to call a subroutine but its displacement targets `HostAA1CFinishSeam`, rather than the unintegrated original race-finish services. The other 84 bytes of source are byte-identical. An exact 86-byte binary fixture and mechanical instruction-length/branch-location assertions are packaged.

## Acceptance exercised

After four normal Pass 14 scheduler rounds, the test calls the original progress evaluator with A5 set to each actual car context and A6 to the original-offset compatibility workspace. The host **chooses the arrival instant** and sets previous progress and the selected real route node: automatic waypoint arrival/AI route selection is not yet claimed.

1. Car 0, Illinois Route A start sequence 0, previous 40, guard 0, lap 1: original forward increment to 2; finish callback count 1.
2. Car 1, Route B start sequence 1, previous 12, temporary minimum 30 (`+$0A.b=$3C`), lap 1: no forward increment or callback.
3. Car 2, Route C start sequence 0, previous 40, temporary minimum 30, lap 4: forward increment to 5; finish callback count 2.
4. Car 3, Route A record 4 sequence 4, previous 1, lap 3, live player `$26.w=2`: original reverse decrement to 2.
5. Same car and waypoint, lap 3, live player `$26.w=5`: no decrement.

The temporary guard edits are reversed, restoring the original Illinois `$82` race record. The entire scheduler/movement/steering and lap sequence repeats through a second private-arena generation, with no native hardware register access or DOS calls from task stacks.

## Scope and remaining dependencies

This is an **original game code integration** for sequence/lap bookkeeping, not the original CPU steering producer. It does not yet exercise the original arrival-trigger/AI route chooser at `$A3A2..$A640` and does not execute the original `$AA1C` race-finish and championship gate. Retain both for later safe, bounded extractions. The one authoritative `Further Investigation.md` remains the place to track these outstanding dependencies; do not invent a second unresolved-work page. All original graphics and collision routines are still outside this pass.

## Owner test

Prefer the included BarFly-compatible `.s` source, or test the supplied mechanically encoded HUNK as a separate path. In an AmigaDOS Shell:

```
Stage3B_Pass15_IllinoisOriginalLapProgressSmoke
echo $RC
```

Expected PASS text: `Stage 3B P15 PASS: Illinois original waypoint lap progress` and return code `0`. Mark accepted only upon the owner's observed Amiga output and `$RC=0`.
