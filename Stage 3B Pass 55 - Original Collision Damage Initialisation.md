# Stage 3B Pass 55 — Original collision damage initialisation

**Date:** 12 October 2026  
**Baseline:** Pass 54, owner reports all P54 diagnostics PASS and visually observes modest wall-impact elevation. `Echo $RC` was *not* provided for Pass 54, so no numerical result is assumed. Pass 53 was formally accepted with `$RC=0`.  
**Status:** Complete BarFly source / Amiga HUNK **candidate**; runtime testing outstanding.

## Objective and discovery

Pass 54 includes the retail `$ABB0..$AC32` wall-contact instructions, including a conditional decrement of `car+$2D2` at retail `$AC24`, followed by native reduction of the current speed ceiling `car+$24C` when the reserve reaches zero. However, the earlier standalone `SeedOne`/live-admission path never established the retail reserve before gameplay, so `car+$2D2` remained zero. In the original `$AC1C` gate, a zero reserve *skips* the damage-decrement path. That was an omitted **retail initial condition**, not missing collision arithmetic. This could account for some differences after repeated impacts, though it does not establish why every observed car collision differs from retail.

## Original game source / exact instruction boundary

The retail main executable decompressed from `whdload/data/Disk.1` places the following 36 contiguous original Motorola 68000 instructions at runtime `$A1FC..$A21F`:

```asm
Original_A1FC_RetailCarStateSeed:
        clr.w   $0318(a5)          ; $A1FC: lap-state word
        move.w  #$0200,$02D2(a5) ; $A200: original damage reserve
        move.w  #$7FFF,$02E4(a5) ; $A206: original transient reference
        clr.w   $02D6(a5)         ; $A20C: impact/impulse timer
        clr.w   $02D4(a5)         ; $A210: wall-contact cooldown
        move.w  #$001F,$02DA(a5) ; $A214: update-state initial value
        move.w  #$0190,$02FA(a5) ; $A21A: initial pit timer
        rts                       ; HOST leaf boundary, NOT a retail RTS at $A220
```

`Stage3B_Original_A1FC_A220.bin` stores **only the 36 original instruction bytes**. `build_pass55.py` asserts byte-for-byte equality of those source instructions with the fixture, then separately verifies the explicitly synthetic standalone return. This is original disassembled **mnemonic code**, not a custom damage model or a `dc.w` opcode routine.

This standalone leaf is invoked **once for each of the four real `$31A` car contexts**, at the start of `HostAdmitOneLiveRoute`, before the original route selector and original engine cap leaf. It replaces the earlier uninitialised collision/damage words with the original first-race values. The original post-`$A220` grid/pit setup is still performed through the established standalone input contract, not silently claimed as transplanted.

## Damage path, telemetry and expected game effect

Existing original `$ABB0..$AC32` remains intact. On a qualifying wall contact, with retail cooldown and damage-state conditions met, `$AC24` subtracts the calculated impact term from `car+$2D2`. Later in the same native routine, depletion sets `car+$24C` to `$0080`. The source includes a host-owned **read-only before/after snapshot**, taken around the **original** contact dispatch. It does not add impact forces, adjust reserves or tune the speed cap.

Console messages:

- `P55 DMG: native damage reserve reduced` — at least one original contact response reduced the initialised reserve during this test.
- `P55 DMG: retail reserve remains intact` — no such reduction sampled. This does **not** mean the new instructions failed: impact severity, wall cooldown and driving duration may be insufficient to trigger damage.

This is a **damage-reserve** telemetry test, not a substitute for proving the full original damage/smoke/pit-service lifecycle, alternative `$38` bump frames, or all event service handlers. Opponent contact is still governed by the preserved retail `$AD0E/$AD6A` original instructions. Damage on *both* cars is not yet asserted because the retail impulse also depends on scheduling and per-car state.

## Unchanged and explicit adaptations

- Original Pass 52 two-wheel Surface contact cadence and four-wheel geometry remain.
- Original Pass 53 opponent collision broad/narrow-phase, object queue, heading/speed response and impact impulse remain.
- Original Pass 54 height-aware car projection and normal `$38` sprite frame selection remain. No alternate animation frames were guessed or injected.
- Original engine cap `$A262`, manual/CPU control `$A87E`, forward speed `$AA5A`, movement `$AAB0`, Recovery, lap and route selection remain. No artificial speed reduction or upgrade change was introduced.
- The standalone host still supplies four task service boundaries, isolated display/Amiga API, input and fixture initial position; the actual retail interrupt/event subsystem, damage side effects following `$AC34`, source `$38` alternate frame selectors and full original game-start upgrade data are unresolved.
- **Presentation-only fix:** Pass 54 `AIR` console output wrote two bytes beyond the newline, explaining the user-observed `NUL` and `S` immediately before `REC`. Both AIR messages are now padded to the existing 49-byte DOS Write count. This does not affect racing state.
- **Resource layout:** original Illinois Recovery and Surface `INCBIN` declarations swap relative order solely to keep the assembler's legal signed PC-relative offsets after adding code and diagnostics. Their **contents and A6 bindings are unchanged**.

## Verification and acceptance

Locally, a mechanical source builder emitted a standard CODE+BSS Amiga HUNK. Exact original-byte parity for the new `$A1FC` startup leaf passed, as did the unchanged Pass 54 checks for opponent collision, wall rebound, slow Surface velocity, projection, CPU/manual input, route/lap state and required fixture hashes. A mechanically generated HUNK is **not an Amiga execution result**.

On Amiga, run `Stage_3b_Pass55` with `resource_39.bin` in the current directory. Exercise normal racing, red manual steering (T, Left Shift, Left/Right), rough Surface and repeated wall hits, and try car-to-car impacts. Watch for the DMG message and for regressions. Stop with right mouse button. Return the full diagnostic output, **`Echo $RC`**, and whether repeated collisions now differ from Pass 54. Pit testing remains optional.

**Next boundaries:** retail `$AC34` event/damage service closure, original `$38` nonnormal frame-selector ownership, original full player upgrade/engine inputs and complete coroutine scheduling. Those should be integrated by original instructions only; no appearance-based frame substitutions.
