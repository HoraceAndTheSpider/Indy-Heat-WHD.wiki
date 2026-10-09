# Standalone 68000 Race Engine Interface Contract

Updated: 9 October 2026 — Stage 3A: first bounded interface/ownership design, **not yet a compiled or runtime-tested ABI**.

This page is the proposed **input, memory ownership, scheduling and output contract** for extracting the *original* Indy Heat racing routines into an independent Motorola 68000 module. It is a design document, not a claim that the original executable exports these entry points. The primary source of original instruction traces is [[Live Race Memory and Vehicle Contexts]] (Stages 1A–2C). Original race and pit layouts are on [[Race, Car and Pit Runtime Structures]], routes on [[Waypoint, AI and Car Behaviour]], and original asset sizes on [[Track Data and Runtime Setup]]. Outstanding work belongs only on [[Further Investigation]].

## 1. Goal, boundary and evidence levels

**Goal:** Run one race at a time from **specified, already supplied data files**, with the original 68000 racing, car movement, collision, route, AI and pit logic driving four cars. Do not require the original championship, menu, shops, `Disk.1` loader, resource directory, or WHDLoad slave to run the race. The host can be a small Amiga test program or a 68000 emulator harness, but the *racing engine* must not link back to the retail executable.

A separate potential future project is a **complete HTML5 reimplementation** using the knowledge gained here. It is **not** part of this module, and the interface is not to be designed around JavaScript, browser graphics, or replacing the 68000 physics. Likewise, changing the cars, visuals, rendering performance or rules is **subsequent** work, after original-function parity is demonstrated.

The following vocabulary is used deliberately:

- **ORIGINAL / proved:** a genuine 68000 instruction, data offset, layout or control path established in Stages 1A–2C.
- **CONTRACT / proposed:** how an independently linked module and its host ought to communicate. Names such as `IH_Init` or `IH_Tick` below are *design labels*, **not** names/addresses exported by the original game.
- **TBD:** a required dependency or ABI detail not yet disassembled, implemented or validated. Do not silently replace it with plausible game logic.

### Non-negotiable original behaviour for the first build

Keep four task/car contexts, original route A/B/C topology and explicit boundary records, actual pit-target positions, original per-car player association, native AI/vehicle update call order, and cooperative continuation semantics. Use one deterministic retail race and its real assets as the **reference test case** before extending to custom tracks. Avoid feature work or game balancing during extraction.

## 2. The supplied-file boundary

The host is responsible for loading and validating a complete set of data **before** calling the engine. The engine consumes an *in-memory pointer graph* derived from those files. That graph must use **68k big-endian fields, even-aligned words/longs and valid 68000 addresses**. Do not confuse disk-encoded bytes with the original in-memory representation.

| Logical supplied object | Native layout / established rule | First-build disposition | Owner |
|---|---|---|---|
| Active race definition | **One `$82`-byte race record**; three `$0C` route descriptors, pit pointers, starting coordinates, limits, resources and display metadata. | **Required**. Host creates a writable instance with all pointer fields relocated. | Host owns input; engine reads and may update race-derived state only by documented rule. |
| Routes A, B, C | Ordinary **six-byte** runtime waypoint records, plus explicit boundary records. Runtime bytes are ones' complement of authored/storage bytes; `+4.w` is a *relative link delta*, not an absolute pointer. | **Required**. Preserve actual graph topology, descriptor start/end/count and sequence/AI marker bytes. | Host allocates prepared buffers; engine must not change their ownership. |
| Four pit records | **4 × `$16` = `$58` bytes**; full signed 16.16 service X/Y and board X/Y, two screen words and pit-side word. | **Required**, linked by `race+$32.l`. | Host input. |
| Four players | **4 × `$124` bytes**, with initial driver/control/upgrade state. Includes mutable race and championship statistics. | **Required**. Initialise from supplied player/driver data; persist (or return) the mutated records across a sequence of races. | Host owns durable records; engine may write precisely mapped gameplay/stat fields. |
| Surface map | Packed **2bpp**, `$1180` bytes; 160 × 112 logical 2 × 2 cells; classes 0..3. | **Required for behavioural parity**; supplying a graphic placeholder is not acceptable. | Host input. |
| Recovery/heading map | **40 × 28 bytes = `$0460`**; 8 × 8 gameplay-cell heading/recovery data. | **Required** for recovery/collision responses. | Host input. |
| Background/foreground | 320 × 256 backdrop (five planes in retail) and 320 × 256 1bpp foreground/occlusion. | Their raw assets are required for **retail presentation**, but whether physics directly requires every plane is **TBD**. Headless harness must not fabricate collision data from the picture. | Host/presentation adapter. |
| Static programme tables | E.g. heading/displacement lookup at original `$E310`, other arithmetic/AI tables, fixed routines, effect descriptors. | **Required wherever called**; move/copy/relocate with extracted code rather than regenerate approximations. | Module read-only image or explicit host-provided table bundle. |
| Car and effect sprites / audio samples | Race car bank `$38`; associated pit, board, flag, smoke/spray and sound data. | **Optional for a headless first race only if** all corresponding presentation/audio calls are cleanly intercepted; never leave null pointers in live original calls. | Presentation/audio adapter. |
| Championship playlist, menus, shop UI, driver portrait previews | External game flow, not the one-race update model. | **Not required for the first standalone race**. Player upgrades must be finalised in the supplied player records. | Host, if wanted later. |

**Native race pointer offsets (ORIGINAL):** `race+$00/$0C/$18` route descriptors; `race+$28.w` lap total; `race+$32.l` pit block; `race+$36/+3A/+3E/+42.l` are **resource-directory-entry-related pointers in the original** rather than four direct raw bitmap pointers; `race+$62/$66.l` starting 16.16 origin; `+$6A.w` grid X sign; `+$6C.l` route A/B polarity. A future loader/adapter must either build original-compatible resource entries or patch *specific proved consumers* to a new descriptor. **Do not simply put raw Surface/Recovery pointers into the existing record and assume native loader code will accept them.**

**Route validation (ORIGINAL requirements, proposed host validation):** independently check buffer bounds, each six-byte link's in-buffer or legitimately shared-boundary target, relative-delta overflow, descriptor ordinary counts, explicit boundary records and any legal A/B/C overlap. **Route C need not be closed**. Same-point links and deliberately repeated sequence values must not be rejected without a proved consumer constraint. The route's first tail byte contains the existing minimum-previous-sequence guard, *stored doubled*. Sequence `0..3` remains the game's lap-wrap range; this contract does not invent a flag-line crossing requirement.

**File names and a container format are not fixed in Stage 3A.** An input directory might contain prepared race/route/pit/player/surface/recovery binaries and optional graphics/audio, but that is a *host packaging decision*, not a new authoritative game format. Stage 3B should map the existing circuit package and native resource bytes into the pointer graph **without changing the circuit editor's package format**.

## 3. Proposed host-to-engine interface (conceptual, not an assembled ABI)

The externally visible surface should be **small and one-race-scoped**. The first pass proposes these logical operations; D-register/A-register assignments, stack policy, exact return codes and symbol names remain a later ABI deliverable.

| Proposed operation | Input | Output / state | Restrictions |
|---|---|---|---|
| `IH_Initialise` | Context/workspace, allocator region, callback/host-service table, immutable static tables. | Module ready, no active race tasks. | No original Amiga OS, I/O, disk load, menu or global interrupt-vector installation. |
| `IH_BeginRace` | Fully validated active race pointer, routes, pits, four player pointers, surface/recovery descriptors, optional presentation set. | Four allocated A5 contexts and a running race; initial state/event. | One race at a time; all external buffers valid for the full race. |
| `IH_Advance` / `IH_Pulse` | One declared host timebase event and current controls. | Resumed cooperative tasks; state/events made observable at safe points. | **TBD scheduling contract**. Must not assume an original car update equals one video frame. |
| `IH_ReadState` | Destination buffer / snapshot request at a scheduler-safe point. | Per-car state, lap/finish status and any pending semantic events. | Read or copy only; no host writes into the A5 task stack. |
| `IH_RequestStop` | Normal end, cancellation or host shutdown request. | Generation invalidation and orderly task exit, with explicit completion status. | Respect original A5 status bits 6/7; do not free occupied stacks while executing them. |
| `IH_Reset` / `IH_Shutdown` | A completed or successfully stopped race. | All car allocations freed/unlinked; no live callbacks into unloaded buffers. | No persistent stale car pointers; player statistics retained/returned as agreed. |

These are **logical contracts**, not an instruction to implement six new functions immediately. A first assembler harness may combine operations if necessary to preserve original coroutine execution. Every exported entry must define which registers it clobbers, whether it can be called from an interrupt, who owns stacks, and whether the engine may call host services while the scheduler is active. No such complete register ABI is proven yet.

## 4. Memory ownership and lifetimes

The simplest safe first extraction is a **private, host-allocated A6-compatible workspace** rather than pretending the whole original game's `$4ADA` bytes are race-only state. The **original** initial A6 value is `$E590` and that global workspace was zeroed on game startup. A standalone implementation should **assign A6 to the address of a private workspace**, preserving known relative offsets until a narrower field map has been verified. `$E590` is evidence of the retail build, **not** a mandatory fixed address for the new host.

| Region or object | Original size/relationship | Proposed ownership and duration |
|---|---|---|
| Static extracted text/read-only tables | Original decompressed code/image and table locations; size after linking **TBD**. | Module-owned for the lifetime of the engine instance; all PC-relative and absolute addresses need relocation audit. |
| A6 global compatibility workspace | Original clear span **`$4ADA`** (includes game-wide globals/stack-related space). | Host allocates private zero-initialised workspace on module init. Start conservatively; shrink only after a demonstrated field/stack ownership map. |
| Scheduler roots | `A6+$18D0` and `+$18DC`. | Engine-owned, per-instance; not interchangeable with four car tasks. |
| Shared generation and timebase | `A6+$18C4.w` (epoch), `A6+$18EA.l` (timebase), task count `A6+$18E8.w`. | Engine-owned; host advances time through an explicit service, **never writes arbitrary internal A6 offsets**. |
| Four car coroutine blocks | **Four independent `$31A` requests**, allocator rounds to eight bytes; linked A5 contexts with private stacks. | Engine creates and frees every race; the allocator need not put them contiguously. |
| Per-car relationship pointers | `A5+$2E6.l` player, `+$2EA.l` pit, `+$2F2.l` route, `+$2FC.l` waypoint; `+$304/+308/+30C.l` peers. | Engine constructs; cross-context pointers are invalid when a car exits. |
| Car task epoch | `A5+$20C.l` points to `A6+$18C4`, `+$210.w` snapshots epoch, `+$214.w` is allocation size. | Engine-owned; host stop requests must go through its race lifecycle. |
| Four `$124` player records | Static A6-relative in retail; engine mutates some fields. | **Persistent input/output across races**, not freed with car tasks. Host can copy into engine-owned compatibility memory and copy back only documented mutable fields. |
| One `$82` race/pit/route input set | External pointer graph. | Host keeps immutable data live through car exit; releasing it during the grace period would be use-after-free. |
| Presentation/audible output buffers | Amiga-specific lists, DMA/Copper and resource entries in original. | Host adapter owns, or module uses a local events/snapshot buffer. No default hardware access in headless mode. |

The original race exit is **source-proven**:

```asm
$C7FC  LEA       $18C4(A6),A2      ; shared generation word
$C800  MOVE.L    A2,$020C(A0)     ; store pointer in new car context
$C804  MOVE.W    (A2),$0210(A0)   ; capture generation

$CCD2  MOVEA.L   $020C(A5),A0
$CCD6  MOVE.W    $0210(A5),D0
$CCDA  SUB.W     (A0),D0          ; Z=1 while unchanged

$6696  ADDQ.W    #1,$18C4(A6)     ; invalidate car tasks
$66A2  MOVEQ     #$14,D0
$66A4  BSR.W     $CD44             ; 20 timebase-tick grace wait
$66AC  BSR.W     $58DA             ; separately release track assets

$A332  BRA.W     $C874
$C874  BRA.W     $CD18             ; unlinks task, frees through $B900
```

**New host rule (CONTRACT):** `StopComplete` should be reported only when the scheduler roots and task count establish that the four **current-race** car contexts have left the scheduler and have been freed. The original 20-tick wait is an observable grace interval, **not by itself a memory-safety proof**. Avoid reading old A6 car-pointer slots after termination; those may contain stale addresses. On a cancellation/timeout, keep input buffers alive until tasks have finished or perform a separately verified forced-shutdown procedure (not yet designed). Stage 2C source proof stands; the host needs its own completion assertion.

## 5. Scheduling, time and input

The **original** `$CD0C` task switch saves/restores each task's A7; `$CD02/$CD08` enter two different scheduler roots. The level-3 handler at `$6B96`, installed into vector `$006C`, touches Amiga hardware and uses `$CD08` on the interrupt path. `$CD44` waits on the `A6+$18EA` timebase; `$CD5A` counts cooperative yields. A free-standing module must preserve this ordering either with the original cooperative scheduler on a host-supplied tick mechanism **or** with a separately proven equivalent adapter. It cannot replace it with four conventional subroutine calls and claim identical results.

Stage 3A proposes that the **host owns the clock source**, while the **engine owns the scheduling state**. Inputs should enter via a host-visible mailbox/control buffer **sampled at a defined scheduler boundary**, not by injecting keystrokes into original CIA hardware or writing A5 internals. The exact original human input bit fields and CPU selection path are **not yet fully mapped**; Stage 3B must follow their consumers before defining the control buffer's bytes. CPU cars should continue to use their original AI routines; do not precompute steering outside the engine.

```text
Host supplies: loaded/validated data, memory, tick notifications, human input
       |
       v
68000 module: original race/AI/physics + scheduler + four A5 car tasks
       |                         ^
       v                         |
State/events and service requests (graphics, audio, allocator, timing)
       |
       v
Host adapters: snapshots, optional Amiga rendering/audio, test logging
```

**Important:** Do not make `IH_Advance` run arbitrary nested original interrupt code directly from an unsafe caller. An interrupt-safe entry, save set, A7 switch rules, and the way `A6+$18EA` is advanced must be specified and tested first. The original game writes `$006C`, `$DFFxxx` and uses `$6C52` for register scratch; those operations are *not permitted* as uncontrolled side effects of the independent core.

## 6. Engine-to-host outputs

Outputs should reflect **original state and effects**, not require the original display list to exist. A first harness may use a passive snapshot plus a bounded event queue; exact binary layouts are proposed after consumer verification.

| Output class | Original anchor | Host-facing representation to define |
|---|---|---|
| Four-car position and orientation | `A5+$250.l` X, `+$258.l` Y, `+$254.l` vertical component, heading `+$272.w`; screen coords `+$216/+$218` as mapped. | Signed world coordinates, heading and projected screen position in a stable per-car snapshot. |
| Speed/motion | `A5+$246.w` speed, `+$244.w` acceleration/braking delta, `+$24C.w` ceiling; movement longs `+$25C..+$26C`. | Raw deterministic fields first; optional derived MPH later. |
| Progress and result | `A5+$316.b` previous sequence, `+$318.w` lap; mutable `player+$26` and status; `A6+$45BD.b` shared finish. | Live lap/progress, finish/result notification and final player statistics, preserving 13/14 internal sentinel semantics rather than exposing that as a user-facing lap count. |
| Route/pit | `A5+$2F2/+2FC.l`, `+$2EA.l`, existing pit state. | Route identity and pit status once full bit/timer decoding is established. |
| Car image/frame | Resource `$38`; normal heading/frame path `$AB22/$AB24`. | Sprite-bank/frame and world/screen draw command **only if** presentation logic is retained or intercepted. |
| Collisions/terrain, turbo and fuel | Existing original effects/AI paths; some per-car fields not yet named. | Semantic event + measured raw data after callers are identified; **do not invent** effects or states from approximate physics. |
| Audio and presentation | Original sound descriptors around `$D0CC`, hardware handlers and `$38/$05/$08/$0F` resources. | Optional event ID and parameters; no direct Paula/Blitter calls from the headless core. |
| Errors/health | Scheduler count `A6+$18E8`, allocator state, route validation. | Error codes for invalid inputs, allocation exhaustion, unsafe stop and unresolved presentation dependency. |

The host must never receive a live A5 pointer as a durable ownership token: heap positions can be reused after race termination. Copy snapshots or use a generation-tagged per-car ID `0..3`. The initial engine should expose **raw original fields** alongside any friendly display values to make differential tests meaningful.

## 7. Static dependency / relocation checklist for Stage 3B

Stage 3A does **not** claim a self-contained code slice has already been identified. Before building, make a finite **routine manifest** recording *every transitive call, table and external hardware read/write* from the selected entry and car update paths. Start from **already traced anchors**, not a whole-Disk.1 rediscovery:

| Original entry/path | Why it must be included or adapted |
|---|---|
| `$6574` selected-race runner, `$9D48` car constructor | Separate pure race setup from championship and presentation setup; determine true standalone entry. |
| `$A16C/$A176/$A180/$A18A` task stubs, common `$A194` car start | Preserve four player-to-car assignments and initial grid/route/pit setup. |
| `$A6FE`, `$A70C..$A730`, `$A7CE->$CCD2` | Exact conditional update and generation checks; include transitive AI/physics/pit/collision callees. |
| `$CD02/$CD08/$CD0C`, `$C776/$C7C6/$CDC8`, `$CD18->$B900` | Cooperative stacks, links, allocation, stop and free; retain epoch counter protocol. |
| `$CD44/$CD5A`, `$6B96` handler | Replace IRQ/vector/timebase interface without changing ordering; identify safe adapter entry. |
| `$AA1C..$AA58` lap reconciliation; `$665C..$66B0` exit | Preserve original retail 13/14 finish logic initially. **Extended race totals need a separate compatibility rule**; do not unknowingly inherit early finish at 14. |
| `$B042` vector routine and original `$E310` table | Keep table bit-for-bit with integer arithmetic and signedness. |
| `$58DA->$BB1A`, resource pointer consumers | Keep assets valid through teardown; translate original directory-entry pointers or intercept exact loader/caller boundaries. |
| `$AB22/$AB24`, `$D0CC` sound descriptors, `$6C52` scratch | Separate graphical/audio/hardware effects and provide relocated writable scratch if an original handler is retained. |

Mark each dependency `COPY_UNCHANGED`, `RELOCATE_DATA`, `ADAPT_SERVICE` or `EXCLUDE_AFTER_PROOF`, and record original address, called-from evidence, required register state, data reads/writes and first harness test. **No blanket NOP-ing** of graphics/audio is permissible without verifying whether the routine also affects gameplay state or coroutine scheduling.

## 8. Staged acceptance tests for an independent engine

A practical acceptance sequence, with each pass yielding executable evidence and updated Wiki output:

1. **Stage 3B — finite dependency/ABI manifest.** Prove the minimal 68000 code/data closure and specific host-call boundary; map missing human input, CPU AI choice and frame source. Freeze a *versioned* actual ABI **only after** assembly/build feasibility. This is the next research milestone.
2. **Stage 4A — minimal executable harness.** Load one retail circuit's fully resolved inputs; initialise four original car tasks; run an externally driven tick loop; verify register/stack safety and snapshots. Native 68000 code, not a JavaScript physics rewrite.
3. **Stage 4B — parity tests.** Compare initial car coordinates, first waypoint, speed, heading, deterministic AI update sequences and lap/pit transitions against the same original retail race; log original integer/16.16 values, not screenshots alone.
4. **Stage 4C — finish and repeatability.** Complete a race, verify `+$18E8` and scheduler-list retirement after generation change, ensure original or deliberately adapted 20-tick grace period, release race assets only when safe; run a second race without a full module reinitialisation.
5. **Later optional interfaces.** Wire rendering/audio separately and test selected custom circuits. Only then consider altering graphics, performance or gameplay, and separately consider the future HTML5 implementation.

First-run acceptance is **behavioural evidence from an original-system or 68000-emulator harness**, not successful static disassembly alone. An invalid prepared pointer or a missing host callback is a hard failure; the engine must not silently load a retail fallback or continue with invented maps.

## 9. Stage 3A decisions and exact remaining gap

**Established as the initial design direction:** a host-loaded, self-contained 68000 race module; one `$82` native-compatible active race record and its fixed inputs; four `$31A` coroutines; persistent `$124` player records; engine-owned A6-compatible scratch and scheduler; host-owned external data and tick; host-facing copied state/effect outputs. These are **proposed extraction contracts** grounded in the proven original structures, not executable code yet.

**Not decided and not claimed:** exact register-level exported ABI; final prepared-file names/container; minimum A6 workspace after pruning; exact interrupt/coroutine adaptation; complete transitive 68000 routine and static-data manifest; original human input byte contract; handling of extended `14+` lap totals; and verified two-race memory safety. Their single canonical to-do list is [[Further Investigation]].

**Stage 3A ends here.** Do not start a broader redesign, add new game features, or treat this document as evidence that a standalone executable has been implemented.


## Stage 3B: explicit Amiga-native target and extraction boundary (9 October 2026)

**Target clarification:** the reusable engine will be **original Motorola 68000 assembly used by another Amiga program**. A native Amiga HUNK executable/linked module is the first planned integration artefact. FS-UAE/WinUAE can verify it, but are **not** the host platform; HTML5 remains a separate, later project. The host may use AmigaOS/Exec services and a native chipset graphics/audio backend; the engine must not blindly retain retail fixed interrupt vectors, low-memory writes or OS-unfriendly startup instructions.

Stage 3B has now started the *real source-address extraction manifest* on [[Standalone 68000 Race Engine Extraction Manifest]]. It records the direct ordered update group, the proved `player+$20.l -> MOVE.W (A0),A5+$2E0.w` input seam (`$A38A..$A394`), `$A87E` control branch, Surface/Recovery original A6 reader pointers, original `$B042` table, and the interrupt-vector/IRQ scratch relocation trap. The proposed Amiga service veneer keeps A6/A7 private to original coroutines; a native Amiga host owns files, chip/CPU memory and its chosen clock/IRQ service. Any explicit `IH_*` ABI names remain **proposed, unassembled**, not original-game exported functions.

**Stage 3A's phrase 'headless first' refers only to an optional Amiga diagnostic configuration**, never a PC-centric game reimplementation. Amiga graphics, sprites, Paula sound and original presentation remain legitimate integration targets after their mixed gameplay dependencies are identified. The source-level Stage 2C shutdown findings stand unchanged. Stage 3B's direct-call map is not yet a complete transitive link manifest, so the next step is bounded nested-callee/input/IRQ completion and a real Amiga assembler build check, not changes to gameplay or browser tools.

