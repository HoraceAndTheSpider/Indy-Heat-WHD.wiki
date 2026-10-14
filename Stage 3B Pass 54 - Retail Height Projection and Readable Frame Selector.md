# Stage 3B Pass 54 — Retail height projection and readable car frame selector

**Date:** 12 October 2026  
**Accepted baseline:** Pass 53, owner Amiga output PASS, `RC=0`; car-to-car impact detected and collisions described as generally convincing, but alternate impact frames not yet represented.  
**Status:** Pass 54 Amiga **candidate**, not user-tested.

## Purpose

In Pass 53 the original car movement (`$AAB0`) advances the signed 16.16 world X (`car+$250`), vertical elevation (`+$254`) and world Y (`+$258`). The original `$ACA8` contact state may give the car an upwards velocity via `+$268`; `$AAB0` applies this and decays it as in retail. Nevertheless, the standalone test renderer—and its pre-control screen projection—**forced D1=0** when calling the original `$B082` projector, discarding the genuine elevation. This could hide visual bounce and incorrectly place screen-space car coordinates following an impact.

Pass 54 removes that host-imposed height zero and uses the **original car projection routine `$AB56..$AB67`** on the accepted live path. No collision physics algorithm, surface penalty, engine speed, AI strategy or player upgrade has been adjusted. No new artificial bounce coefficient or frame number is present.

## Original code provenance and integration

| Retail address | Standalone source label | Treatment / parity |
|---|---|---|
| `$AB22..$AB55` | `Original_AB22_NormalFrameGuard`, `Original_AB2A_NormalCarFrame` | Converts all executable opcode declarations from earlier passes to **actual 68000 mnemonics**. Static assembled bytes exactly match the original 52-byte `Stage3B_Original_AB22_AB56.bin` fixture; source-original AB22 scheduler gate remains, but host rendering enters AB2A to display all four cars. |
| `$AB56..$AB67` | `Original_AB56_RetailCarProjection` | New original `MOVEM.L $0250(A5),D0-D2; BSR.W $B082; MOVEM.W D0-D1,$0216(A5); RTS`. New 18-byte fixture `Stage3B_Original_AB56_AB68.bin`; parity checks compare all instructions, with **only the BSR displacement** relocated to existing `Original_B082_WorldToScreen`. The RTS was present in the retail game (not synthetic). |
| `$B082..$B0BF` | `Original_B082_WorldToScreen` | Existing original projection maths and lookup unchanged. Now receives the actual car elevation in D1 rather than a host-supplied zero. |
| `$AAB0..$AB21` | `Original_AAB0` | Existing original movement, elevation and vertical momentum/gravity unchanged. |
| `$AB2A..$AB55` | `Original_AB2A_NormalCarFrame` | Original heading + screen-Y perspective calculation still selects only the **normal** `$38` ranges `40..71 / 152..183 / 264..295`. Vertical movement may now alter perspective selection at retail thresholds `$38` and `$7E`. |

## Live runtime order

In the task-local servicing of each of the four existing cars:

1. Original steering/control, `$AA5A` acceleration and `$AAB0` world/elevation integration run as before.
2. Original `$AB56` now projects all three live world values, writing the retail car screen fields `+$216/+218` together.
3. Accepted original `$AB68/$AB92/$AB96/$ABB0` four-wheel geometry, opponent contact, **two** Surface responses, Recovery and rebound remain unmodified.
4. The host renders each car by reusing `$AB56` before entering the retail `$AB2A` frame selector. Only the normal `$38` frame graphics (unchanged) are rendered; host supplies native screen setup, BitMap writes and foreground masking.
5. The external-input/CPU control host's prior hand-coded 2D projection is replaced by the same original `$AB56` call for pit pickup and AI screen coordinates.

The standalone host still performs the remaining draw task, fixed four-task servicing and post-car list removal/insertion. This change does **not** claim whole retail interrupt/coroutine parity.

## What is genuinely different in gameplay

An airborne vertical displacement now affects each car's projected Y position, rather than being ignored. The existing original vertical kick (`+$268`) can therefore become **visible** as the car lifts and settles. A host diagnostic, `P54 AIR`, checks whether any positive `+$254` was observed after an original movement step; this is a sampled height field, not a collision or sprite-animation proof. It can legitimately report `no raised car frame sampled` if no such moment happened in the tested race.

**Not yet implemented:** original alternate/bump frame selection for the other `$38` frame ranges, smoke/debris/impact overlay effects, complete native audio callbacks, original damage/service lifecycle, retail IRQ cadence, full pit servicing and untouched starting-upgrade performance. The Wiki identifies the alternate `$38` ranges but **does not prove their runtime selector or meanings**; this pass does not guess them.

## Static verification

- Full Pass 53 structural regressions run on Pass 54 source, including the exact Surface decoder row stride, retail two-wheel contact cadence, native car-to-car `AD0E/AD6A/AECA` response, original `race+$6C` initial A/B assignment, manual input, pit-entry demonstration and lap progression.
- `AB22..AB55` mnemonic instructions match the 52-byte original fixture byte-for-byte.
- `AB56..AB67` match the 18-byte retail fixture byte-for-byte apart from the permitted relocated BSR displacement to `$B082`, whose target is asserted.
- All three new live callers are checked as present: post-physics task position, pre-control/pit screen check and host native car rendering.
- The existing normal-frame pixel/drawing fixture has been moved **within the CODE resource layout only** to keep unrelated PC-relative `LEA` displacements inside signed 16-bit range. Asset bytes themselves have not changed.
- A mechanically assembled Amiga HUNK is included. The source is the editable 68000 authority; **no Amiga runtime outcome is claimed**.

## Owner Amiga test

Run `Stage_3b_Pass54` beside unchanged `resource_39.bin`. Verify the familiar four cars, press **T** for red manual control, use **Left Shift** for acceleration and Left/Right for steering; deliberately contact a wall and, if practical, another car. Note whether the sprites now visibly move vertically during an original impact/impulse; compare with Pass 53. Confirm existing road/rough/slow Surface effects, wall and opponent collisions, route tracking and manual controls. Pit testing is optional. Exit with right mouse button and provide complete `P54` lines, `Echo $RC`, and any unexpected sprite displacement or disappearance. Note that `P54 AIR: no raised car frame sampled` is **not a failed assertion**; report it normally.
