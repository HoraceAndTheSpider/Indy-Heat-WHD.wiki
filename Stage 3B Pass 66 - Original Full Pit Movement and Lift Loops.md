# Stage 3B Pass 66 — Original Full Pit Movement and Lift Loops

14 October 2026. **Native Amiga HUNK candidate; owner test pending.** Last owner-accepted baseline: **Pass 65, `RC=0`**, including original crew-task admission. This page is a complete pass-specific verification record. Unresolved long-term extraction items remain in [[Further Investigation]], not here.

## Source authority and build

Original game authority: owner-supplied `Disk.1`, SHA-256 `db8c8cebf6ceb0392ababb04c503a2dab1228ea3788ec148b8ffa46adf2775a0` (901,120 bytes). The original File Imploder main executable is exactly **73,834 bytes**; extracted main-image SHA-256 is `f17172dab27fa5b33fc61ee26a8efe9a0628ca5fab8806c38b0a27e967c09e1c`. Source address `X` maps to decompressed file offset `X-$1000` as established in the extraction manifest. The **complete Pass 65 source, HUNK, builder and fixtures** were present and its builder was rerun successfully before modifying the baseline.

Authoritative next candidate: `tests/Stage_3b_Pass66.s`, `tests/Stage_3b_Pass66`, `tests/build_pass66.py`. The source remains readable Motorola 68000 assembly for BarFly. A separate structural HUNK builder generates the included executable and verifies original instruction parity; **this is not a substitute for the owner's Amiga runtime acceptance**.

## Newly connected original instructions

| Retail source address | Distinct bytes | Newly live path and boundary |
|---|---:|---|
| `$A53E..$A5A7` | **106** | **RELOCATED / LIVE:** original full pit approach, control/speed reset, quarter-step loop, heading gate, world-coordinate snap, elevation/motion clearing and both original return paths. Replaces temporary fragment-by-fragment `A53E + A55E + A58A` sequencing in `HostAdvanceCommittedPitBox`. Outward BSR at `$A552` now targets the already exact `$ACD8` coast leaf; `$A584` targets the already exact `$A6E4` pit-heading leaf. The two 16-bit BSR displacement operands are the **only** source-byte differences. |
| `$A5A8..$A5F3` | **76** | **RELOCATED / LIVE:** original pit intake/lift and `$268` vertical-motion attenuation loop. Called once on actual native service admission. The LEA at `$A5BE` now addresses the original `$D130` descriptor copied to a relocated module location; BSRs at `$A5C2/$A5C6` invoke original `$AC5C` sound gate and `$A6E4` heading leaf. No substitute motion equation. |
| `$A5F4..$A63F` | **76** | **RELOCATED / LIVE:** original pit departure/lowering and signed `$268` decay. Called before native `$A6D6` release while committed bit 2 is still set, in both manual-yellow and automatic release paths. LEA at `$A604` and BSRs at `$A608/$A60C` receive only documented relocation. |
| `$AC5C..$AC79` | **30** | **RELOCATED / LIVE:** original pit effect/audio gate, `$45xx`/`+$314` status checks and original source `MOVE.W` values; `$CF08` outward sound callback is an explicit **HOST I/O** seam that currently does not play audio. A silent audio port must not be interpreted as genuine rendered sound. |

**Total: 288 distinct original source-address bytes newly made live-callable**, not 288 verified runtime-executed bytes. Verification proves their instruction identities and call-site reachability. Which branches actually execute during Amiga racing is established only by the owner's next test. This count excludes the already-live `$A6E4`, `$A6A8`, `$A6D6`, `$A640` producer, other source material from Pass 65, the 8-byte `$D130` input descriptor, host scheduling and telemetry. No previous fixture bytes are counted again.

### Full-size retained source checks

`build_pass66.py` reads `Original_Main_Decrunched.bin` and compares every byte of each newly extracted span to `Disk.1` with only the exact relocation-operand positions excluded:

| Span | Excluded source-relative operand byte positions |
|---|---|
| `$A53E–$A5A8` | `0x16,0x17,0x48,0x49` (two outward BSR.W displacement words) |
| `$A5A8–$A5F4` | `0x18,0x19,0x1C,0x1D,0x20,0x21` (LEA and two BSR displacement words) |
| `$A5F4–$A640` | `0x12,0x13,0x16,0x17,0x1A,0x1B` (LEA and two BSR displacement words) |
| `$AC5C–$AC7A` | `0x1A,0x1B` (original `$CF08` outward BSR displacement) |

Complete original-address fixtures for those spans, the `$D130..$D137` table bytes and constituent BSR-separated slices are supplied in `tests/fixtures/`. All nonrelocated bytes must match exactly in the **emitted executable**, not simply in fixture files. The builder checks all four assembled routine spans and preserves the inherited Pass 65 structural tests.

## Behavioural change and acceptance

The P65 host ran an `$A53E` fragment, **one** `$A55E` quarter-step per host tick, and a separate `$A58A` snap decision. Pass 66 invokes the complete native `$A53E` control flow instead, including its branch on the original heading gate, and no longer calls the host-selected quarter-step/snap sequence from the committed-pit adapter.

On first service entry after original `$A640` crew-task admission, the original `$A5A8` lift sequence now runs. Before either exit, original `$A5F4` lowering runs with committed bit 2 still present. Existing original `$A6A8` Crew-dependent fuel/repair, `$A6D6` cooldown/release and Pass 65's native task admission are retained.

Three **read-only HOST diagnostics** distinguish these paths from task construction:

- `Stage 3B P66 MOVE: full original pit approach used` means the live host called and returned from `$A53E..$A5A7`.
- `Stage 3B P66 LIFT: original pit intake lift used` means `$A5A8` was called and returned while servicing began.
- `Stage 3B P66 LOWER: original departure lift used` means `$A5F4` was called and returned before release.

Each has an explicit not-observed alternative. These messages **do not** prove frame-by-frame pit animations or full retail event-task scheduling.

Owner test: put `Stage_3b_Pass66` and `resource_39.bin` together on the Amiga, leave the non-retail F field-service aid **off** initially, observe automatic CPU pit stops through refill and departure, optionally request Yellow with P or manual Red with T, then exit (right-click) and capture all diagnostics plus `Echo $RC`. Confirm no regressions in four-car progress, route pickup and original collision/surface/Turbo behaviour.

## Actual remaining host seams

- **TEMPORARY:** original cooperative event-task scheduler still does not resume the real `$B1A8` crew, `$B4A0` debris, `$B520` Turbo smoke or `$B3EA` fire coroutine tasks. The full native pit crew/graphics and associated injury consequences are **not claimed**. The task constructor is source-verified, but the event execution/retirement lifecycle is still host-bounded.
- **TEMPORARY:** service iteration scheduling (`HostAdvanceCommittedPitBox`) still calls the already-extracted original `$A6A8` refill/repair once per host update and decides when to admit completion. That scheduling must be replaced with the complete original `$A640–$A6A7` wait/service coroutine, including the original status/timing and early human departure paths. Pass 66 removed only the **geometry** portion of the temporary implementation.
- **HOST I/O:** `$CF08` original sound delivery is currently a silent seam, because matching Amiga output and audio resources are not yet integrated. This must be replaced by a compatible sound output adapter; there is no host-written audio gameplay rule.
- **TEMPORARY:** A/B preference swap remains source-present but never owner-observed, original human pit pickup and race/board/HUD controls are incomplete, and route reacquisition/erratic AI still need source-first dependency closure. Avoid ad hoc fixes to the retail AI maths.

Pass 66 is an **incomplete but source-verified extraction step**, not a full pit animation or complete standalone engine. Prioritise cooperative task scheduler and complete original service-caller closure over any new gauges or other host-only presentation changes.
