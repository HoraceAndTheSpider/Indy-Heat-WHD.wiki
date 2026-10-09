# Standalone 68000 Race Engine Extraction Manifest

Updated: 9 October 2026 — **Stage 3B / pass 3: source-proven control-source mode, control-bit effects and original boost/steering processing.** Passes 1–2 retained. Native Amiga linkable closure and assembler/runtime acceptance remain open.

This page builds on [[Standalone 68000 Race Engine Interface Contract]] (Stage 3A) and [[Live Race Memory and Vehicle Contexts]] (Stages 1A–2C). It identifies what can be retained from the *original* Indy Heat Motorola 68000 racing code, what requires a narrowly defined Amiga service boundary, and exactly which code dependencies still need tracing before a linkable module exists. The aim is **another Amiga program using this engine**, not a CPU emulator embedded in an HTML5 game or a rewrite of the physics in C/JavaScript. Original race/pit layouts are on [[Race, Car and Pit Runtime Structures]]; encoded waypoints on [[Waypoint, AI and Car Behaviour]]. Only genuinely unresolved work is on [[Further Investigation]].

## 1. Target and extraction rules

**Target machine: Motorola 68000 on the Commodore Amiga.** The first integration host is a **native Amiga executable** which loads prepared race data, allocates memory, obtains controller state, starts the race module, and optionally renders through an Amiga graphics/sound backend. FS-UAE/WinUAE are *test environments for Amiga code*, not alternative target platforms. Retain original fixed-point calculations, tables, car tasks, player association, route data and AI. The subsequent *separate* HTML5 game idea does not affect this code or interface.

An AmigaOS-friendly host is the preferred first test container. A WHDLoad/bare-metal adapter could be written later, but must not be assumed to behave like an AmigaOS task or to share the same interrupt ownership. **Do not transplant the original startup vector writes, supervisor setup or direct DMA initialisation into a program that is meant to coexist with AmigaOS.** Likewise, do not forbid use of **genuine Amiga chipset rendering**: it remains a supported backend, but its memory, DMA, interrupts and timing must be owned explicitly by the Amiga host.

Four labels classify *proposed treatment*, not proof that a routine is already linkable:

- **RETAIN:** copy or carefully transcribe the original 68000 instructions and internal calls, after a complete relocation/dependency check.
- **RELOCATE:** preserve original bytes/tables/layouts but give them new bases and adjust absolute operands/relocations.
- **ADAPT:** install a narrow Amiga-facing service veneer around code requiring external state, OS, interrupt, memory or drawing/audio services. This is **not** permission to approximate physics.
- **HOST:** outside the reusable racing module (loader, championship, Gasoline Alley, file I/O and application UI); provide prepared input state instead.

Nothing below means that a single contiguous slice of the original image can already be lifted unchanged. Original source evidence uses **runtime addresses** of the decrunched retail program (`Disk.1` main program loaded at `$1000`; original main image `$1206A` bytes). Numeric addresses name **evidence locations**, not guaranteed addresses of the new assembly output.

## 2. Verified root and one-level call manifest

**Extraction root:** the four existing car entry stubs and their shared update logic. Keep the original race setup and stop/finish protocol, but let the host own application flow. Below are direct edges evidenced by the original program; the unlisted calls *inside* these targets still require a controlled next-pass transitive closure. **This table is a finite audited first-level manifest, not a false claim of every nested callee.**

| Original code anchor | Direct consumers / original effect | Treatment | Exact boundary for the new Amiga module |
|---|---|---|---|
| `$63B0 -> $6574` | Original selected-race runner; `$65EC -> $9D48` constructs cars; `$6696` bumps task epoch; `$66AC -> $58DA` unloads assets. | **ADAPT** | Split race start, status, finish and retirement from menus, presentation sequences and original loader. Do not simply export `$6574` as a callable AmigaOS subroutine. |
| `$9D48..$9DE4` | Four calls to `$C776`, four A6 pointer-slot assignments and the 12 peer pointers. | **RETAIN + RELOCATE** | Supply prepared race/player/pit pointers; preserve original non-numeric allocation order and independent `$31A` contexts. |
| `$A16C/$A176/$A180/$A18A -> $A194` | Individual per-car entry points with player/pit assignments; reads race record via `A6+$3DD6`. | **RETAIN** | Newly created A5 task stack and car pointer ownership remain internal. |
| `$A2F0 -> $AB56` | Per-task state/presentation/progression helper. | **RETAIN**, nested seam **TBD** | Verify mixed gameplay/presentation side effects before diverting rendering. |
| `$A2F4 -> $A336` | Car control, AI, route and status dispatch. | **RETAIN**, inspect input leaf | Runs with correct A5, selected player and route state. |
| `$A2F8 -> $A6FE` | Conditional main update; `$A7CE -> $CCD2` returns epoch comparison; `$A2FE` yields at `$CD0C`. | **RETAIN** | Cannot turn into four ordinary calls from an AmigaOS stack without changing the coroutine contract. |
| `$A70C -> $A854` | Per-car tyre/handling preparation. | **RETAIN** | All integer operands / upgrade coefficients required. |
| `$A710 -> $A87E` | Steering/control state, with `$A8A0` and `$A916` branches. | **RETAIN** | Document original player/input word and mode selection, then feed via Amiga host. |
| `$A714 -> $AA5A` | Forward speed integration and clamp. | **RETAIN** | `A5+$244.w/+$246.w/+$24C.w` stay unchanged. |
| `$A718 -> $AAB0` | Heading/vector integration; includes `$B042` lookup and X/Y updates. | **RETAIN + RELOCATE** | Keep original integer table, positions, shifts and flag behaviour. |
| `$A71C -> $A82A` | Additional per-car helper. | **RETAIN; nested dependencies TBD** | Examine all writes before declaring presentation-only. |
| `$A720 -> $A7D2` | Player/race/counter-dependent helper. | **RETAIN; nested dependencies TBD** | May affect gameplay/statistics; never remove on sight. |
| `$A724 -> $AB56` | Another per-car helper invocation. | **RETAIN; nested dependencies TBD** | Preserve temporal call order. |
| `$A728 -> $AB22` | Normal `$38` car frame selection, derived from heading and screen position. | **ADAPT output after proof** | Keep state/frame selection; let Amiga rendering backend consume it. |
| `$A72C -> $A9D2` | Pit/control countdown updates. | **RETAIN** | Must remain active with graphics disabled. |
| `$A730 -> $AB68` | Multi-wheel/collision/surface/recovery processing. | **RETAIN; nested dependencies TBD** | Do not treat collision as a disposable visual effect. |
| `$A7B0 -> $4814`, `$A7C0 -> $4714` | Two direct calls from car presentation/update tail to earlier display-related routines. | **ADAPT after tracing** | Their register and memory side effects need individual proof before replacing hardware drawing. |
| `$AA1C..$AA58` | Current lap reconciliation and retail `13/14` terminal marker; sets A6 finish gate. | **RETAIN** | Initial parity uses retail lap totals; non-retail `14+` logic requires a separately proved compatibility rule. |
| `$CD02/$CD08/$CD0C/$CCD2` | Primary/secondary scheduler roots, per-task A7 switch, epoch comparison. | **RETAIN + ADAPT entry** | All execution occurs inside one controlled engine scheduling environment. |
| `$C776/$C7C6/$CDC8` | Scheduler-aware allocation; task metadata and epoch binding to `A6+$18C4`. | **RETAIN or precise allocator veneer** | Never replace original car stacks with flat records. |
| `$A332 -> $C874 -> $CD18 -> $B900` | On generation mismatch, each car finalises player statistics, unlinks its scheduler node and frees its allocation. | **RETAIN / ADAPT allocator** | Wait for actual task retirement before unloading Surface/Recovery. |
| `$CD44/$CD5A` | Wait against `A6+$18EA` ticks / count yields. | **RETAIN** | Clock increments must be supplied at a defined, safe point; these routines are not delay loops. |
| `$6B96..$6C50` | Original installed level-3 IRQ including direct hardware accesses and separate scheduler root. | **ADAPT** | Original interrupt handler cannot be installed unchanged into an AmigaOS host. |
| `$58DA->$BB1A`, `$BB1A->$B900` | Resource-directory-owned foreground/surface/recovery release. | **ADAPT/HOST** | For host-supplied assets, host owns eventual disposal; do not pass raw bitmap pointers to original directory-entry routines. |
| `$B042`, original table `$E310` | Integer direction/vector calculations. | **RETAIN + RELOCATE** | Required original read-only table, not an approximated sinusoid. |
| `$AFCA/$B026` | Packed Surface and Recovery lookups through A6 globals `+$4296/+$429A`. | **RETAIN + ADAPT data installation** | Bind *original-compatible prepared runtime map buffers* to the data readers. |

Some anchors have side effects across both gameplay and display. Their provisional classification does **not** authorise deleting them. A follow-on caller/callee inventory must record every *reachable* `BSR`, `JSR`, `BRA` tail jump, computed target, PC-relative table read and absolute address after a genuine disassembly, not merely a byte-pattern search that treats literal data as instructions.

### Original call sequence evidence

```asm
; $A6FE main per-car path; full update group is conditional on race flags
$A6FE  TST.B     $45B0(A6)
$A702  BNE.W     $A73E
$A706  TST.B     $45BB(A6)
$A70A  BEQ.S     $A724
$A70C  BSR.W     $A854
$A710  BSR.W     $A87E
$A714  BSR.W     $AA5A
$A718  BSR.W     $AAB0
$A71C  BSR.W     $A82A
$A720  BSR.W     $A7D2
$A724  BSR.W     $AB56
$A728  BSR.W     $AB22
$A72C  BSR.W     $A9D2
$A730  BSR.W     $AB68
; $A73E then works with the car draw node and global linked list.

$A7CA  BSR.W     $CD0C              ; return to cooperative scheduler
$A7CE  BRA.W     $CCD2              ; tail call to generation test
```

`$A70A BEQ.S $A724` skips the first six helpers if its predicate is true, and `$A702 BNE.W $A73E` skips the main group; this excerpt is a *call-order reference*, not a claim of exactly one full group per vertical blank. The complete proven epoch/teardown code is on [[Live Race Memory and Vehicle Contexts]].

## 3. Real car control source and CPU/human seam

Stage 3B traced a specific, useful **upstream read** that Stage 3A had left abstract. In a branch of the car processing path, the original game reads a word via **the selected player's pointer at `player+$20.l`** and stages it in the current A5 context:

```asm
$A382  BTST       #0,$02DE(A5)
$A388  BNE.S     $A3A2
$A38A  MOVEA.L    $02E6(A5),A4    ; selected player record
$A38E  MOVEA.L    $0020(A4),A0    ; pointer stored in player+$20
$A392  MOVE.W     (A0),$02E0(A5)  ; sample input/control word
; separate mode branch begins at $A3A2; intervening route/state code omitted
```

This establishes an **actual pointer-to-word control-source interface** for this branch. Do not mistake `player+$20` for an inline scalar button field. It also does *not* yet prove who fills the pointed-to word, whether it includes direct CIA bits, or the full bit allocation of steering/throttle/turbo/brake; those require tracing the **writer** of that word and the `$A3A2` alternative path.

The steering/control selector at `$A87E` dispatches on car status bit 0 and a field of the associated player:

```asm
$A87E  BTST       #0,$02DE(A5)
$A884  BNE.S     $A896
$A886  MOVEA.L    $02E6(A5),A4
$A88A  TST.B      $0065(A4)
$A88E  BEQ.S      $A896
$A890  BSR.W      $A916          ; alternate control-processing branch
$A894  BRA.S      $A898
$A896  BSR.S      $A8A0          ; other control-processing branch
$A898  MOVE.W     $02E0(A5),$02E2(A5)
$A89E  RTS
```

The update paths at `$A8A0..$A976` test bits in the current control words, drive heading changes via `A5+$272`, update acceleration `A5+$244`, and examine player speed/handling values. **The existence of two branches is proven; assigning a complete human-versus-CPU protocol based solely on a single bit is not.** For the first Amiga harness, a host-supplied 16-bit control cell can be connected *at this exact read boundary*, with the original AI path still operating. Trace the source and bit meaning before any exported public control ABI is frozen.

Minimal proposed Amiga control adapter (not original game API):

```text
Amiga host polls joystick / keyboard using its normal input subsystem
    -> maintains stable aligned big-endian WORD per human-controlled car
    -> original-compatible player+$20 points to that word
    -> original $A38E/$A392 consumes it at its existing control-sampling point
CPU paths continue running the original $A3A2 and $A87E code
```

This avoids fabricating a new steering algorithm and gives the extraction a concrete first input seam. It is **not** a substitute for completing a writer/bitfield trace or validating that all modes take this route.

## 4. Native Amiga data dependencies (not a PC-style abstraction)

| Reader/owner | Proven bytes or addresses | Required treatment on an Amiga |
|---|---|---|
| Original `A6` workspace | `A6=$E590` in retail; original zeroed span `$4ADA`. | Host allocates an **aligned, writable private workspace**; enter original routines with A6 set to it. `$E590` is retail address evidence, not a hard-coded address requirement. |
| Original task stacks | Four `$31A`-byte contexts; `A5+$08` saved A7; `+$00/+$04` scheduler links. | Allocator supplies valid 68000 RAM accessible to the CPU, with separate stack and linked-task lifetime. The host must not call original code while arbitrary old A5 pointers remain in circulation. |
| Four persistent players | Original A6 offsets `+$3DDA/+$3EFE/+$4022/+$4146`, each `$124`. | Stage 1 initially keep compatible positions within workspace; copy documented mutable player fields out at stop/reset. |
| Selected race record | Original `$82` bytes; live pointer `A6+$3DD6`. | Host creates a writable relocated instance with race route/pit/asset references; not an absolute retail pointer `$5902`. |
| Route table | Three `$0C` descriptors inside race; ordinary six-byte decoded records plus explicit boundary. | Use native 68k big-endian in-memory representation and exact original relative links; validate host-supplied buffer addresses and alignment. |
| Four pit records | Four `$16` records, `race+$32.l`. | Retain 16.16 service coordinates, pit side and all original presentation fields. |
| Packed Surface | `$1180` bytes, 160 × 112 two-bit cells. | Original `$AFCA MOVEA.L $4296(A6),A0` is a verified reader, so the runtime-compatible buffer must remain accessible until all car coroutines stop. |
| Recovery field | `$0460` bytes, 40 × 28 bytes. | Original `$B026 MOVEA.L $429A(A6),A0` is a verified reader, not merely a graphics option. |
| Original heading table | Lookup around retail `$E310`, reached PC-relative from `$B042`. | Put actual constant bytes in module's read-only/data section and preserve integer addressing. |
| Foreground/background | 320 × 256 original masks/bitplanes plus derived sprite/draw node state. | Needed for full Amiga presentation. Do not drop direct raster consumers before classifying them. Logical physics must use Surface/Recovery data, **not** pixels guessed from a background. |
| Rendering and audio assets | `$38` racing cars, `$05` pit crew, `$08` boards, `$0F` flag, original sample descriptors. | If the Amiga host uses chipset rendering/sound, chip-accessible bitmap/sample memory must be **MEMF_CHIP** (or equivalent under a WHDLoad memory arrangement); computation/route data can use CPU-accessible RAM subject to relocation and actual CPU access needs. |
| Heap / resource entries | `$B8A8` allocation, `$B900` free; `$BB1A` frees original directory-entry payloads. | Host allocator uses a private arena or an exact bridge; never free host-owned decoded Surface/Recovery buffers from the car destructor or feed raw asset pointers into `$BB1A`. |

### 4.1 Notable original hardware/absolute-address dependencies

These **original instructions cannot be copied blindly** into an AmigaOS-friendly engine:

```asm
$6230  LEA      $0000E590.L,A6      ; original fixed global base
$62A8  MOVE.L   #$00006B96,$006C.W ; overwrite level-3 vector

$6B96  MOVEM.L  D0-D7/A0-A6,$00006C52.L  ; fixed global IRQ save block
$6C48  MOVEM.L  $6C52(PC),D0-D7/A0-A6    ; counterpart restore
$6C4E  RTE

$6C1E  ADDQ.L   #1,$18EA(A6)      ; original gated tick advance
$6C26  BSR.W    $CD08            ; enters alternate scheduler root
$6C42  ADDQ.W   #1,$18C8(A6)      ; second IRQ-updated global
```

The interrupt handler also touches custom chip registers such as `$DFF09A`, `$DFF01D`, `$DFF080` and `$DFF01E` in its broader execution paths; additional drawing/audio routines touch other `$DFFxxx` addresses. The original saves its registers in **a single image-resident block** at `$6C52`, so it is not proven safely re-entrant. Original low-memory writes and PC-relative scratch are part of the same relocation audit. **Use neither the original vector overwrite nor its unmodified handler as an `exec.library` interrupt server.**

The bootstrap vector write is at **`$62A8`**, not `$62A6` (the latter is the final extension word of the preceding `JSR $D14A`). Keep the actual instruction boundary when relocating the original image.

These are genuine **Amiga hardware dependencies**, not a reason to recast the game as portable software. The host's first adapter may provide an AmigaOS `INTB_VERTB`-style tick source, installed/removed through Exec facilities rather than hijacking vector `$006C`; an AmigaOS-managed interrupt or task cannot safely be assumed to use the original coroutine A7. Alternative later bare-metal/WHDLoad host modes can supply a different IRQ backend behind the same engine-facing clock boundary.

### 4.2 Required first-build clock and execution rule

- The Amiga interrupt handler records a tick/event using its own short, bounded context. **It does not execute arbitrary original car code, perform cooperative A7 switches, call an AmigaOS allocator, or traverse graphics linked lists** unless a separately verified interrupt execution model is implemented.
- The game's main task calls an engine service routine at a safe point. The service resumes original race coroutines with their preserved A5/A7 state, advances the engine's original-facing timebase and collects results. Exactly how one pending VBlank relates to an original `A6+$18EA` tick remains to be measured; **one tick must not automatically mean one physics update**.
- The original `$CD02` / `$CD08` roots are separate. Stage 3C must determine whether the adapter needs an equivalent dual-root schedule or a carefully proven alternative with the same yields and ordering. Changing the IRQ owner must not silently change AI speed, collision cadence or countdowns.
- The host must preserve its own stack and A6 when entering/leaving the module. **A6 is also the library base register used by AmigaOS calling conventions**: original code's A6 global workspace cannot be left installed across calls back into Exec/graphics/audio libraries. Use an explicit entry/exit veneer, with register clobbers and stack ownership documented before freezing the ABI.

This is an Amiga **host-to-engine service boundary**. It is not a request for WebAssembly, SDL, a PC compatibility layer, JavaScript polling, or an emulated 68000 CPU inside the Amiga process.

## 5. Proposed minimal ABI for an Amiga executable (not frozen)

The final exported ABI is deliberately **not yet fixed**, because the original scheduler swaps A7 stacks and the precise interrupt adaptation is not compiled. The *provisional* calling surface for discussion and assembler feasibility is:

| Logical service | Proposed input | Proposed return | Safe caller / memory |
|---|---|---|---|
| `IH_Init` | `A0 ->` aligned config including private workspace base, allocator, optional Amiga render/audio backend. | `D0` status. | Normal Amiga task, engine stopped. |
| `IH_BeginRace` | `A0 ->` prepared race descriptor/pointer graph and four persistent players. | `D0` status. | Normal task; engine builds four car coroutines. |
| `IH_Service` | `A0 ->` pending-tick/control mailboxes; safe-point delivery (possibly no tick). | `D0` status and/or event counts. | Normal task only; engine saves/restores caller's A6 and original A7. |
| `IH_GetState` | `A0 ->` caller-owned snapshot. | `D0` status. | Safe point between coroutine slices; copy fields by car index. |
| `IH_Stop` | `D0` reason normal/cancel. | `D0` pending or complete status. | Normal task; bump epoch, allow old coroutines to retire. |
| `IH_Shutdown` | Context handle. | `D0` status. | Only after no live tasks; safely detach timer/backend. |

`A0` and `D0` choices are **proposed only**. No library-style negative offsets, register-save promise, stack argument sizes, interrupt callable symbol, HUNK export naming, public structure packing or error-number scheme is source-proven. **Do not put this in a production `.i` as a final header until a real 68000 assembler/link test succeeds.** The compiled target should be a **native Amiga HUNK executable and/or a separately linkable 68000 module** used by such an executable, rather than a Linux/macOS binary.

## 6. Finite first-build extraction plan

The first executable baseline must run original code from a real Amiga memory map with real original data, with as little newly authored gameplay logic as possible:

1. **Select one unchanged retail circuit.** Host prepares one `$82` race record, three complete native route graphs, four `$16` pits, four `$124` players, decoded Surface/Recovery and original static tables. No new disk format or editor export revision is required. The Amiga host can load existing raw `.bin` assets and populate the native pointer graph.
2. **Extract the original internal coroutine / allocator services** into relocatable assembly, or use narrowly documented veneers where allocator/IRQ operations cannot operate outside the retail image. Establish address/relocation table and a real BarFly/68000 assembler syntax/build check (or another assembler producing Amiga HUNK). This step has **not** happened in Stage 3B pass 1.
3. **Prepare a small Amiga harness** with its own stack and private A6 workspace; host input-word pointers at the proved `player+$20` sampling seam; tick messages/flag from a registered Amiga interrupt or host timing facility. Preserve 68000 supervisor/user constraints and Exec ownership.
4. **Exercise car creation + initial state** before any display integration: all four A5 allocations, correct A6 player and race pointers, initial route pointers and grid X/Y, `+$18E8` count and stable A7 switching. Use debugger/logged integer fields, not a screenshot.
5. **Run the original movement/AI/route/pit path** without NOP-ing mixed helper routines. Route Amiga display/audio-only effects to an explicit backend *once exact side effects have been proved*. Amiga graphics support is a real integration target, not an afterthought.
6. **Test finish and repeated race** using the proven epoch bump `$6696`, `$A332->$C874->$CD18` and memory-count/list assertions before releasing host asset buffers. Verify that the 20-tick grace period and A5 status bits 6/7 permit all four free operations.

### Smallest acceptance record to capture

```text
Amiga executable / assembler version / CPU configuration / memory placement
Selected retail circuit and original binary data checksums
Original-vs-standalone: car 0..3 initial player/pit/route bindings
Original-vs-standalone: exact first N input samples and A5 speed/X/Y/heading/waypoint bytes
Per-tick: delivered IRQ count; A6+$18EA, A6+$18C4; scheduler roots and task count
Finish: A6+$45BD; individual $CD18 exits; A6+$18E8; returned heap blocks
Second race: fresh four contexts, original-derived state, no stale old task pointers
```

**No parity, build, HUNK output or hardware result is claimed in this document.** Static code observations do not establish that an extracted image already runs under AmigaOS.

## 7. Stage 3B evidence and outstanding Stage 3C boundary

**Source-verified in this bounded pass:** explicit ordered car update calls; sampled word via the selected player's `+$20.l` pointer into `A5+$2E0`; alternate processing branches controlled by `A5+$2DE` bit 0 and `player+$65`; packed Surface and Recovery pointers read via original A6 globals `+$4296/+429A`; original `$B042` heading table relationship; original hard-wired A6/interrupt/vector/scratch dependencies; original per-car epoch task lifecycle already settled Stage 2C.

**New extraction decision, not a rediscovered original fact:** use **native Amiga 68000 assembly and a native Amiga host** with an explicit game-task/interrupt separation; keep the original gameplay code, optionally attach a genuine Amiga chipset display/audio backend, and isolate the original global/supervisor/IRQ setup behind entry/service veneers. The first interface above remains provisional until an assembler and live harness validate it.

**Stage 3B pass 1 ends with a useful, bounded manifest but NOT a complete transitive closure.** Remaining before Stage 4 is a second focused extraction pass to: follow the writer/bit allocations behind `player+$20` and CPU path; finish nested callable/table/absolute-write inventory for the car update group and player-dependent helpers; prove the safe A7/IRQ/main-task return mechanism; build an actual relocatable 68000 assembly slice and HUNK smoke-test. These are retained **only** on [[Further Investigation]]. No original behaviour should be labelled 'presentation-only' before side-effect inspection.

## 8. Stage 3B pass 2 — native Amiga input bindings and second-level call edges (9 October 2026)

**Question for this bounded pass:** what actual *Amiga memory* is addressed by `player+$20.l`, what is the branch relationship between that input and car steering, and which concrete second-level routines become dependencies when the original update group is retained? This is a source-level continuation of the existing Stage 3B manifest, **not** a new porting language or an HTML5 game. Sources: the original decompressed `Disk.1` executable, runtime addresses as defined at the top of this page; established Stage 1–2 layout names are reused without re-proving their origins.

### 8.1 Three original hardware-facing control words are in the A6 workspace

The initialiser `$9DF6` seeds **three particular player records** with **absolute control-word pointers**. The source does *not* initialise `+$20.l` in the fourth (`A6+$3EFE`) player initialisation block in the same way:

| Initialised original player | Initialization at | `player+$20.l` stored | Same address relative to original `A6=$E590` | Status |
|---|---|---|---|---|
| `A6+$3DDA` | `$9E26` | `$0000E5A2` | `A6+$0012` | Original code proved. |
| `A6+$4146` | `$9EEA` | `$0000E5A4` | `A6+$0014` | Original code proved. |
| `A6+$4022` | `$9E88` | `$0000E5A6` | `A6+$0016` | Original code proved. |
| `A6+$3EFE` | `$9F22..$9F5E` | No corresponding `+$20` constant write in this block | **Not established** | Do **not** manufacture a fourth control-word address. |

The original instruction form is unambiguous:

```asm
$9E26  MOVE.L   #$0000E5A2,$0020(A4)  ; player A6+$3DDA
$9E88  MOVE.L   #$0000E5A6,$0020(A4)  ; player A6+$4022
$9EEA  MOVE.L   #$0000E5A4,$0020(A4)  ; player A6+$4146
; A6=$E590 in this retail program; hence $E5A2/$E5A4/$E5A6 = A6+$12/+$14/+$16
```

This is a **critical relocation finding**. Moving the compatibility A6 workspace without fixing these embedded player pointers would leave car input readers dereferencing obsolete absolute `$E5Ax` addresses. A native Amiga engine must construct/relocate **the actual pointer values**, not just move the `$124`-byte player records and assume all their internal pointers remain valid.

The original program also has an **indirect reassignment** of a player's `+$20.l` field elsewhere:

```asm
$7D24  LEA      $0220(A5),A0
$7D28  MOVE.L   A0,$0020(A4)   ; selected player's control-source pointer
```

This is a different, dynamically addressed source from the three fixed A6 words. The containing `$7Dxx` task uses its own A5 context and selected A4 player, so `player+$20` is **a pointer slot**, not a static magic constant or inline controller-bitfield. This pass does not equate the dynamically assigned object with one of the three original joy/keyboard words; its lifetime and conditions must be traced before emulating that mode.

An original interrupt-side helper accesses **exactly those same three A6-relative word addresses**, paired with the same player records (source around `$6D60..$6D82`):

```asm
$6D62  LEA      $0012(A6),A0
$6D66  LEA      $3DDA(A6),A4
$6D6A  BSR.S    $6D82
$6D6C  LEA      $0014(A6),A0
$6D70  LEA      $4146(A6),A4
$6D74  BSR.S    $6D82
$6D76  LEA      $0016(A6),A0
$6D7A  LEA      $4022(A6),A4
$6D7E  BSR.S    $6D82
$6D82  TST.B    $0001(A0)     ; tests the lower-addressed word's SECOND byte
$6D86  BPL.S    $6D90       ; original branch; negative byte takes flag path
; negative-input branch also writes a byte at player+$64
```

The `+$12/+$14/+$16` words are therefore **not hypothetical**: the original executable both assigns their addresses to players and explicitly processes them from its input/interrupt path. But the exact mapping between joystick directions, fire/turbo/brake, keyboard and every bit of the word is **not complete**. Don't invent a standard Amiga joystick-bit encoding as this game's own protocol merely because the target is an Amiga.

### 8.2 Car sampler, branch and state bytes: what is genuinely proved

The first Stage 3B pass established the primary car sampler, which remains correct:

```asm
$A382  BTST     #0,$02DE(A5)
$A388  BNE.S    $A3A2               ; one mode bypasses this word read
$A38A  MOVEA.L $02E6(A5),A4         ; current car's player
$A38E  MOVEA.L $0020(A4),A0         ; current control-source POINTER
$A392  MOVE.W  (A0),$02E0(A5)      ; current 16-bit sample
```

The sampled word feeds two steering/handling paths selected at `$A87E` (the branch uses a *different* state field as well):

```asm
$A87E  BTST     #0,$02DE(A5)
$A884  BNE.S    $A896              ; bypass the $65 gate in this mode
$A886  MOVEA.L $02E6(A5),A4
$A88A  TST.B    $0065(A4)         ; player's transient byte
$A88E  BEQ.S    $A896
$A890  BSR.W    $A916              ; input-handling variant 1
$A894  BRA.S    $A898
$A896  BSR.S    $A8A0              ; input-handling variant 2
$A898  MOVE.W   $02E0(A5),$02E2(A5) ; save last input word
```

Both `$A8A0` and `$A916` read the current and previous control words `A5+$2E0/+$2E2`; they then update car control/heading-related fields, including `+$244` and `+$272`. The bit checks in these routines include tests against **bit 7**, and in the `$A8A0` path additional bit **0** tests. **These are raw source bit tests, not yet a proven semantic mapping of brake/steer/turbo on every controller.**

The interrupt-side helper at `$6CA2` provides a proven *producer condition* for `player+$65`:

```asm
$6CA2  TST.B    $005F(A4)
$6CA6  BEQ.S    $6CB6
$6CA8  MOVEA.L $0020(A4),A0
$6CAC  TST.B    $0001(A0)
$6CB0  BPL.S    $6CB6
$6CB2  MOVE.B   D0,$0065(A4)
$6CB6  RTS
```

Therefore, `+$65` is **not an externally authorised independent button register**: it is also a derived/transient game-state byte, conditionally written from the input-reader path. Its complete producer set and the meaning of the incoming D0 value remain to be fixed before a stable public control-word ABI. Similarly, calling the `$A3A2` alternate processing branch simply “CPU mode” without establishing its exact state-bit producer would be premature; it also handles route/track/vehicle conditions.

**Proposed Amiga adapter seam, not a discovered game export:** for the first parity build, provide correctly aligned **big-endian 16-bit control mailboxes** and install valid word pointers into the appropriate `player+$20` fields; only update mailboxes at a scheduler-safe boundary. Keep the lower/upper-byte meanings and the `player+$5F/+65`, `A5+$2DE` transitions intact. Do not make a null fourth pointer reachable by the sampled-input path. Resolve each initial human/CPU assignment from actual source conditions rather than substituting a new control-choice policy.

### 8.3 Audited second-level dependency edges from the race-car code

The following are direct, original BSR edges at **decoded instruction sites** in the original car routine group, not a claim of full transitive closure. This pass intentionally maps only one more level around the functions already present in Section 2.

| Owner entry or caller | Source-proven nested instruction edge | Extraction consequence / confidence |
|---|---|---|
| `$A336` car/control/route dispatcher | `$A36E->$A53E`; `$A376->$A640`; `$A37A->$A6D6`; `$A39A->$A4FE`; `$A3FA->$A4FE`; `$A40E->$C878`; `$A458->$A4E8`; `$A48E->$AEBA` | Several original route/pit/contact/control decisions; cannot be replaced by a single AI steering callback. **Keep**, with further traversal as required. |
| `$A854` | Reads upgrade-dependent `player+$A0.w`, computes `A5+$248.w`; no further BSR in the short examined leaf. | **Keep** the original integer tyre/handling law. |
| `$A87E` | Branches to `$A916` or `$A8A0`; sample copied to `A5+$2E2.w` at `$A898`. | **Keep**, with input address rebinding; this is a behavioural switch, not a disposable UI routine. |
| `$AA5A` | Direct speed and current cap update of `A5+$246.w` from `+$244/+$24C`; no nested call in examined short leaf. | **Keep**; strong minimal fixed-point parity anchor. |
| `$AAB0` | Direct `$AAB8->$B042`, then signed-coordinate integration into `A5+$250/+$254/+$258`; original table `$E310` remains required. | **Keep + relocate** exact table and source data. |
| `$A7D2` | Conditional `$A806->$ACE4` and `$A810->$6E36`; reads current car's player data and changes speed/counters. | **Keep** until helper effects are inspected; `$6E36` is *not* proven presentation-only. |
| `$A82A` | Writes an A5 braking/speed-related intermediate at `+$24E` and updates mutable fields in the associated `A4` player record. | **Keep**; modifies gameplay/statistics and has no safe graphics-only bypass. |
| `$AB56` | `$AB5C->$B082`, then uses `A5+$216/+$218` after restoring physics positions from task context. | **Retain**; precise meaning of the called geometry helper is for the later low-level closure. |
| `$AB22` | Computes the known racing-car frame number at `A5+$21E.w` using heading `+$272` and Y `+$218`. | **Preserve state derivation** even if first harness doesn't draw sprites. |
| `$AB68` collision/contact group | `$AB76/$AB7E/$AB86/$AB8E -> $AEF0` (four related wheel/contact structures); `$AB92 -> $AD0E`. | **Keep** all four contact calls. Do not mistake wheel processing for an optional dust/spray effect. |
| `$AEF0` wheel/contact helper | `$AEFC->$B042`; `$AF12->$B082` before coordinate/contact work. | **Keep** original vector/geometry tables and contact state; this reaches the same low-level maths as normal motion. |
| `$A7B0`, `$A7C0` in the car display/update tail | Direct calls to `$4814` and `$4714`, respectively; update tail later yields at `$A7CA`. | **Potential Amiga rendering seam**, not yet allowed to replace either call wholesale. Retained registers and A5 player/car/draw-list side effects need confirmation first. |

**Classification caution:** several routines mix telemetry/drawing nodes (`A5+$220`), gameplay position (`+$250` etc.), collision state and original chipset-oriented work. The table does not label unexamined routines “graphics-only”. A complete extraction still requires transitive instruction-boundary disassembly of the final build's *reachable* routines and all PC-relative constants, absolute writes, indirect calls and graphics/sound services. A broad word scan can misinterpret a literal table as a `BSR`—only decoded instruction sites belong in the final link manifest.

### 8.4 What can actually link in a *native Amiga* first smoke build

The initial Amiga executable must be a **68000/HUNK-linked program**, with its own main-task stack and legal memory ownership. BarFly or an Amiga-capable assembler/linker is appropriate; no `.asm`, relocatable object or HUNK produced/compiled in this research pass is represented as a tested output.

**Concrete service boundaries for the first extraction assembly:**

1. **Relocate the embedded player input pointers** at `$9E26/$9E88/$9EEA`, or initialise them at race preparation to host-owned aligned mailboxes within the private A6 workspace. A `MOVE.L #$0000E5A2,...` copied unchanged is **not relocatable** merely because an enclosing code section is linked elsewhere.
2. **Keep A5/A7 scheduler contexts and the epoch protocol** (`$CD0C`, `$CCD2`, `$C7FC`, `$CD18`) within the native engine. A main AmigaOS task must save its own A6/A7 and never let the original coroutine switch escape into Exec library code. The original `+$18EA` timebase is a separate service from VBlank counting.
3. **Provide a distinct IRQ/tick adapter:** a registered Exec-friendly Amiga interrupt/timer path may record a pending event; it must not execute the original `$6B96` handler unchanged. The original absolute interrupt-vector and `$DFFxxx` register writes stay outside the AmigaOS-friendly core until deliberately owned by a native hardware backend.
4. **Leave physics/collision code intact.** Start the assembler extraction with short original numeric leaves (`$AA5A`, `$B042`, `$B082`, and the requisite `$E310` table) as a **build-feasibility subset**, then add their actual callers. A standalone arithmetic leaf working is **not yet** a four-car engine or race simulation.
5. **Keep asset and player pointers stable** until every generation-invalidated car has exited. Front/rear layer, Surface/Recovery and the four `$124` player blocks are separate ownership classes. Real Amiga chipset graphics/sound remain an eventual backend; DMA-visible buffers must be Chip RAM if hardware consumes them, while the gameplay workspace may use appropriately allocated non-DMA memory.

**Assembly/ABI proof still outstanding:** no known executable, assembled object, HUNK relocation listing, real safe A7-to-host coroutine return path, full original human/CPU control bit map or exact interrupt-to-update cadence is yet demonstrated. These are specific next build prerequisites—not a reason to revisit Stage 1A–2C.

### 8.5 Status and next bounded pass

**Stage 3B pass 2 resolved:** the native three-word A6 input-mailbox addresses and original player pointer initialisation; separate temporary reassignment of `player+$20`; interrupt-side correlation with the A6 words; the `$A8A0/$A916` controller-processing choice; and a second-level **bounded** car/physics/contact call manifest. These are actual instruction/pointer findings that survive a future native Amiga build.

**Not yet closed:** full input bits and AI/human selection producers, all transitive function/data/absolute-address relocation edges, safe coroutine scheduler entry/return under AmigaOS, and a compiled relocatable/HUNK smoke test. Stage 3B remains open for a focused next extraction/build pass. Stage 4 is not yet started.

## 9. Stage 3B pass 3 — per-car controller-source selection and original input-bit semantics (9 October 2026)

**Bounded question:** How does the original car decide between a pointed-to input word and its own generated control state, and exactly which bits do the original `$A8A0` and `$A916` paths consume? This pass follows *the existing original code*, using the runtime address convention from Sections 1–8. It neither supplies a new controller encoding nor revisits the input addresses and route encoding settled earlier.

### 9.1 Car creation proves the source-selection bit's initial producer

Car entry points `$A16C/$A176/$A180/$A18A` converge at `$A194` and store the selected player record in `A5+$2E6.l`. At the shared initialisation around `$A1E0`, the game clears two task-local state bytes, then tests the selected player's `+$5F.b`:

```asm
$A1E0  SF       $02DE(A5)             ; clear car input/mode flags
$A1E4  SF       $02DF(A5)
$A1E8  TST.B    $005F(A4)             ; selected player field
$A1EC  BNE.S    $A1F4               ; nonzero: leave bit 0 clear
$A1EE  BSET     #0,$02DE(A5)        ; zero: set mode bit 0
$A1F4  MOVE.W   #1,$0026(A4)         ; common initialisation continues
```

Later, the shared car update follows precisely that bit:

```asm
$A382  BTST     #0,$02DE(A5)
$A388  BNE.S    $A3A2               ; mode bit 0: bypass pointed-to sample
$A38A  MOVEA.L  $02E6(A5),A4
$A38E  MOVEA.L  $0020(A4),A0         ; source pointer, not a button word
$A392  MOVE.W   (A0),$02E0(A5)      ; externally supplied 16-bit sample
; $A3A2 onward: original route/AI-state-derived alternate processing
```

**Verified producer + consumer:** `player+$5F.b = 0` sets `A5+$2DE` bit 0 at construction, selecting the **internally generated** control path at `$A3A2`; a nonzero `player+$5F` leaves bit 0 clear and enables the input-word read through `player+$20.l`. The code therefore explains *why the fourth player's initialiser need not contain a fourth permanent `$E5Ax` input address*: the original code has a mode that does not dereference the pointer. The source **does not** justify a universal 'fourth player is always CPU' rule—player assignments and task flags must still be read from the current race state. Similarly, the bit could be modified after initialisation; this section proves its *initial* producer, not an unchanging lifetime condition.

**Design consequence:** input mailboxes are compulsory only for a car which actually executes the pointed-to read; the Amiga host must nevertheless provide a valid, owned address for any player that can transition into that path. Preserve `player+$5F`, per-car `+$2DE` and the original generated state; do not rewrite CPU steering as host-supplied button presses.

### 9.2 Input-processing profile A — `$A8A0`: acceleration, relative steering, edge-triggered boost

The earlier `$A87E` dispatch is unchanged: if `A5+$2DE` bit 0 is **set**, the car goes to `$A8A0`; otherwise `player+$65.b` determines whether `$A916` is selected. Both profiles consume a current `A5+$2E0.w` and previous `+$2E2.w` sample. The common wrapper copies current to previous at `$A898` **after** processing, so rising-edge checks can compare the two.

The following real instructions are from `$A8A0` (the short branches and unrelated countdown path are omitted, not rewritten):

```asm
$A8A0  MOVE.W   $02E0(A5),D0        ; current control word
$A8A4  MOVE.W   $02E2(A5),D2        ; previous control word
$A8A8  MOVEA.L  $02E6(A5),A4        ; selected player
$A8B8  BTST     #7,D0              ; positive acceleration input
$A8BE  BTST     #0,D0              ; boost button must currently be set
$A8C4  BTST     #0,D2              ; previous boost button state
$A8CA  BSR.W    $A99E             ; only on qualified new press
; completion flag, player boost stock and other guards precede $A8CA
$A8DE  MOVEQ    #5,D1
$A8E0  BTST     #7,D0
$A8E6  BSR.W    $ACD8             ; executed on the bit-7-clear path
$A8EA  MOVE.W   $008A(A4),D1
$A8EE  ADDQ.W   #1,D1
$A8F0  NEG.W    D1
$A8F2  MOVE.W   D1,$0244(A5)      ; signed acceleration/braking delta
$A8F6  TST.B    $42A4(A6)         ; steering-enabled gate
$A8FC  MOVE.W   $0248(A5),D1      ; handling-dependent turn magnitude
$A900  BTST     #1,D0
$A906  ADD.W    D1,$0272(A5)      ; bit 1: add heading delta
$A90A  BTST     #3,D0
$A910  SUB.W    D1,$0272(A5)      ; bit 3: subtract heading delta
```

The **branch semantics** matter: `+$0244` receives **`+5` when input bit 7 is set**; when bit 7 is clear the normal path applies a negative magnitude based on `player+$8A.w + 1` (with the intervening `$ACD8` helper retaining its own side effects). Bits **1** and **3** drive *opposite signed changes* to `A5+$272.w` only when the global `+$42A4` steering gate allows it. An input-bit-0 **rising edge**, in conjunction with bit 7, nonzero player `+$34.w` stock and other guards, calls `$A99E`.

Thus the meaningful **car-level actions are source-supported**: bit 7 = positive drive demand in this profile; bit 0 = boost request; bits 1/3 = opposite relative steering demands. This does **not** establish physical Amiga joystick pins, keyboard scan codes or visual screen-left/screen-right independently of heading convention. The operation is also used for internally generated car input (`+$2DE` bit 0), not just a physical controller.

### 9.3 Input-processing profile B — `$A916`: nibble-directed heading, different boost edge

When `player+$65.b` selects `$A916` for an externally sampled car, the same current and previous word slots are used differently:

```asm
$A916  MOVE.W   $02E0(A5),D0
$A91A  MOVE.W   $02E2(A5),D2
$A91E  MOVEA.L  $02E6(A5),A4
$A92E  BTST     #7,D0              ; new bit-7 press...
$A934  BTST     #7,D2              ; ...not held previously
$A93A  BSR.W    $A99E             ; same stock-consuming boost helper
$A94A  ANDI.W   #$000F,D0        ; only low nibble for direction
$A94E  BNE.S    $A95A             ; nonzero direction
$A950  MOVE.W   $008A(A4),D1      ; no direction: braking delta
$A954  ADDQ.W   #1,D1
$A956  NEG.W    D1
$A958  BRA.S    $A962
$A95A  MOVE.B   ($20,PC,D0.W),$0274(A5)  ; lookup-based heading target
$A960  MOVEQ    #5,D1              ; direction asserted: positive drive
$A962  MOVE.W   D1,$0244(A5)
$A966  MOVE.W   $0248(A5),D1       ; steering rate
$A96A  MOVE.W   $0272(A5),D2       ; current heading
$A96E  SUB.W    $0274(A5),D2       ; compare with target heading
$A972  BMI.S    $A976               ; negative difference: +D1
$A974  NEG.W    D1                  ; otherwise: -D1
$A976  ADD.W    D1,$0272(A5)       ; advance heading one step
```

**Important qualification:** The final steering adjustment uses the original signed comparisons and branch path through `$A962..$A978`. Treat `A5+$274` as the **table-derived target/heading representation**; do not replace this with a newly invented vector or assert the entire multi-branch steering law from the abridged excerpt. The sixteen-byte direction table immediately after the `$A97A RTS` is at original `$A97C..$A98B`:

```text
$A97C: 00 40 80 60 C0 00 A0 00 00 20 00 00 E0 00 00 00
```

A nonzero **low nibble (bits 0..3)** selects an original table-derived heading and applies positive acceleration, while zero applies negative acceleration. **Bit 7 is a rising-edge boost trigger in this profile**, unlike profile A where bit 0 requests boost and bit 7 supplies positive drive demand. The two profiles cannot be treated as interchangeable encodings. Exactly which physical input mode sets `player+$65` and the full controller/keyboard/CIA source mapping remain outstanding.

### 9.4 Stock-consuming boost action is the same original callee

Both profiles reach the original `$A99E` helper, subject to different bit tests. It is not a graphical-only special effect:

```asm
$A99E  MOVE.W   D0,-(A7)
$A9A0  LEA      ... (PC),A0
$A9A4  BSR.W    $C780            ; associated original service
$A9A8  MOVE.L   A5,$0232(A0)
$A9AC  LEA      ... (PC),A0
$A9B0  BSR.W    $AC5C            ; further original callback/state path
$A9B4  MOVE.W   #$000A,$0314(A5)
$A9BA  MOVE.W   (A7)+,D0
$A9BC  MOVE.W   #$0190,$024C(A5)
$A9C2  MOVE.W   #$002D,$0310(A5)
$A9C8  MOVEA.L  $02E6(A5),A4
$A9CC  SUBQ.W   #1,$0034(A4)     ; consume player stock
$A9CE  RTS
```

This proves the input action changes **speed ceiling (`+$24C`)**, **boost countdown/state (`+$314`, `+$310`)** and the player's **available stock (`player+$34`)**, in addition to calling other original services. Retain the call and state updates in the native Amiga core even if its presentation service is redirected. The original code's qualifying guards at `$A8AC..$A8CA` and `$A922..$A93A` are also essential to prevent repeated consumption from a held key.

### 9.5 Additional original menu/input consumers — validate; do not conflate with racing profiles

Separate code around `$7E88..$7ED2` consumes `player+$20.l` and tests **bits 1/3 for one signed adjustment pair** and **bits 0/2 for another**. Both axes feed their own original routines. This proves the *same pointer mechanism* supports non-race control consumers, but it **does not** mean the racing profiles use exactly the same bit semantics for every menu or input device.

```asm
$7E88  MOVEA.L  $0232(A5),A4
$7E8C  MOVEA.L  $0020(A4),A0
$7E90  MOVE.W   (A0),D0
$7E92  BTST     #1,D0
$7E98  MOVEQ    #-1,D0
$7E9A  BSR.W    $8148
$7EA0  BTST     #3,D0
$7EA6  MOVEQ    #1,D0
$7EA8  BSR.W    $8148
$7EAE  MOVEA.L  $0232(A5),A4
$7EB2  MOVEA.L  $0020(A4),A0
$7EB6  MOVE.W   (A0),D0
$7EB8  BTST     #0,D0
$7EBE  MOVEQ    #-1,D0
$7EC0  BSR.W    $8164
$7EC6  BTST     #2,D0
$7ECC  MOVEQ    #1,D0
$7ECE  BSR.W    $8164
```

The negative/positive calls are **conditional** on the corresponding tested bit. `$8148/$8162` perform other programme operations and cannot be assumed to be race steering; these are separate consumers of the pointer-based input protocol.

### 9.6 Finite extraction/relocation decisions from the new evidence

| Source path or data | Original meaning | Native Amiga extraction action |
|---|---|---|
| `$A1E0..$A1F4` | Initial selected player's `+$5F` controls `A5+$2DE` bit 0. | **RETAIN**; do not invent fourth mailbox or hard-code CPU identity by slot. |
| `$A382..$A39E` / `$A3A2` | Word sampler versus internal AI/route-generated control path. | **RETAIN** both, rebinding valid `player+$20` pointers only when external mode can execute. |
| `$A87E..$A898` | Select `$A8A0` or `$A916`, then save the control sample to `+$2E2`. | **RETAIN**; original current/previous order is required for boost edge detection. |
| `$A8A0..$A916` | Two original input profiles and steering/drive state. | **RETAIN**, not a host keyboard interpretation function. |
| `$A916..$A97B` + `$A97C..$A98B` | Nibble-direction lookup with a 16-byte PC-relative table. | **RELOCATE together**: table position/addressing is a link dependency. No approximate trig. |
| `$A99E..$A9CE` | Stock-consuming boost with two nested services. | **RETAIN**, trace `$C780/$AC5C` effects and ensure Amiga allocations/service layer remains safe. |
| `$7E88..$7ED2` | Another programme-input consumer, not the per-car update. | **HOST** for first race-only standalone slice; no need to retain unrelated menu interactions if extracted core cannot reach them. |

**Confidence limit:** This pass establishes *car input-bit consumption* and an original **initial** CPU-versus-pointed-word source selector. It does not prove the physical keyboard/joystick-to-control-word writer, the complete origin of `player+$65` in every mode, safe return from engine coroutines to an AmigaOS task, or a full reachable-code closure. No assembled relocatable/HUNK program or live 68000 race test was produced; the existing Stage 3B manifest is still a design-and-source evidence reference, **not** an executable engine.

**Next bounded Stage 3B build step:** isolate and assemble `$A8A0/$A916` plus the shared `$A99E` dependency behind a private A5/A6 test context (or first assemble a simpler numeric leaf if needed), confirm the PC-relative `$A97C` lookup relocation and capture emitted Amiga HUNK relocations. Then extend to the original scheduler/safe host veneer and collision/AI closure. The test must run on the *Amiga* (or an Amiga emulator executing the native executable), not through an HTML5 physics implementation.

