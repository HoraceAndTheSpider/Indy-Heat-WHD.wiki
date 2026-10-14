# Stage 3B Pass 64 — Source-Verified Event Task Admission, Turbo Maintenance and Pit Heading

Updated: 14 October 2026. **Native Amiga candidate — owner acceptance pending.** Pass 63 is the last owner-accepted baseline (`RC=0`). This is a complete pass-specific source and test record. Unresolved work is tracked in [[Further Investigation]], not in transient research folders.

## 1. Proven retail programme image

The original user's `Disk.1` is an Amiga disk image. Its main game executable is the **File Imploder `EDAM` block at disk offset `$2C00` (sector 22)**. The original decoder contract from `app/indyheat.js` reconstructs exactly **`$1206A` = 73,834 bytes**, mapped to original load address `$1000`. Therefore a runtime game address `$AAAA` maps to original binary file offset `$9AAA`.

The recovered main image has SHA-256 **`f17172dab27fa5b33fc61ee26a8efe9a0628ca5fab8806c38b0a27e967c09e1c`**. Every P58–P63 known original-code fixture agrees with this image, and Pass 64's eight new contiguous extract fixtures are derived **directly from those original bytes**, not transcribed from a Wiki discussion. The original main image and a Python equivalent of the established decoder are included in `tests/fixtures/Original_Main_Decrunched.bin` and `tests/decode_disk.py` for repeatable testing. The user's already-supplied original `Disk.1` need not be bundled again.

## 2. Source ranges and integration status

| Original runtime range | Original length | Pass 64 use | Binary integrity |
| --- | ---: | --- | --- |
| `$A98C..$A99D` | 18 bytes | **Executes live** in original Turbo-maintenance input path instead of host countdown. | All bytes except external `BSR.W` target displacement match. |
| `$A6E4..$A6FD` | 26 bytes | **Executes live** after native `$A58A` pit-box snap, once per host service tick; rest of original body not represented. | **26/26 byte identical**, including `BMI` and byte-sized `ADD.B`. |
| `$C790..$C7A1` | 18 bytes | **Executes live** for warning/Turbo/collision event admission and original success/retry handling. | All bytes except relocation-sensitive BSR displacements match. |
| `$C7BE..$C7C5` | 8 bytes | **Executes live** with original event priority 0 and exact `$244` allocation request. | **8/8 byte identical**. |
| `$CDF4..$CE33` | 64 bytes | **Already accepted**, now also called on *live event children* for source-exact linked task-list insertion, saved stack seed and active-task count. | Original bytes unchanged. |
| `$C7FC..$C807` | 12 bytes | **Already accepted**, now runs the original task-epoch binding on each newly inserted event child. | Original bytes unchanged. |
| `$A53E..$A73D` | 512 bytes | **Verified source fixture; not executed as a whole.** Includes original pit service and alignment neighbours, many with external task/coroutine dependencies. | Exact original bytes captured. |
| `$B1A8..$B3E9` | 578 bytes | **Verified source fixture; not executed.** Includes original pit-crew and attached-effect task code. | Exact original bytes captured. |
| `$B3EA..$B54F` | 358 bytes | **Verified source fixture; not executed as a whole.** Contains original fire, collision debris, smoke and related event entries. | Exact original bytes captured. |

**Accounting:** Exactly **70 bytes of previously non-executing original leaf/request instruction bodies** became executable this pass (18+26+18+8), although the former `$CDF4/$C7FC` bodies now run on an additional genuine retail call path. **Do not count** the additional 1,448 verified-but-staged bytes as integrated gameplay. The entire 73,834-byte recovered main programme is source evidence, **not** 100% extracted engine code: it also contains unrelated game and UI routines, tables, resources and multiple task/OS boundaries.

## 3. Runtime task admission path and host boundary

The producer now uses original `$C780` projected child positioning → exact `$C790` save/retry/return and `$C7BE` (`D0=0`, `D1=$244`) → *host-owned private physical allocation* in place of the retail IRQ-protected `$C7C6/B8A8` heap service → **original `$CDF4..$CE33`** inserts a genuine child node, writes native `+$208/+20C/+210/+212/+214` and updates A6 `+$18E8` → **original `$C7FC..$C807`** binds the epoch → returns real A0 child record → producer writes its `+$216/+218` screen location and `+$232` owning-car pointer. Entry pointers for `$B520`, `$B4A0`, `$B33E` remain original symbolic identities.

**Memory and safety boundary:** 16 × `$244` host-owned task contexts; original double-linked list machinery uses the other A6 scheduler-root sentinel (`+$18D0`), isolated from the accepted four-car cooperative cycle on `+$18DC`. The private allocator always returns success; thus original `$C790` out-of-memory yield path is retained instruction-wise but does not fire. When the finite child pool wraps, the host detaches the existing original list node before repurposing the context, decrementing native active count. This is **not original `$CD18` retirement or the original B8A8 allocator**. No event-coroutine stacks are yet actually dispatched or rendered: smoke, debris and pit crew remain absent visually. Any statement that retail effects now animate is false.

The inherited `P64 EVENT` diagnostic counts emitted events, and the new `P64 TASK` diagnostic counts actual native task-context admission. Distinguishing the two makes it possible to test task construction independently from graphical animation.

## 4. Turbo and pit-heading fidelity

The extracted original `$A98C` maintenance *sets* `car+$244.w=$000A` while boost is active, decrements `car+$310.w`, and calls existing original `$ACD8` when the timer expires. Pass 63's temporary timer-only host routine is retired. This can legitimately affect acceleration and fuel consumption; do not adjust retail MPG coefficients to mask the difference.

Original `$A6E4..$A6FD` pit rotation applies `ANDI.W #$F800,car+$272`, compares against `car+$276`, uses original **`BMI.S`** for signed direction selection and **`ADD.B D0,car+$272`** for the heading step. These opcode details were verified against the newly decoded main image, correcting an initially incorrect word-size assumption in the development copy. The larger `$A6FE+` continuation is a separate dependent chain, so the current host service tick schedules only this authentic alignment leaf and returns.

Pass 63 controls, T manual red, Turbo, P optional request, F optional field service, original A6A8 service arithmetic, A6D6 release, existing CPU steering/physics/collision and compact non-retail bottom gauges are retained.

## 5. Build, tests and acceptance

Build in `tests/` with `python3 build_pass64.py`; the complete `.s`, HUNK executable, `resource_39.bin`, normal circuit fixtures and original-code fixtures are included. The builder verifies every inherited structural gate and the new **full-main SHA-256** and exact original opcode parity. Re-running `python3 decode_disk.py <path-to-Disk.1>` reproduces the binary main image for independent re-extraction.

On Amiga, run `Stage_3b_Pass64` with `resource_39.bin` alongside it; exit by right-click. Capture every `Stage 3B P64 ...` line and `Echo $RC`. The new `P64 TASK: native context constructed` may appear when the already-observed warning, Turbo or collision producers admit an event. If it does not, that is a coverage observation—not automatic proof of a broken allocator. Fuel/boost bar changes and pit-box heading alignment are the main visual differences. **Local structural build has passed. Native hardware execution has not been tested by the assistant.**

Next work must activate the original `$B1A8` crew and `$B520/$B4A0` effect coroutines with source-authentic scheduler dispatcher, yield, retirement and rendering/audio interfaces. Do not spend more passes solely adjusting host UI, trace labels or speculative physics.
