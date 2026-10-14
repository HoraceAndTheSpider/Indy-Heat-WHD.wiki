# Stage 3B Pass 63 — Compact Telemetry and Manual Pit Inputs

**14 October 2026.** Pass 62 was accepted by the owner on Amiga (`RC=0`). The owner reported that the Pass 62 CLI report incorrectly used `P60` and `P61` prefixes; this was an **authoring/versioning defect**, not an owner test error. The owner also requested compact non-retail gauges in the bottom section, manual-red Turbo activation, early departure from pit service, and further extraction of original pit collisions, crew injury, automatic orientation and replenishment.

## Accepted baseline and scope

Pass 63 inherits all Pass 62 original engine instructions, original resource data, fixtures, four-car runtime, and original velocity/contact/damage/fuel/service/Turbo producers. Pass 63 is **not yet owner-tested**. Do not promote its local build result to Amiga acceptance. This pass changes host input admission, the non-retail status display and the *existing* release-service entry conditions; it does **not** claim new retail opcode ranges or the complete pit coroutine scheduler.

## Current-pass diagnostic identity

Every user-visible CLI message must begin `Stage 3B P63`. Previously the Pass 62 HUNK still emitted `Stage 3B P60 PASS`, `Stage 3B P60 ...` and `Stage 3B P61 ...` although the window title was P62. These literal messages were not updated between passes; the builder had outdated assertions requiring the stale strings. Pass 63 fixes both the assembly literals and builder assertions, and adds a check that the binary contains no previous-pass user-facing `Stage 3B P60/P61/P62` diagnostic strings. Internal routine and counter names referring to the pass of introduction are retained for historical provenance; only the CLI identity changes.

## Four-car status panel (host-only)

The temporary read-only gauges occupy **Y=226..255** at the bottom of the 320 × 256 screen; four coloured rows at Y=240,244,248,252 are exactly **3 pixels high** (`RectFill` inclusive `row..row+2`). The fuel, Turbo stock, active boost, damage and pit/route-change indicators read their existing original fields: car `+$2E4`, player `+$34`, car `+$310`, car `+$2D2`, car `+$2F2` vs `+$2EE`. The text label occupies the start of the bottom panel. These indicators are test instrumentation; **do not treat them as a port of the retail HUD**.

## Red player controller and Turbo

The input producer writes a profile-A external control word via player `+$20`. Existing original `A87E -> A8A0` only activates Turbo when current control contains bit 7 (throttle) and bit 0 (Turbo) and the previous sample did **not** contain bit 0; original `A99E` decrements player `+$34`, establishes car `+$310` boost timer and original speed cap `+$24C`. Previously CURSOR UP set only bit 0, so Turbo would not activate without separately holding LEFT SHIFT. **Pass 63 maps CURSOR UP or SPACE to bit 0, while the host controller ORs bit 7 into the same sampled word when bit 0 is set.** This is solely keyboard translation: original A8A0 and A99E still decide eligibility, consume stock and modify original engine state. No fabricated boost calculation or stock addition is made. Since AmigaOS RAWKEY events are sampled at the host tick cadence, a very short tap may miss an update. For the test, press T and hold SPACE/UP long enough to see RED's TURBO and BOOST fields change; releasing and pressing again produces the next rising edge.

## Early pit-box departure

The native `$A55E` quarter-step and `$A58A` position snap are unchanged. Existing host admission runs original `$A6A8` Crew-dependent incremental fuel/repair during a committed box visit and original `$A6D6` to clear commitment and set `$00C8` release cooldown. Pass 63 permits **manual RED only**, **after the pit snap has completed**, to signal early departure with LEFT SHIFT (host input bit 7). It enters the same original `$A6D6` release path **without waiting for both full-reserve thresholds**. The original per-car scheduling/cadence remains the release gate; all other cars keep the established full-reserve completion threshold. A `P63 EARLY` optional CLI line records whether the test was exercised. This is a **host admission compatibility step**, not a claim that the original game checks this particular key or that a fully extracted `$A640` coroutine already handles input.

## Native original code, fixtures and remaining source gaps

No new original instruction bytes are falsely counted in Pass 63. The inherited exact original `$A55E`, `$A58A`, `$A6A8`, `$A6D6`, `$A87E`, `$A8A0`, `$A99E`, `$ACE4`, `$C780`, damage/impact, waypoint and car physics paths are retained and checked with the preceding pass's original fixtures. `Stage3B_Original_A640_A6E4.bin` (164 bytes, exact `$A640..$A6E3`) has **no direct player `+$34` Turbo-stock access**: the source-backed fuel/repair `$A6A8` only updates car `+$2D2` damage and `+$2E4` fuel with Crew input `player+$B6`. That does not rule out a different original replenishment entry point. Do not invent a retail pit Turbo refill amount.

Original pit crew event scheduling/injury response (event `$B1A8`, bank `$05`), pit-box collisions and impacts, box alignment/automatic heading correction, scheduler-linked `$A5F4/$A640` lifecycle, Turbo stock initialisation from supplied upgrade records, and graphics/audio still require full original dependency closure. Their absence may account for the owner's inability to bump vehicles from pits or observe crew injury and rotation. The original `$A58A` snap shown here sets position and motion state, **not an invented heading**. Test these only once the native coroutine scheduling is connected.

## Build and owner test

Copy `tests/Stage_3b_Pass63` and `tests/resource_39.bin` together on Amiga. Run the HUNK, press T for manual red; test SPACE/UP Turbo and observe RED stock/BOOST, let red automatically enter the pits, then hold LEFT SHIFT while in box for optional early departure. Observe CPU automatic full pit servicing with F off. P is optional yellow pit test and F is explicitly non-retail field service. RMB exits. Capture full `Stage 3B P63 ...` output and `Echo $RC`.

The supplied source and mechanical builder pass original opcode fixture parity, versioned messages, builder assertions and structural relocation checks locally. Only the owner's actual Amiga result establishes runtime acceptance.
