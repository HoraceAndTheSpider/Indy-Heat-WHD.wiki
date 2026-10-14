# Stage 3B Pass 65 — Original Pit Pickup, Crew Task Admission and Service Completion

14 October 2026 — complete candidate/source-verified record. **Amiga runtime untested as of packaging.** User-accepted baseline is Stage 3B Pass 64, `$RC=0`.

## Authority and scope

This pass uses the actual owner-supplied `Disk.1` (901,120 bytes), unpacked with the project's original File Imploder decoder into the original **73,834-byte** programme, SHA256:

`f17172dab27fa5b33fc61ee26a8efe9a0628ca5fab8806c38b0a27e967c09e1c`

The baseline is the complete original Motorola `.s`, HUNK and builder from `IndyHeat_Stage3B_P64_OriginalEventScheduler_SourceVerified_Amiga.zip`. A clean Pass 64 HUNK rebuild was verified before changing anything. The source for this pass is `tests/Stage_3b_Pass65.s`, and the native 68000 executable is `tests/Stage_3b_Pass65`.

**Owner requirements made mandatory in root `AGENTS.md`:** do not proceed without readable *actual bytes* for `Disk.1` and accepted build; no host rewrites of original gameplay algorithms as final code; allowed final adaptation is memory/address relocation, original-engine input and output contracts and compatible rendering/audio interfaces; track and retire all temporary host placeholders; report newly live code separately from staged original source.

## Newly connected original routines

| Original address / span | Verified source bytes | Pass 65 execution and classification |
|---|---:|---|
| `$A33E..$A365` pit Y-band and control-state reset | **40** | **ORIGINAL/LIVE**: complete unchanged raw instruction block now executes from the real four-car control path, instead of the prior host-comparison sequence; a synthetic RTS bounds the leaf at `$A366`. Source branches remain internal and unchanged. |
| `$A53E..$A551` committed pit approach prologue | **20** | **ORIGINAL/LIVE**: speed-zero, mode-flag masking and latch operation now run. The retail `$A552 BSR.W $ACD8` is **RELOCATED/LIVE** to the already verified original coasting leaf; RTS returns to the already-active `$A55E`/`$A58A` pit geometry and snap. The original `$A556..$A5A7` continuation remains incomplete. |
| `$A640..$A653` pit-crew task producer | **20** | **RELOCATED/LIVE** on the first service entry for each car: original `BCLR #5`, conditional admission, original `$B1A8` task pointer, `$C790` task construction and car-owner assignment at task `+$232`. Outward PC references and the original branch to `$A6A6` are relocated. **The crew coroutine is not running/rendering.** |
| `$A694..$A6A1` servicing-completion flags and player status | **14** | **ORIGINAL/LIVE**: original bit-4 clear and player `+$36=0` now execute on both manual-yellow and automatic exit, replacing equivalent host-generated field writes. A synthetic RTS bounds the leaf before its unscheduled original `$A5F4` coroutine call. |

**Accounting:** 94 newly *live* retail-address bytes, including the original-instruction portions of relocated boundaries. This is substantially smaller than the staged original regions, and is **not** an assertion that the missing full pit/task scheduler has been extracted or that gameplay equivalence is complete. The already live original `$A55E`, `$A58A`, `$A6A8`, `$A6D6`, `$A6E4`, `$C790` and `$CDF4` are reused; do not count them as newly extracted. Host diagnostics and the source-only fixture data do not count as live retail code.

## Larger original source blocks staged, not executing

Two contiguous regions from the actual original executable are now linked and checked mechanically:

- **`$A53E..$A73D` — 512 bytes**, complete pit-approach/service continuation context. This overlaps the smaller live pit leaves above and was retained as a comparison/relocation authority, **not** exposed as a second running service loop.
- **`$B1A8..$B54F` — 936 bytes**, native pit crew, fire, debris, Turbo smoke and related cooperative animation-task source. The `$B1A8` entry now has a genuine pointer admitted by the source-original `$A640` producer, **but its coroutine is not scheduled/executed**. The code contains old relative branches, scheduler callbacks and descriptor addresses and is intentionally not invoked as a normal subroutine.

The staged region total is **1,448 bytes**, including overlaps with previously extracted smaller effect and pit fixtures. It does not represent 1,448 new running original instructions, and these must not be added again to future original-byte completion counts.

## Original source fixtures and checksums

All source ranges are offsets into the unpacked original main image, using file offset `runtime_address - $1000`. The builder checks the entire binary range directly against `Original_Main_Decrunched.bin`:

| Complete fixture | Size | SHA256 |
|---|---:|---|
| `Stage3B_Original_A33E_A366.bin` | 40 | `68f29cb83b0f8425e523aa75e223429d7ed2f825fc482c6a8353aa701abcbf30` |
| `Stage3B_Original_A53E_A552.bin` | 20 | `3b9529066fe3002995c3cc7c31512683cedc8aa7876c46a745952d7ea189745a` |
| `Stage3B_Original_A640_A654.bin` | 20 | `44a2a0edff7a822c2f362658fe09e04c4920acc696a961492f0c7ef997933d3b` |
| `Stage3B_Original_A694_A6A2.bin` | 14 | `353f5996af8e525431c683fa2fa637909feba343cfec6ead0568b341da5dae87` |
| `Stage3B_Original_A53E_A73E.bin` | 512 | `dac069e94a8cbd957567a7f14c73c4677250e435c88f504aa368fc1a227a9cea` |
| `Stage3B_Original_B1A8_B550.bin` | 936 | `d27b9ae33d8d38aed581138b84c5fa3dc6eaefb8b130e76db8d03ae3cbcf94af` |

The source main-image data and all six fixtures accompany the complete executable source in the package. The builder contains the byte-identity assertions and checks the new linked labels. The final Amiga HUNK has additional CODE relocation for the `$B1A8` task-entry address, not a hardcoded retail pointer.

## Changed live integration and remaining host boundaries

1. **Pit pickup-band:** The accepted Pass 64 host emulation of the projected-Y pit rectangle was removed and replaced by the original `$A33E` instructions. They clear the original bit 1, use the original race-owned pit Y entry and retain its 30-pixel band semantics. The host's *diagnostic-only* approach-X equality was corrected to match the source's inclusive half-width test (`BHI` rejects beyond the edge, not equality).
2. **Approach:** Accepted quarter-step and pit-snap original routines remain. The real `$A53E` bitfield/velocity prologue runs first, but the rest of `$A53E→$A640` still uses a temporary cooperative-timing bridge.
3. **Crew:** The original `$A640` event producer now constructs a genuine `$244`-byte native event/task context by the existing `$C790/$CDF4` constructor. Admission is called only when player `+$36` is not already service-state `2` to avoid introducing repeated child tasks in the still-temporary service loop. This guard is a **TEMPORARY scheduling shim**; the retail coroutine must replace it. Child task registration does **not** establish successful graphics/sound/crew animation.
4. **Completion:** Source-exact `$A694` writes replace the corresponding host field writes before already active `$A6D6` release/cooldown.
5. **Not changed:** The original fuel/damage coefficients, Turbo/MPG consumption, four-car physics, AI steering/route preference conditions, collision response, original screen projection and compact bottom gauges are unchanged. No invented route-switch trigger, pit refuel coefficient, collision effect or Turbo replenishment was introduced.

### Explicit remaining temporary closures

**TEMPORARY** original scheduler/time-slice and host-driven pit arrival (`HostAdvanceCommittedPitBox`): replace with original `$A336→$A381→$A53E→$A640→$A6D6` cooperative caller and correct task-yield handling. **TEMPORARY** event pool + no-render child task staging (`Host_C7C6_EventAllocator`): replace with original allocator/task lifetime and coroutine run/retire (`$B1A8`, `$B3EA`, `$B4A0`, `$B520` etc.). **TEMPORARY** manual/automatic pit-release adapter: remove once full service and exit chain can run natively, preserving original status bit7 handling and Route-C termination. **TEMPORARY** host-generated test controls/telemetry are I/O harness, not final gameplay.

Human-controlled pit collection, pit crew injury/knock-out, graphical overlays (debris/smoke/fire) and original pit-box auto-rotation **are not claimed complete**. The A/B preference-swap diagnostic remains unobserved in owner tests through P64; do not manufacture a switch event merely to satisfy a counter. Erratic AI observations likewise remain open until original dependencies are reconnected.

## Native Amiga test and interpretation

Copy `tests/Stage_3b_Pass65` and `tests/resource_39.bin` into the same AmigaDOS directory, run `Stage_3b_Pass65`, then `Echo $RC`. Capture the full P65 report. No source/build script is needed on the Amiga to run the supplied HUNK.

P65 retains all inherited P64 diagnostic categories, but **the prefixes now read P65**. One new line distinguishes crew task admission:

- `Stage 3B P65 CREW: native crew task admitted` — confirms source-original `$A640` task entry and native `$C790` owner association occurred at least once, *not* that pit crew animation was displayed.
- `Stage 3B P65 CREW: no crew task admitted` — no qualifying new service admission was sampled; it is not automatically a failure of the core racing pass.

The operator should watch whether cars still enter/leave the pits, whether ordinary A/B routing and four-car collision movement remain stable and whether the newly connected pit prologue alters behaviour unexpectedly. **P65's build is locally verified only**; owner-run Amiga behaviour and `$RC` remain authoritative.

## Source/build verification and limitations

- The inherited P58–P64 HUNK builder checks pass after updating only the assertions that previously demanded the now-removed host pit-Y comparison; these now demand the exact original `$A33E` byte span.
- All source-fixture checks are from `Disk.1`'s genuine unpacked main image, not a guessed algorithm or handwritten disassembly. Local builder rebuilds the HUNK with normal Amiga HUNK `CODE/BSS` and relocations.
- The new *read-only* `CREW` report is instrumentation and must not be treated as retail graphics acceptance.
- Original external PC branches/calls of the new pit-leaf adapter are explicitly relocated or ended at a synthetic RTS; full retail task control flow is still missing. No instruction-equivalence claim is made for these modified boundaries.

## References

See [[Standalone 68000 Race Engine Extraction Manifest]], [[Standalone 68000 Race Engine Interface Contract]], [[Race, Car and Pit Runtime Structures]], [[Waypoint, AI and Car Behaviour]], [[Stage 3B - Original Race Effects and Event Tasks]], [[Stage 3B - Fuel Damage and Native Pit Service]], and [[Further Investigation]].
