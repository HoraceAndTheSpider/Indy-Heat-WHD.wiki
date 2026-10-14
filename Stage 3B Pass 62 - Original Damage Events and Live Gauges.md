# Stage 3B Pass 62 — Original Collision Event Closure and Live Gauges

**14 October 2026 — owner-accepted Amiga HUNK (`RC=0`).** Pass 61 was the accepted baseline (`RC=0` on Amiga). Owner confirmed ordinary A/B→C pit routing, refill and exit; original Turbo activation and auto low-fuel warning reports, but no observed natural A↔B opponent-preference swaps and no Turbo graphical/HUD cue. Fast pit returns were observed; original MPG/engine ratio remains unchanged. Do not treat structural build tests as real Amiga acceptance.

## Purpose and extracted source

Pass 62 progresses the **original car collision/damage → event admission** producer/consumer path rather than changing physics. A separate read-only gauge displays the native state fields that were previously invisible. This is a *bounded subsystem closure*, **not a complete native coroutine scheduler**.

| Original retail span | Exact source data | Pass 62 state | Original vs host boundary |
|---|---:|---|---|
| `$AC10..$AC55` | 70 bytes | **Active:** full original damage cooldown, reserve reduction, speed cap, warning request, two event admissions and status bit | Four PC-relative calls and two task entry `LEA`s relocated. `$AC7A` event service remains bounded/no-op. |
| `$ACAE..$ACB9` | 12-byte subspan of existing `$ACA8` | **Active now:** original impact event admission and owner binding precede the retained original `$ACBA` cooldown and `$ACCE` elevation impulse | Uses the P61 fixed child-event allocation adapter. |
| `$B4A0..$B4EF` | 80 bytes | **Exact original code retained and its native entry pointer supplied** by the `ACAE` producer. **NOT scheduled/executed** | True `$C790` cooperative child task scheduler and renderer absent; do not call this an animated collision debris effect. |
| `$B520..$B54F` | 48 bytes | Original source preserved byte-for-byte, now with a separate label for the original `$B534` exhaustion entry | Event entry pointers only; original body not coroutine-scheduled. |
| `$A5F4..$A63D` | 74 bytes | **Exact source retained, not executed**, to support pit-crew lifecycle extraction | Original coroutine context/yield dependency unresolved; synchronous execution would be incorrect. |

**New genuinely active original source** is the part of `$AC34..$AC55` that previously stopped at `$AC32`, plus the `ACAE` event-producer connection. **Do not count the full 70-byte AC10 block or the 80+74-byte retained coroutine bodies as newly executing source.** In particular, generating child event records does not imply those tasks were scheduled or rendered. B4A0 remains a correct source pointer and byte-exact original entry only.

## Engine and event semantics

- `$ABB0` retains its original heading adjustment and rough/wall speed loss, then calls `$AC10`. No fabricated physical bounce or collision displacement was introduced.
- `$AC10` retains the original `$0032` damage-event cooldown and subtraction from `car+$2D2`. On depletion, the unchanged retail `$0080` cap is followed by the now-reconnected `$ACE4` low-fuel/pit warning producer and both `$C780` child event admissions, finally original `BSET #0,car+$2DF`.
- `$ACA8` can now register the original `$B4A0` debris task pointer. Its underlying native elevation `$4000` and `$0050` cooldown remain unchanged. Source branch and original event write are not newly invented physics.
- **Event child limitation:** P61's existing four-fixed-record admission pool can overwrite an earlier child event from the same owner; original `$C790` task allocation/yield, `$B3EA` fire task, `$B534` exhaustion task, `$B4A0` debris coroutine and `B520` smoke coroutine are not run. The original child `+$232` owner write and projected X/Y remain source-driven.
- **Host code relocation:** adding code pushed the preflight `IllinoisSurface(pc)` load beyond signed 16-bit PC displacement. Only this host-data load uses a standard Amiga CODE-section absolute relocation. Retained original instruction parity is unaffected. The native HUNK records 3 CODE relocation entries rather than the P61 two.

## Read-only Amiga visual test gauges — not retail HUD

Pass 62 overlays four rows across the **top of the 320×256 game display**, one per actual red/grey/yellow/blue player. These are temporary host-library `graphics.RectFill`/`Text` operations, not invented gameplay or claimed original `$07/$08` HUD art. They read, but **never write**:

| Gauge | Native field | Readout |
|---|---|---|
| FUEL | `car+$2E4.w` | 0..63 pixels based on retail `$7FFF` fuel maximum. |
| TURBO | `car+$2E6→player+$34.w` | Four pixels per remaining charge (capped on display to 8 charges). |
| BOOST | `car+$310.w` | Highlight while the active boost timer is nonzero. |
| DAMAGE | `car+$2D2.w` | 0..64 pixels against original `$0200` reserve. |
| PIT | `car+$2F2.l` compared with preferred `+$2EE.l` | Highlight when selected route differs from preferred A/B (typically C), not a proof that AI swapped its A/B preference. |

All four rows use their display-car colour. Header spells out each field. This overlay is intentionally **read-only**; original rendering resources and HUD/fuel graphics still need their own extraction.

## Build and runtime test

Run `python3 build_pass62.py` from `tests/` to re-create the full Amiga CODE+BSS HUNK; all inherited Pass 61 parity/structural gates execute. New checks verify exact 70-byte `$AC10` instructions (only 6 PC-relative word operands differ), byte-exact `$B4A0` (80B) and `$A5F4` (74B) fixtures, genuine original source pointers and the three relocatable CODE offsets. No WinUAE or real Amiga was run by the assistant.

Copy `tests/Stage_3b_Pass62` and `tests/resource_39.bin` together on the Amiga. Run `Stage_3b_Pass62`, drive for several laps with **F off** to inspect native fuel drop, rising pit demand and Turbo stock/BOOST marker, observe Route-C PIT indicator and damage reserve. Optional F still field-services all four cars; T enables manual red driving, P requests yellow pit test, RMB exits; report output and `Echo $RC`. **Correction recorded after owner test:** Pass 62 displayed obsolete `P60` and `P61` prefixes in CLI output despite its P62 window title. These were authoring errors, **not intentional acceptance-continuity labels**. Pass 63 replaces every user-visible diagnostic with the current pass prefix and adds a build assertion to prevent recurrence. See [[Stage 3B Pass 63 - Compact Telemetry and Manual Pit Inputs]].

## Progress boundary — do not conflate game image size with extraction

The complete original loaded program image is **`$1206A` bytes**, including substantial non-race menus, resources, display and scheduler code. This is not a valid denominator for a percentage of *race-engine* extraction. The available P62 bundled **41 original instruction/entry fixtures** that identify start/end ranges yield about **2,878 distinct original-address bytes** after overlapping ranges are de-duplicated, excluding constants and display buffers. Those slices are not all executed, include some non-engine/entry data, and *do not prove a 2,878-byte complete standalone code graph*. The approximate `$9FF0..$B550` gameplay/effect interval alone spans `$1560` = **5,472 bytes**, yet it also includes gaps, game-facing I/O and still-disconnected callbacks. The separate `$C766..$CE33` task/event services extend beyond that interval, and render helpers and tables are elsewhere. An honest **complete-race-engine extraction percentage cannot yet be given** without the validated reachable code graph and a definition of standalone I/O responsibilities.

**Next large extraction target:** obtain original `$C790/$C7BE/$CD18` event-task allocator/yield/retire, original scheduler dispatch and the `$A640..$A6E3` pit-crew coroutine execution; then launch `$B520`, `$B4A0` and `$B3EA` effects with authentic task lifetimes. More than a handful of bytes should be extracted *as an integrated scheduling module* in the next substantive pass. In parallel, fill original `$A98C` boost maintenance; do not author host Turbo physics. All previous accepted movement, route, fuel and collision maths are preserved in Pass 62.
