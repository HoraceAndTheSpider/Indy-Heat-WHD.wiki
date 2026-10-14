# Stage 3B Pass 60 - Original Refill and Pit Release

**Date:** 14 October 2026. **Status:** **ACCEPTED on real Amiga**, owner reports `RC=0` with original pit refill, cooldown release and vertical collision kick exercised. This supersedes the initial candidate/test instructions below. Baseline: owner-accepted Pass 59, `RC=0`.

## Owner Pass 59 results and measured development target

Owner confirmed complete inherited race progression, controller, packed-surface, collision and fuel acceptance at `RC=0` with native CPU handling mode active, but `P59 PREF: no conflict swap observed`. AI appeared **more erratic** than the preceding pass; car-to-car collisions reduced speed without a convincing physical bump/separation; and the engine exhausted fuel without a refill path. No vertical impulse, RNG activity, damage-cap depletion or restoration was observed in that run; this is coverage, not missing code. P59's pref-pointer swap is present, but its live conflict condition was not triggered.

The immediate P60 goal is actual original fuel/repair service mathematics, so long-running AI and physical interaction tests are possible while the full original crew coroutine is still unavailable. Do not alter P59 CPU steering or opponent physics coefficients speculatively.

## Integrated exact original 68000 instructions

Both leaves were extracted from the original decrunched executable, independently archived as **`Original_A640_A6E4.bin`** (`164` bytes), and compiled into native HUNK as readable assembly. They are not recreated formulas.

**Original `$A6A8..$A6D5` (46 bytes):**

```asm
Original_A6A8_RepairAndFuel:
        move.w  #$0200,d0
        moveq   #4,d1
        lea     $02D2(a5),a0
        bsr.s   .AddClamped
        move.w  #$7FFF,d0
        movea.l $02E6(a5),a4
        moveq   #0,d1
        move.w  $00B6(a4),d1
        asl.w   #4,d1
        addi.w  #$0100,d1
        lea     $02E4(a5),a0
.AddClamped:
        add.w   d1,(a0)
        cmp.w   (a0),d0
        bcc.s   .done
        move.w  d0,(a0)
.done:
        rts
```

**Original `$A6D6..$A6E3` (14 bytes):**

```asm
Original_A6D6_PitRelease:
        bclr    #2,$02DE(a5)
        move.w  #$00C8,$02FA(a5)
        rts
```

The original `$A66A` servicing state (`player+$36=2`), `$A670` base-cap restore (`car+$24A -> +$24C`), `$A694` bit-4 release, and `$A69E` service-state clear are connected as retail field writes at the bounded service scheduling boundary. The previous host `BCLR bit2 + $0190` is replaced by calling **native `$A6D6`**. Linker relocates calls only, and the small stage-specific original bytes are retained in the package under `tests/fixtures/` for parity checks. The original routines' register writes and CCR semantics remain intact.

## Admitted live behaviour and strict boundaries

1. Existing `P` demand for yellow still uses the original A3A2 Route C candidate/target logic, A9D2 pickup commitment and A55E/A58A quarter-step/snap. **Once at its pit box**, one original A6A8 iteration occurs per car-task update; each call repairs 4 damage-reserve units up to `$0200` and adds `+$0100+(Crew*16)` fuel units up to `$7FFF`. Source original clamp arithmetic is retained exactly. Source `player+$36` servicing state and `$24C` cap restoration are applied. When both original reserves are full, automatically call original A6D6 on the next appropriate existing route cadence and attempt A/B reacquisition through the *retained bounded host adapter*. No second P is needed.
2. **F toggles optional host-only field service**: each live road task makes one original A6A8 call per update, plus source-proven `$A670` cap restoration. Four independently updated car contexts receive the same native leaf. This is deliberately a host test-control override, **not retail physics or a substitute claim for authentic pit entry**; leave F **off** to test actual fuel depletion.
3. Original `$A640` pit coroutine, `$C790/$C7BE` event-task creation, `$B1A8` crew sprites, full `$A53E` yield/arrival, `$A6E4` orientation, original automatic PIT warning, effect-task scheduling, Turbo activation, and collisions' missing visible positional response **remain separate extraction targets**. No host-created bump acceleration or fuel formula is added.

## Preflight/build verification

The supplied `build_pass60.py` retains all inherited Pass 58/59 original-byte and HUNK relocation checks, including `$A1E0/$A23C/$AEBA`, CPU heading and route-target calculations, real wheel and opponent contact, A82A running counters, and A7D2 fuel. P60 adds exact byte comparison of the 46-byte A6A8 and 14-byte A6D6 source slices, checks unchanged inherited route/physics integrations, and adds deterministic **private preflight** at stage `$3630` verifying:

- Crew=0: damage `$0100 -> $0104`, fuel `$1000 -> $1100` after one original leaf call.
- Saturation: damage `$01FF -> $0200`, fuel `$7F00 -> $7FFF` using original unsigned `BCC` comparison (no host-side clamping).
- Native `BCLR #2,car+$2DE` and `car+$2FA=$00C8` release. Test modifies private probe car, saves/restores original Crew player word, and cannot alter live physical race state.

All local checks passed and a native CODE+BSS HUNK was generated. These are **not** Amiga runtime claims.

## Amiga test procedure

Place `Stage_3b_Pass60` and `resource_39.bin` together and run the executable.

- Observe ordinary four-car driving **without F** briefly to compare P59 AI erratic behaviour and original lap/fuel progression.
- Press **F once** and allow cars to run: `P60 FIELD: native service used (F)` should appear on exit; this makes longer driving possible without fuel loss eventually stranding the field. Press **F again** to disable before any authentic depletion test.
- Optional: press **P once**, allow yellow to select Route C, reach the pit box, incrementally refill/repair and **automatically depart**. Longer running may be required; no second P. Record `P60 SERVICE` and `P60 EXIT` separately, plus existing `PIT` diagnostic. A missing physical departure is a **route/exit defect** even if the native cooldown was set.
- **T** toggles red manual input; Left Shift accelerates, left/right arrows steer; RMB exits. Record `Echo $RC` and complete output.
- If F is not used, `P60 FIELD: F not used (optional)` is normal. If P not used or pickup never committed, `P60 SERVICE`/`P60 EXIT` may report not tested. No live `$AEBA` conflict observed is not a failure.

**Test questions:** Did F keep every CPU car racing beyond the previous depletion period? Did P reach a pit box, show native service, release and actual movement away? Is AI still more erratic than P58, and do collision responses actually displace cars rather than only reducing speed? Preserve P59 as rollback baseline until runtime acceptance.

## Next bounded integration

After P60 acceptance, use the P59/P60 differential to isolate CPU corner-heading/route reacquisition instability and original opponent collision translation, **then** close `$A53E/$A640/$C790` pit-crew lifecycle and original effect event tasks in separate passes. Do not add host difficulty scaling or synthetic push forces.

## Owner acceptance update — 14 October 2026

The owner returned `RC=0`; `P60 FIELD: native service used (F)`, `P60 SERVICE: native pit refill active`, `P60 EXIT: native cooldown released`, `P60 PIT: retail A4FE targets changed` and `P60 IMPULSE: original vertical kick applied` were all reported. There was no visually striking additional pit behaviour, and overall extraction progress remained a concern. P60 is the accepted P61 development baseline. The absence of a preferred-route conflict swap and fuel RNG activation in this run remain unexercised diagnostic states, not reasons to revert P60. See [[Stage 3B Pass 61 - Native Turbo and Automatic Pit Warning]] for the next candidate.
