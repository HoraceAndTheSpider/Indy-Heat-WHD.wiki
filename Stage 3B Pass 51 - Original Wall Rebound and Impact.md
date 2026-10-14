# Stage 3B Pass 51 — Original wall rebound and impact response

**Status:** Pass 51 **Amiga test candidate**; not yet accepted by the owner. **Baseline:** owner-accepted Pass 50, with observed rough-surface speed changes and positional wall/Recovery response but without the characteristic retail bounce.

## Source authority and exact retail ranges

The primary extracted bytes are from the repository's retail `whdload/data/Disk.1` (principal EDAM File Imploder frame, sector 22, original main image at runtime `$1000`). The project’s existing `app/indyheat.js` Imploder decoder reproduced the original `$AAB0` movement fixture signature; source runtime addresses convert to decompressed offsets by subtracting `$1000`. The extracted `$ABB0..$ACD7` raw bytes are retained in `tests/fixtures/Stage3B_Original_ABB0_ACD8.bin` for future parity comparisons.

Pass 50 had restored original `$AF1E` per-wheel class-1 position adjustment but ended the contact sequence before the retail code that *reacts to the two collision flags*. The new leaf is derived from actual original code, not from a host-designed bounce constant:

| Retail range | Standalone label | New behaviour and parity boundary |
|---|---|---|
| `$ABB0..$ABBA` | `Original_ABB0_RetailWallRebound` | Tests `$28A` and `$2A0` front-wheel contact bytes; if neither has contact, decrements the original `$2D4` timer. |
| `$ABCA..$ABE9` | same | Reads original workspace `$3DD4` Recovery heading, computes wrapped turn by the original negation, add `$8000` and shift, and writes to car `$272` heading. |
| `$ABEA..$ABFA` | same | Uses the original `#$0300 - D2` impact severity to decrease car `$246` speed and clamp below-zero speed to zero. |
| `$ABFC..$AC06` | same | Original threshold `#$0180`, branch and relocated original high-impact subroutine call. The original low-impact sound/event path is replaced with a **no-op, explicitly named host callback**. |
| `$AC10..$AC32` | same | Preserves original `$2D4` / `$2D2` delay/damage bookkeeping and `$24C` write, but ends before `$AC34->$ACE4` service/event closure. |
| `$ACA8`, `$ACBA`, `$ACC6..$ACD6` | `Original_ACA8_ImpactImpulse` | Uses original `$2D6` cooldown, original active-state bit test at `$2DE`, and native `move.l #$4000,$268(a5)` impulse. The unrelated `C784` allocation/event calls are not claimed. |

Every newly integrated executable operation is expressed as Motorola 68000 mnemonics in the complete `Stage_3b_Pass51.s`. The legacy builder checks new retail opcode signatures as well as inherited Pass 50 fixture parity. Instruction bytes representing relocated branches/calls, inserted counters and synthetic leaf returns differ by design; the full retail region is **not** claimed byte-for-byte identical or fully linked.

## Live call order and retained previous behaviour

The per-car task remains: original task-local control `$A87E` → speed `$AA5A` → movement `$AAB0` → original `$AB68` four-wheel geometry → original `$AF1E` contact for wheel `$27A` and wheel `$290` → **new native `$ABB0` heading and speed response** → supplementary original `$AF1E` contact for `$2A6` and `$2BC` → remaining host diagnostics and original task yield. The early return for `$2DE` state bit 2 is preserved.

This matches the retail ordering **within the front-wheel/rebound sequence**; the extra rear-wheel contact calls are an explicitly retained Pass 50 host composition, not proof of the full original `$AB92->$AD0E` execution order. Retained: correct packed Surface 40-byte stride, original Recovery direction source, four-wheel geometry, rough-surface slowdown, initial `race+$6C` Route A/B assignments, task-local control timing, manual rotate/accelerate controls, navigation, lap tracking and optional pit demonstration.

## P51 diagnostics

The pre-existing `P51 WALL` counter records original class-1 **positional adjustment** (`$AF34..$AF5B`), while `P51 REBOUND` records executing the actual `$ABB0..$AC32` **heading/speed-impact branch** and `P51 IMPULSE` records the original `$268` vertical impulse write. These are distinct from rough surface `$AF64` speed reduction, printed as `P51 SPEED`.

The raw preflight source checks and original opcode signatures passed locally using the limited project HUNK encoder. **No BarFly assembly, emulator execution or real-Amiga acceptance has occurred here.** A successful status print is not evidence of full retail collision parity, and a non-zero `$RC` must be reported even if PASS appears.

## Pending original dependency boundaries

The live engine does **not** yet execute the original `$AB92->$AD0E` opponent-list traversal/collision closure; A6 `$3DB6` linked display structures and `$AD6A..$AEB8` original car-to-car velocity interaction require safe native task/linked-list wiring. `$AC5C`, `$C784`, the `$AC34->$ACE4` service/event continuation and the `$AFA6..$AFB2` surface callback still need relocation with valid data/event contracts; there are no fabricated records or invented bounce multipliers. The temporary red-only screen guard is unchanged and could conceal some boundary behaviour. Keep these topics in the canonical `Further Investigation.md` until proved, rather than inferring parity from this pass.

## Focused Amiga acceptance test

Run `tests/Stage_3b_Pass51` beside `resource_39.bin` (or BarFly-compile `Stage_3b_Pass51.s`). Check four CPU cars still navigate, press **T** for red, steer with **Left/Right**, hold **Left Shift** for throttle, and drive into a wall at a suitable angle. Report visually observed direction change/bounce, speed reduction, whether rough-surface slowdown remains and full console status (`WALL`, `REBOUND`, `IMPULSE`, `SPEED`, plus `Echo $RC`). Right mouse button exits. **Yellow pit testing remains optional.** This test is the owner's acceptance authority.
