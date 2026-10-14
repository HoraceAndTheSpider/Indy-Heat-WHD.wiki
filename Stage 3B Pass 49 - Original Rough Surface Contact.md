# Stage 3B Pass 49 — Native rough-surface wheel contact

**Baseline:** user Amiga-accepted Pass 48; full source supplied as BarFly Motorola 68000 assembly.

## Integrated original instruction spans

| Original range | Assembly label | Execution | Provenance / adaptation |
| --- | --- | --- | --- |
| `$AB68..$AB91` | `Original_AB68_FirstWheelStage` | Live four-car update | Original `$2D6` countdown and four `$AEF0` wheel-position invocations in native order. The subsequent `$AB92->$AD0E` closure is deferred; a new RTS bounds this extraction. |
| `$AF1E..$AF2D` | `Original_AF1E_BoundedWheelContact` | Live wheel records `+$27A` and `+$290`, matching the first two original contact-call slots after `$AB68` | Original wheel contact-flag clear (`SF`) and MOVEM of screen coordinates; the original `$AFB6` bounds/front-end is currently a bounded host guard calling the byte-exact `$AFCC` Surface reader. |
| `$AF64..$AFA5` | `Original_AF64_RoughSurfaceResponse` | Called for native Surface classes 2/3 | Original conditional values `5/$24` and `6/$14`, original speed reduction of `speed >> D1` (`D1=5` for class 2 and `D1=6` for class 3), subtracted from `$246.w`, `$14.w` wheel contact adjustment, pending `$268.l` impulse, original commitment/speed guards. Mnemonics only, no opcode `dc.w` declarations. |
| `$AFCC..$AFFF` | `Original_AFCC_SurfaceClass` | Contact + read-only observers | Original packed two-bit reader via workspace `+$4296`; unchanged. |

## Deliberately deferred—not presented as fully extracted

- Original `$AB92->$AD0E` collision/service closure and the remaining `$AB68..` contact/response branches have not been transplanted. The pass is **partial native contact physics**, not complete car-to-car/wall collision support.
- Class-1 contact reposition (`$AF34..$AF62`) depends on nested `$B004/$B046` execution and is not enabled; its wheel flag uses the original `$AF5E` `ST` opcode.
- Original `$AFA6..$AFB2` audio/event-callback closure (`$C784`) is omitted. It must not write through a fabricated callback pointer.
- Host screen guard on manual red remains temporary, and the synthetic host controller/vehicle initialization and pit-release seams remain as documented in previous pages.
- The P49 CONTACT status records reaching the original class-2/3 motion branch; it does not prove every contact created a nonzero impulse.
- Original input-profile throttle-off brake quantity uses `ADDQ.W #8` (original instruction `$5041`) as confirmed by the `A87E..A98C` fixture. It has **not** been changed on speculation that the penalty should be smaller.

## Verification and Amiga test

Static checks preserve all preflight assertions from Pass 48 and verify original AB68/AF1E/AF64 key opcode spans before packaging. These checks do not substitute for user Amiga runtime acceptance.

Run P49 alongside `resource_39.bin`. Drive red manually over non-road Surface cells with `T`, Left Shift throttle and cursor Left/Right. Observe slowdown/motion and compare against P48; report all P49 lines including `CONTACT` and `$RC`. Pit testing remains optional.
