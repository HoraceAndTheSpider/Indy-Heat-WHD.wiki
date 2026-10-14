# Live Race Memory and Vehicle Contexts

Updated: 9 October 2026 — Stage 2C completed the original generation-triggered four-car task exit/unlink/free chain; Stages 1A–1C, Stage 2 and Stage 2B retained.

This page documents **Stage 1A** (A5 vehicle/task allocation and ownership) and **Stage 1B** (A6 global-memory allocation and its relationship to race, players, scheduler, rendering and sound). The Stage 1C core-car field map, Stage 2 execution/scheduler trace and Stage 2B finish/resource-release trace are retained below. Stage 2C documents the resolved car-task teardown mechanism: an A6 generation increment makes the four A5 coroutines leave their update loop and take the generic task free path. See [[Player, Driver and Car Data Structures]] and [[Race, Car and Pit Runtime Structures]] for established player, race and pit records.

## Evidence and addressing convention

Source: `whdload/data/Disk.1`, sector 22, byte `$2C00`; original File Imploder `EDAM` main program, decompressed to `$1206A` bytes using the checked-in `app/indyheat.js` `explode()` implementation. All addresses in assembly blocks below are **original runtime addresses**, with main-image offsets computed by `runtime - $1000`. The source is the game's original compressed binary, not WHDLoad hooks or an editor reconstruction.

## Stage 1A conclusion

**Confirmed:** The four on-track cars have **four independently allocated `$31A`-byte A5-relative contexts**. They are not a statically contiguous four-element array and have **no fixed stride or fixed physical bases**. The game keeps their *dynamic addresses* in four longword pointer slots at `A6+$45BE`, `A6+$45C2`, `A6+$45C6` and `A6+$45CA`. Each is a scheduled execution context as well as a car's live working state. Context memory comes from the original heap allocator; the car's own entry routine runs with **A5 = its allocated context base**.

The `$31A` logical requested length spans relative offsets `$000..$319` (last valid word starts `+$318`). This explains the previous highest field `A5+$318.w` without inventing a bigger four-car structure. The allocator rounds the requested byte count to an eight-byte granularity, but that rounding is **not** a car-record stride.

**Do not confuse** these `$31A` task/car contexts with the four static `$124`-byte *player* records (`A6+$3DDA`, `+$3EFE`, `+$4022`, `+$4146`) or the four `$16`-byte *pit* records. Player records are assigned by pointer to each live car during car startup.

## 1. Construction: allocation, entry points and pointer slots

The four creation calls appear together in the routine entered at `$9D48` (called from the race-start path at `$65EC`). Their initial entry addresses and storage slots are **not** inferred from enumeration order; each is read directly from the original instructions:

| Logical car / startup `D0` | Initial code entry | Permanent pointer slot (A6-relative) | Initial associated player (A6-relative) | Local pit offset `D3` |
|---|---:|---:|---:|---:|
| 0 | `$A16C` | `$45BE.l` | `$3DDA` | `$00` |
| 1 | `$A176` | `$45C6.l` | `$4022` | `$16` |
| 2 | `$A180` | `$45CA.l` | `$3EFE` | `$2C` |
| 3 | `$A18A` | `$45C2.l` | `$4146` | `$42` |

The pointer-slot order **in ascending A6 offsets** is therefore `car 0, car 3, car 1, car 2` — not numerical car order. The `$16` differences above are *pit-entry offsets*, **not** car-context stride or player-record stride.

Original code excerpts (runtime `$9D5E..$9D8E`):

```asm
; Entry address is passed in A0; $C776 allocates/schedules its $31A context.
$9D5E  LEA      $A180(PC),A0   ; car 2 entry (effective address)
$9D62  BSR      $C776
$9D66  MOVE.L   A0,$45CA(A6)   ; car 2 context pointer
$9D6A  LEA      $A176(PC),A0   ; car 1
$9D6E  BSR      $C776
$9D72  MOVE.L   A0,$45C6(A6)
$9D76  LEA      $A18A(PC),A0   ; car 3
$9D7A  BSR      $C776
$9D7E  MOVE.L   A0,$45C2(A6)
$9D82  LEA      $A16C(PC),A0   ; car 0
$9D86  BSR      $C776
$9D8A  MOVE.L   A0,$45BE(A6)
```

`LEA $Axxx(PC),A0` above denotes the **effective target address**, not the encoded displacement (which is `+$0420`, `+$040A`, `+$0412`, `+$03E8` respectively).

The construction wrapper at runtime `$C776` explicitly fixes the requested context length:

```asm
$C776  MOVEQ    #0,D0
$C778  MOVE.L   #$0000031A,D1
$C77E  BRA.S    $C7C6
```

At `$C7C6`, the wrapper enters a short synchronisation/critical section, calls the task allocator/creation path at `$CDC8`, initialises selected fields on the returned context (`+$242.b`, `+$22E.w`, `+$21E.w`), associates the context with an A6-relative shared object at `+$20C.l`, and returns its base in **A0**. The call through `$CDC8` sets the task into the scheduler's linked structure. The underlying allocator at `$B8A8` receives `D0 = D1.w`, here `$031A`; `$B8C2..$B8C6` rounds the request up to an eight-byte boundary. The heap's **physical absolute start and end addresses** are not yet established; this does not prevent identifying context ownership.

## 2. Each car has explicit pointers to its three opponents

Immediately after allocation, `$9D8E..$9DE4` populates `+$304.l`, `+$308.l` and `+$30C.l` **within each of the four contexts**. These point to the other three allocated contexts, in ascending pointer-slot order with the current car omitted:

| Context being filled | `+$304.l` | `+$308.l` | `+$30C.l` |
|---|---|---|---|
| Car 0 (`A6+$45BE`) | car 3 | car 1 | car 2 |
| Car 3 (`A6+$45C2`) | car 0 | car 1 | car 2 |
| Car 1 (`A6+$45C6`) | car 0 | car 3 | car 2 |
| Car 2 (`A6+$45CA`) | car 0 | car 3 | car 1 |

Representative original 68000 instructions (runtime `$9D8E`):

```asm
$9D8E  MOVEA.L  $45BE(A6),A0
$9D92  MOVE.L   $45C2(A6),$0304(A0)
$9D98  MOVE.L   $45C6(A6),$0308(A0)
$9D9E  MOVE.L   $45CA(A6),$030C(A0)
; $9DA4 onwards repeats for each of the other three context bases.
```

These are **individual opponent pointers**, not embedded copies of car records. They explain how code can examine another car without an array stride. There is no evidence here for a fifth active racer.

## 3. What establishes A5, and how it changes between cars

A5 is the **currently executing coroutine/task base**. The runtime has two scheduler sentinel/root contexts at `A6+$18D0` and `A6+$18DC`, initialised through the helper near `$CD64`. These are distinct from the four heap-allocated `$31A` car contexts. The task mechanism stores links in the first two longwords and a saved stack pointer at `+$08.l` of each context.

The decisive context switch at runtime `$CD0C` is:

```asm
$CD02  LEA      $18D0(A6),A5   ; one scheduler root/entry path
$CD06  BRA.S    $CD0C
$CD08  LEA      $18DC(A6),A5   ; alternate root/entry path
$CD0C  MOVE.L   A7,$0008(A5)  ; save current task stack pointer
$CD10  MOVEA.L  (A5),A5       ; follow next-task link: SELECT NEW A5
$CD12  MOVEA.L  $0008(A5),A7  ; restore selected task's stack pointer
$CD16  RTS                    ; resume selected task's saved code path
```

This is **not** a conventional subroutine that iterates a four-car array: it switches stacks and resumes another cooperative task via its saved return address. Once a car task has been scheduled, its startup code begins at one of `$A16C/$A176/$A180/$A18A`, with A5 already pointing to that car's heap block. Car entry code does *not* compute A5 from its logical index.

The car's ongoing routine contains real scheduler yields, for example:

```asm
$A2FE  BSR      $CD0C    ; car setup/running loop yielding
$A7CA  BSR      $CD0C    ; vehicle update/race-processing path yielding
```

All A5-relative reads/writes between these yields therefore operate on the currently resumed car's own context. `$A728` is within the car update/graphics-processing path, **not an A5 initialiser or independent allocation boundary**. The exact scheduling cadence/frame timing remains Stage 2.

### Scheduled context header and working area

| A5-relative offset | Width | Stage 1A identification | Evidence |
|---|---:|---|---|
| `+$000` | long pointer | Next coroutine/task link | `$CD10`, `$CE0A` linkage |
| `+$004` | long pointer | Reverse/previous task link | `$CD2C..$CD34` and `$CE0C` linkage |
| `+$008` | long pointer | Saved stack pointer | `$CD0C..$CD12`, `$CE2E` |
| `+$00C..+$207` | region | Per-task stack/scratch territory; **not an established static physics field map** | New tasks are seeded with a return PC just below `+$20C` |
| `+$208` | long | Initial top-of-stack return/program-counter slot before first resume (subsequently stack storage) | `$CE28..$CE2E` (pre-decrement store) |
| `+$20C` | long pointer | Initialised by car wrapper to shared `A6+$18C4` object | `$C7FC..$C804` |
| `+$210` | word | Initial snapshot of word at `A6+$18C4`; meaning not yet established | `$C804` |
| `+$212` | word | Scheduler value populated from `D0` at task construction; car wrapper passes zero | `$CE18`; `$C776` |
| `+$214` | word | Requested allocation size, `$031A` for car contexts | `$CE1C`, `$CD18..$CD20` |
| `+$216..+$319` | region | Live on-track car state plus opponent links; individual fields documented elsewhere | `$A170..$A728`, `$9D8E..$9DE4` |
| `+$278` | word | Car selector `0..3` | `$A194` |
| `+$2E6` | long | Pointer to associated `$124` player record | `$A194`, `$A260` |
| `+$2EA` | long | Pointer to this car's `$16` pit record | `$A21A..$A226` |
| `+$2F2` | long | Active route descriptor pointer | `$A1BA` region |
| `+$2FC` | long | Current waypoint pointer | `$A1D0` region |
| `+$304`, `+$308`, `+$30C` | three longs | Other three allocated car-context pointers | `$9D8E..$9DE4` |
| `+$318` | word | Current lap count (previously documented) | `$A4CC..$A4E6` |

**Important correction to the older player Wiki field table:** The polarity code near `$A1C0` reads `$006C(A4)`, **not** `$006C(A5)`. In the same code path, `A4` was selected as the corresponding `$124` player record. Consequently, the old label **`A5+$6C = world-Y` is incorrect as written**. The follow-on grid construction at `$A2C8..$A2E8` *does* identify `player+$68.l` and `player+$6C.l` as local grid X/Y coordinates: the code conditionally negates local X according to `race+$6A.w`, adds the race origin `+$62.l/+$66.l`, and stores world-grid X/Y at `A5+$250.l/+$258.l`. This is a **startup-placement** relationship, not yet a full runtime motion-physics map.

## 4. Relation to player records, race and pits

Each entry routine assigns a separate static player record to `A4` and saves it to `A5+$2E6`; also stores its `D0` car selector at `A5+$278`:

```asm
$A16C  MOVEQ    #0,D0
$A16E  MOVEQ    #0,D3
$A170  LEA      $3DDA(A6),A4
; other entry variants set D0=1,2,3, D3=$16,$2C,$42 and player A4.
$A194  MOVE.L   A4,$02E6(A5)
$A198  MOVE.W   D0,$0278(A5)
```

The stored player pointer is read again at `$A260` (`MOVEA.L $02E6(A5),A4`). The race pointer is accessed independently through `A6+$3DD6`; the selected pit entry is calculated from that race's pit-record pointer plus `D3` and stored at `A5+$2EA`. Hence the stable relationship is:

```text
A6-global state
  +$3DD6.l   -> active $82 race definition
  +$3DDA...  -> four $124 player records (separate from car contexts)
  +$45BE.l   -> car 0 $31A context (dynamic heap)
  +$45C2.l   -> car 3 $31A context
  +$45C6.l   -> car 1 $31A context
  +$45CA.l   -> car 2 $31A context

Each car context (A5 when scheduled)
  +$000.l    -> next scheduled context
  +$004.l    -> preceding context
  +$008.l    -> saved stack pointer
  +$278.w    -> logical car selector
  +$2E6.l    -> own $124 player record
  +$2EA.l    -> own $16 pit record
  +$2F2.l    -> current route descriptor
  +$2FC.l    -> current waypoint record
  +$304..30C -> other three car contexts
```

## 5. Allocation lifetime and teardown: Stage 1A evidence limits (superseded for car exit by Stage 2C)

The `$9D48` construction routine is **called from `$65EC`** as part of the retail race-start setup. Thus the four contexts are created for that race-start path, not statically reserved beside the `$124` player records. The task removal path at `$CD18..$CD40` reads the recorded requested size at `+$214`, unlinks the current task and branches into heap-release logic at `$B900`. This is evidence of an owning allocator/scheduler with a release mechanism.

Not yet established in this Stage 1A pass: exactly **which termination event** causes each of the four car coroutines to take that removal path; whether all four always release successfully at each race transition; and whether the four A6 pointer slots are explicitly cleared. No assertion of cross-race persistence, leak-free cleanup or reset order is made without that control-flow evidence.

## Stage 1A extraction consequences and bounded next pass

1. A standalone copy must allocate four **separate `$31A` context blocks**, preserve their task headers/stack space, and pass them through the original scheduler (or an equivalently faithful scheduling arrangement). They need not be contiguous.
2. It must provide the four global pointer slots and construct all twelve `+$304/+$308/+$30C` opponent links; simply passing a single A5 pointer is insufficient.
3. The car entry routines must receive the same player/pit/race pointers currently built from A6 globals, or adapted explicit inputs with equivalent layout.
4. The stack-switching instructions at `$CD0C` are a first-class engine dependency. They must not be mistaken for a per-frame BSR that returns immediately to the same vehicle.
5. The logical length `$31A` ends at `+$319`, but the original allocator's rounding and bookkeeping are not a structure stride; do not hardcode sequential bases.

**Stage 1A ownership/size/selection result: resolved.** The global-memory follow-up (Stage 1B) is documented below. Stage 2 subsequently identified the scheduler's run order, race start/exit paths and the source-level generation-triggered exit/free mechanism (Stage 2C below). Keep all unresolved work on [[Further Investigation]].


## Stage 1B — A6 global memory and race ownership (9 October 2026)

### Scope and result

**Source-proven:** `A6` is a stable **absolute base register**, initially set to `$0000E590`; it is **not** another dynamically allocated car record. The game reserves/clears `$4ADA` bytes of program-local global/stack workspace at **`$E590..$13069`** and starts the main supervisor stack at **`A6+$4AD6 = $13066`**. This workspace is part of the decompressed original main image, **not** one of the allocator's heap blocks. It contains a mix of whole-game state, championship/player records, reusable race-state pointers, scheduler/allocator metadata, presentation lists and the main stack. Consequently, do **not** copy the entire A6 block into a standalone engine and describe it as one race record.

The allocator's **initial retail 512 KiB region** is also now traced: the sole populated ten-byte memory descriptor at `$1000` specifies a `$00000000..$00080000` region with type word `2`. The memory initialiser subtracts the occupied image end `$1306A`; the registration/aligner rounds the free start to **`$13070`**. Subject to later allocations, the initial allocatable span is therefore **`$13070..$7FFFF`**, length `$6CF90`. Other seven descriptor slots are zero in this original image. This is the **initial original-game configuration**, not a guarantee that another loader or WHDLoad memory configuration retains identical physical addresses.

**Established separation:** The original `$82` active race record and four `$124` player records are reached *through* A6, but are different objects; the four `$31A` A5 contexts are heap blocks reached by A6-held pointers; race routes/pits/resources are reached by pointers within the race and car contexts, not stored as fixed inline A6 subrecords. Full car reset/termination and every remaining A6 field's consumer are not proved by this bounded pass.

### 1. A6 bootstrap, zeroing, stack and address conversion

The original bootstrap (runtime addresses) includes:

```asm
$6230  LEA      $0000E590.L,A6     ; fixed global base
$6236  LEA      $4AD6(A6),A7       ; initial main stack = $13066
; ... hardware initialisation ...
$6250  MOVEA.L  A6,A0
$6252  MOVE.W   #$256C,D7
$6256  CLR.W    (A0)+
; ... one unrelated instruction at $6258 ...
$625A  DBF      D7,$6256
```

`DBF` performs `$256D` iterations, clearing `$256D*2 = $4ADA` bytes; the original decompressed input has zeros throughout this same tail region. `A7` is inside the cleared region near its upper end, so its extent must **not** be treated entirely as independent persistent game fields. The exact downward stack high-water mark is not established here.

```text
main image                    $1000..$13069  ($1206A bytes)
A6 global/stack base          $E590
A6 workspace end (exclusive)  $1306A = A6+$4ADA
initial A7                   $13066 = A6+$4AD6
first aligned retail heap     $13070 (original 512 KiB descriptor)
main-image offset             runtime address - $1000
```

Representative absolute-address correspondence:

| A6 offset | Original runtime address | Main-image file offset | Evidence/role |
|---|---:|---:|---|
| `+$18AE` | `$FE3E` | `$EE3E` | allocator list root (type `2` region) |
| `+$18B6` | `$FE46` | `$EE46` | second allocator list root |
| `+$18D0` | `$FE60` | `$EE60` | coroutine scheduler sentinel |
| `+$18DC` | `$FE6C` | `$EE6C` | alternate scheduler sentinel |
| `+$3DB6` | `$12346` | `$11346` | graphics/object linked-list root |
| `+$3DC6` | `$12356` | `$11356` | second linked-list root |
| `+$3DD6` | `$12366` | `$11366` | active race-record pointer |
| `+$3DDA` | `$1236A` | `$1136A` | first static player record |
| `+$45BE` | `$12B4E` | `$11B4E` | car 0 task/context pointer |
| `+$45CA` | `$12B5A` | `$11B5A` | car 2 task/context pointer |

A6-dependent runtime code must be given **an equivalent initialised global address space**, or each of its memory references must be deliberately relocated during eventual extraction. The original source cannot be made standalone by relocating only the A5 car contexts.

### 2. Original heap registration and two allocator roots

The boot path calls the memory-registration routine at `$6E5A` (via `$627C`), which first resets the two free-list heads and then interprets the memory descriptors at `$1000`:

```asm
$6E5A  BSR      $B9A4             ; zero both free-list roots
$6E5E  MOVE.L   #$0001306A,D0     ; end of loaded main image
$6E64  LEA      $1000.W,A0        ; eight ten-byte descriptors
$6E68  MOVEQ    #7,D7
; if descriptor start is zero and length non-zero:
$6E74  ADD.L    D0,(A0)           ; move start above occupied image
$6E76  SUB.L    D0,$0004(A0)      ; reduce available length
; second descriptor traversal:
$6E8C  MOVE.L   $0004(A0),D0      ; block length
$6E90  MOVEA.L  (A0),A0           ; block start
$6E92  BSR      $B98E             ; align and register
```

The first descriptor in the original executable is `start.l=$00000000`, `length.l=$00080000`, `type.w=$0002`; the remaining seven descriptor entries in this image are empty. `$B98E..$B9A2` rounds the start up to eight-byte alignment and passes the resulting block to the free-block insertion at `$B900`. **The subsequent list classification at `$B920..$B92E` uses descriptor type `2` for the A6 `+$18AE` head; other types select `+$18B6`.** `$B9A4..$B9B6` clears both list heads at bootstrap. `$B8A8` is the allocation entry selecting `+$18AE`; `$B8A2` is the alternate entry selecting `+$18B6`.

```asm
$B9A4  LEA      $18AE(A6),A0
$B9A8  CLR.L    (A0)
$B9AA  CLR.L    $0004(A0)
$B9AE  LEA      $18B6(A6),A0
$B9B2  CLR.L    (A0)
$B9B4  CLR.L    $0004(A0)
$B9B8  RTS
```

The first allocator-backed persistent block can also be identified: `$6286` calls `$B9F0`; `$B9F0` requests `$3300` bytes from `$B8A8`, stores the resulting pointer at `A6+$18BE`, then initialises the doubly linked list head at `A6+$3DC6`. The lifetime of the `$3300` block is **boot/global**, not an additional fifth racing-car context. Its detailed contents are not classified by this investigation.

```asm
$B9F0  MOVE.L   #$00003300,D0
$B9F6  BSR      $B8A8
$B9FA  MOVE.L   A0,$18BE(A6)
$B9FE  LEA      $3DC6(A6),A0
$BA02  MOVE.L   A0,(A0)
$BA04  MOVE.L   A0,$0004(A0)
$BA08  RTS
```

**Practical bound:** `$13070..$7FFFF` is the *registered pool before these allocations*. Do not report `$13070` as the car-context base, or treat the entire pool as exclusively racing-owned. Resource loading and other whole-game allocations share it. The physical base/size of each subsequent `$31A` task is allocator-selected, as established in Stage 1A.

### 3. Global objects and ownership classification

The table deliberately distinguishes **confirmed access/ownership** from **not-yet-classified semantics**. The word *engine-needed* indicates a verified original race-side dependency; it does not mean the listed memory may simply be omitted from a future harness.

| A6-relative region | Absolute address / size | Observed role and evidence | Standalone ownership boundary |
|---|---|---|---|
| `+$0000..+$4AD9` | `$E590..$13069`, `$4ADA` total | cleared global workspace and top-of-range main stack; `$6230..$625C` | must provide compatible initialised storage or relocate all consumers; not wholly per-race |
| `+$18AE`, `+$18B6` | `$FE3E`, `$FE46`; 8-byte heads | type-classified allocator free-list roots; `$B900`, `$B9A4`, `$B8A2/$B8A8` | shared allocator services; car contexts depend on it |
| `+$18BE.l` | `$FE4E` | `$3300` heap pointer seeded at `$B9FA` | whole-game allocation; race dependency beyond ownership **unproven** |
| `+$18C2.w` | `$FE52` | critical/synchronisation nesting or count modified around `$B8B0`, `$CDC8` | scheduler/allocator support; must retain while reusing original task code |
| `+$18C4` | `$FE54` | shared object/counter addressed by task setup (`$C7FC..$C804`) | scheduler dependency; precise value semantics **unknown** |
| `+$18C8.w` | `$FE58` | incremented at `$6C42` in interrupt path ending in `RTE` | interrupt/timebase dependency; ownership of clock service to be specified |
| `+$18D0..+$18E7` | `$FE60..$FE77` | two scheduler sentinel/linked-list roots initialised at `$CD66` | scheduler-owned, shared by all car coroutines |
| `+$18E8.w` | `$FE78` | task-count-like value incremented at `$CE2E`, decremented at `$CD3A` | scheduler task lifetime; race-specific subset not separately counted here |
| `+$18EA.l` | `$FE7A` | referenced in task release/wait scheduling at `$CD40..$CD5A` | shared scheduler time/count; detailed units **unknown** |
| `+$18A6.l`, `+$18AA.l` | `$FE36`, `$FE3A` | display-buffer/presentation pointers swapped and passed toward `DFF080` at `$6D96..$6DAE` | display/hardware-facing, not car physics state |
| `+$3DB6` | `$12346` | linked-list head used when registering car-side node `A5+$220` (`$A73E`); initialised at `$C766` | racing presentation/draw-object organisation |
| `+$3DC6` | `$12356` | second self-linked list head set up at `$B9FE` | shared global list; exact consumers beyond Stage 1B |
| `+$3DD6.l` | `$12366` | pointer to selected `$82` race record (`$631C`, `$6508`, `$A1B6`, `$A21C`) | **external race input** selected through global pointer; not an inline `$82` A6 struct |
| `+$3DDA..+$4269` | `$1236A..$127F9`, four × `$124` | four mutable player records; initialised from boot path `$6292->$9DF6` | **external player inputs or engine-owned persistent player state**; not car-task heap |
| `+$45BE/+45C2/+45C6/+45CA` | `$12B4E..$12B5D`, four `.l` | four separately allocated `$31A` task/car pointers (Stage 1A) | per-race car tasks, managed by allocator/scheduler |
| `+$45AC..+$45BD` and other A6 fields | around `$12B3C..$12B4D` | original menu/race-state gates touched at `$62F8`, `$65E0`, `$6BB0`, `$6DD0`; individual field meanings **not all established** | **not safe to discard**; decide exact race-dependent subset in Stage 2/3 |
| `+$4AD6` | `$13066` | initial A7 stack top (`$6236`) | main program stack, not a data field or reserved extra car |

The ordering of the player records in memory does not determine processing order; car selection/order is proved independently by the pointer slots in Stage 1A. The game-wide allocator, display globals and scheduler roots persist as facilities outside the individual car task allocations.

### 4. Active race → routes/pits → cars; draw and audio boundaries

The original global-to-local dependency is a **pointer graph**, not one monolithic A6 race object:

```text
A6 = $E590  [boot-allocated/zeroed, shared global workspace]
  |
  +$3DD6.l -> selected $82 race definition (native $5902...; custom may differ)
  |           | +$00/+0C/+18    three route descriptors / waypoint pointers
  |           | +$32.l          four external $16 pit records
  |           | +$36..+$42      track resource directory-entry references
  |           + +$28.w          race lap total (HUD/gameplay)
  |
  +$3DDA..+$4269 -> 4 × $124 player state, long lived
  |
  +$45BE/C2/C6/CA -> four separate heap $31A task/car contexts
                        | +$2E6.l -> own player record
                        | +$2EA.l -> selected external pit record
                        | +$2F2.l -> current route descriptor
                        | +$2FC.l -> current waypoint
                        + +$304/308/30C -> other car contexts
  |
  +$18AE/B6, +$18D0/DC -> allocator and coroutine scheduler facilities
  +$3DB6              -> car-render object linked list
  +$18A6/AA           -> presentation pointers feeding Amiga hardware
```

Race selection is **indirect**:

```asm
$631C  MOVE.L   #$00005902,$3DD6(A6)   ; original championship start
$A1B6  MOVEA.L  $3DD6(A6),A2           ; active race definition
$A1BA  LEA      (A2),A0                 ; route A descriptor
$A1BC  LEA      $000C(A2),A1           ; route B descriptor
$A21C  MOVEA.L  $3DD6(A6),A0
$A220  MOVEA.L  $0032(A0),A1           ; race's pit block
$A224  ADDA.W   D3,A1                  ; per-car pit index * $16
$A226  MOVE.L   A1,$02EA(A5)           ; save into this car task
```

**Player lifetime differs from car lifetime:** `$6292` calls the four-player initialiser at `$9DF6` on the original **boot** path; `$65EC` instead calls `$9D48` to construct the four **race-time** car contexts. This is evidence for distinct initialisation levels, though it does not by itself prove every player field survives unchanged across race transitions.

The car update code attaches a per-car display/draw-list element using the shared A6 root:

```asm
$C766  LEA      $3DB6(A6),A0
$C76A  MOVE.L   A0,(A0)             ; self-link root
$C76C  MOVE.L   A0,$0004(A0)
$A73E  LEA      $0220(A5),A0        ; currently scheduled car's object node
$A742  LEA      $3DB6(A6),A1       ; shared linked-list root
; ... inserts/reorders node using list pointers ...
```

A separate display path swaps global pointers at `A6+$18A6/+$18AA` and writes a derived pointer to the **Amiga Copper list register** `$DFF080` (`$6D96..$6DAE`). This identifies a **hardware-facing global state** that must ultimately sit behind an explicit interface, not be silently retained as platform-neutral logic.

Audio references have different ownership again. The original sound-descriptor table is part of the **program's static image** (around runtime `$D0CC..$D149`, *before* A6's `$E590` global base), not an A6-relative player/race/vehicle record. The car-associated sound path at `$D022` loads a PC-relative sound descriptor and calls the sound handler (`$D08C`); sound resource buffers/hardware playback need subsequent **Stage 2/3** dependency tracing. Stage 1B does not claim complete sound-state mapping.

### 5. Stage 1B acceptance boundary

**Resolved in this pass:** fixed A6 base `$E590`; complete zeroed main-image global/stack span `$4ADA`; initial A7 `$13066`; eight-record memory descriptor interpretation and initial retail aligned heap bounds; the two allocator roots; heap-owned `$3300` bootstrap allocation; separation of global player records, race definition, A5 car coroutines, scheduler/timebase, graphics list and audio/static table; bootstrap-versus-race allocation distinction.

**At the Stage 1B boundary, not yet established (four-car exit subsequently resolved in Stage 2C):** lifetime/teardown order for all four car tasks at race exit; exact subset of the full `$4ADA` original global space that an extracted engine will require; ownership semantics for the remaining undetermined A6 offsets; complete audio or rendering data paths; exact frame/tick scheduler ordering. These stay on [[Further Investigation]] for **Stage 1C**, **Stage 2** and interface design in **Stage 3**. **Do not begin Stage 2 or Stage 1C merely to fill Stage 1B prose.**


## Stage 1C — Live car-state field map and direct 68000 consumers (9 October 2026)

### Scope and evidence standard

This is a bounded original-code trace of **A5 upper-region live-car state**, not a reconstructed physics engine. Stages 1A/1B above prove **where the context lives and who owns it**; this pass establishes what a subset of fields *actually do*. The original source is the same retail main image described above. Addresses are **original executable runtime addresses**; **decompressed-image offset = runtime − `$1000`** (for example `$AA54 → $9A54`, `$B042 → $A042`). Operands below have been checked against original big-endian instruction words. No WHDLoad patch or editor-derived guessed layout is used as proof.

The stack/scheduler region below `+$216` is **not** assigned a physics schema. The map identifies proven 16.16 positions, sprite projection, throttle/braking speed control, heading-to-movement conversion, a separate vertical component and two non-driven planar displacement terms. Physics *interpretations* that go beyond instruction-visible uses are qualified rather than made into settled names.

### Core spatial and motion fields

| A5 relative | Width | Observed original use | Evidence and certainty |
|---|---:|---|---|
| `+$216` | word | Projected/screen X; used for pit X limits and display-object projection | `$A3BA..$A3D6`, existing pit trace — **confirmed** |
| `+$218` | word | Projected/screen Y, perspective/sprite-distance selector | `$A340..$A360`, `$AB36..$AB52` — **confirmed** |
| `+$21E` | word | Selected normal car graphical frame number | `$AB24..$AB52` — **confirmed** |
| `+$220..` | linked object | Car presentation node; coordinate words at node `+$08/+$0A/+$0C` refreshed from X/height/Y | `$A73E`, `$AAE6..$AAFA` — **confirmed writes**; node's entire format still open |
| `+$244` | word, signed | Per-update commanded acceleration/braking delta applied to forward speed | `$A8D8..$A8F2`, `$A98C`, `$AA64..$AA74` — **confirmed** |
| `+$246` | word | Current non-negative forward speed, passed to heading/vector routine and pit low-speed gate | `$AA54..$AA80`, `$AAB0` — **confirmed** |
| `+$248` | word | Tyre-upgrade-dependent threshold used to test heading error during navigation | `$A850..$A878` sets it; `$A410..$A440` consumes it — **proven use**; physical units/handling interpretation **not fully established** |
| `+$24A` | word | Engine-derived startup speed/parameter seed, later read during state resets | `$A260..$A274`, `$A670`, `$ACDC` — **confirmed source**; specific physical role **open** |
| `+$24C` | word | Engine-derived current upper speed reference, compared with live speed and used to clamp it | `$A274`, `$A810..$A820`, `$AA54..$AA74` — **confirmed at these consumers**; additional temporary modifiers exist |
| `+$250` | long | World X, initialised in 16.16 from grid X+race origin; advanced each tick | `$A2C8..$A2D8`, `$AAD0`, `$AAEA` — **confirmed** |
| `+$254` | long | Height/vertical-displacement state, zeroed at grid, incremented by `+$268`, clamped to zero if negative | `$A2E8`, `$AAD8..$AAE2`, `$AAF0` — **arithmetic and draw-node use confirmed; interpretive label 'height' strongly supported** |
| `+$258` | long | World Y, initialised in 16.16 from grid Y+race origin; advanced each tick | `$A2DC..$A2E4`, `$AAD4`, `$AAF6` — **confirmed** |
| `+$25C`, `+$260` | longs | Latest planar X/Y step calculated from speed/heading (two `MOVEM.L` destinations) | `$AAB0..$AAC0`, `$B042..$B064`; collision consumers `$AE4C`, `$AE68` — **confirmed** |
| `+$264`, `+$26C` | longs | Additional X/Y displacement components added to driving step, then decayed by halving each update | `$AAC4`, `$AACC`, `$AAFC..$AB0C`; collision/impact adjustments near `$ADBC/$ADC0` and `$AE5C/$AE7C` — **confirmed arithmetic**, precise collision impulse sources **partly open** |
| `+$268` | long, signed | Vertical velocity/displacement component; applied to `+$254`, then gravity-like subtraction when enabled; also set/cleared by recovery/state paths | `$A5B2..$A63E`, `$AAC8`, `$AAD8`, `$AB10..$AB1C` — **confirmed behaviour**; source of every state-specific impulse **open** |
| `+$272` | byte | Heading used for movement and 32-direction car sprite family | `$AAB4`, `$B042`, `$AB24` — **confirmed** |
| `+$274` | word | Auxiliary heading/steering reference used in control path | `$A950..$A976` — **reader/writer proven; full semantics open** |
| `+$276` | word | Prior/current heading-related comparison reference | `$A6E8..$A6F8` — **reader proven; update origin open** |
| `+$278` | word | This task's logical car index `0..3`, not a global array stride | `$A194`, `$A4E8`, `$A7BC` — **confirmed (Stage 1A)** |
| `+$2E0`, `+$2E2` | words | Input/control word and preserved prior control word | `$A388..$A398` reads via `player+$20` pointer; `$A898` saves prior, `$A8A0/$A914` compares — **confirmed dataflow**; button bit assignments incomplete |
| `+$2DE`, `+$2DF`, `+$2E1` | bytes | Bitfield state used by pickup/pit, input/AI, recovery, movement and collision gating | `$A340/$A3BC`, `$A54A..$A5B0`, `$AB10` — **bitwise usage confirmed**; NOT a completed flag map |
| `+$2E6` | long | Pointer to the selected persistent `$124` player record; reads upgrades and input data | `$A194`, `$A260`, `$A388`, `$A850` — **confirmed** |
| `+$2EA` | long | Per-car selected pit entry pointer | `$A226`, `$A55E..$A59E` — **confirmed** |
| `+$2EE`, `+$2F6` | longs | Route-pointer candidates established from race's A/B selection and switched in subsequent route logic | `$A1C0..$A1D4`, `$AE10..$AE46` — **confirmed access/selection**; do not call them arbitrary heap pointers |
| `+$2F2` | long | Active `$0C` route descriptor | `$A4D2`, `$A4FE` — **confirmed** |
| `+$2FC`, `+$300` | longs | Current waypoint pointer / linked waypoint or target pointer | `$A1D8..$A1DC`, `$A468..$A488`, `$A50E..$A538` — **proven pointer use**; `+$300` exact transient mode not fully classified |
| `+$304/+$308/+$30C` | longs | Opponent task pointers | `$9D8E..$9DE4`; compared against active waypoint in `$A470..$A488` — **confirmed (Stage 1A)** |
| `+$310`, `+$312`, `+$314` | byte/words | Race-state and countdown/timer words used in movement, navigation, sound and graphics | `$A19A`, `$A43E`, `$A734`, `$A990`, `$AC64` — **locations proven; full names deliberately open** |
| `+$316` | byte | Previous waypoint sequence/progress byte | `$A49A..$A4A8` — **confirmed** |
| `+$318` | word | Per-car counted laps (increment/adjusted during route progress) | `$A4A8..$A4C8`, `$AA28..$AA54` — **confirmed** |

**Do not infer field widths solely from a neighbouring field's offset.** For example `+$254` is a separate long between X `+$250` and Y `+$258`, while `+$25C/+260` are written together as a pair. A5's lower `+$6C` remains part of the task's stack region: earlier classification of that operand as world-Y was a register-base error already corrected in Stage 1A.

### 1. Speed control and upgrade-to-car dataflow

Runtime `$AA54..$AA80` is a direct, small motion-state update. This excerpt shows the important conditional paths; `D0` is the new speed candidate and `D1` is the current ceiling:

```asm
$AA54  MOVE.W   $024C(A5),D1     ; current speed ceiling/reference
$AA58  MOVE.W   $0246(A5),D0     ; forward speed
$AA5C  CMP.W    D1,D0
$AA5E  BLE.S    $AA64
$AA60  SUBQ.W   #8,D0           ; overspeed decay path
$AA62  BRA.S    $AA74
$AA64  ADD.W    $0244(A5),D0    ; signed control acceleration/brake
$AA68  BPL.S    $AA6E
$AA6A  MOVEQ    #0,D0           ; non-negative clamp
$AA6E  CMP.W    D1,D0
$AA70  BLE.S    $AA74
$AA72  MOVE.W   D1,D0           ; ceiling clamp
$AA74  MOVE.W   D0,$0246(A5)   ; live forward speed
$AA78  BPL.S    $AA7E
$AA7A  CLR.W    $0246(A5)
```

The other proven end of the dependency is vehicle setup: `$A260` loads the associated player's **Engine descriptor** at `player+$E2.w`, adds `$000C`, shifts its result left four bits and seeds **both** `+$24A.w` and `+$24C.w`. The consumer above proves `+$24C` is the current ceiling/reference; it does **not** prove `+$24A` is a second independent speed. Separately, the braking input path near `$A8D8..$A8F2` reads the **Brakes** descriptor `player+$8A.w`, forms a negative amount and writes `A5+$244.w`. The positive acceleration path at `$A98C` writes a different amount into the **same** speed-delta field. This is direct evidence that driving control acts through `+$244` rather than editing `+$246` ad hoc.

`+$248.w` is set in a different control branch near `$A850..$A878` from the associated player's **Tyres** descriptor `player+$A0.w` and arithmetic constants, then compared with heading error at `$A410..$A440`. Its confirmed role is a tyre-derived **heading-error tolerance/threshold**; the exact steering law is a separate bounded routine trace. Engine/Brakes/Tyres are therefore *three different input relationships*, not three interpretations of `+$24C`.

### 2. Direction, planar movement and height integration

The vector helper at runtime `$B042` is called with **D0.w = current speed** and **D1.b = heading**, and returns **D0.l/D1.l = signed planar increments**. It uses a table at runtime `$E310`, scales two signed table values by speed and arithmetic-shifts them by six. The code does **not** perform joystick polling, vehicle selection or resource loading:

```asm
$B042  MOVE.W   D0,D2
$B044  MOVEQ    #0,D4
$B046  MOVE.B   D1,D4
$B048  ADD.W    D4,D4
$B04A  LEA      $E310(PC),A0     ; angular lookup table
$B04E  MOVE.W   (A0,D4.W),D1
$B052  ADDI.W   #$0080,D4
$B056  MOVE.W   (A0,D4.W),D0
$B05A  MULS.W   D2,D0
$B05C  MULS.W   D2,D1
$B05E  MOVEQ    #6,D2
$B060  ASR.L    D2,D0
$B062  ASR.L    D2,D1
$B064  RTS
```

**Calling convention:** input D0.w/D1.b; output D0.l/D1.l; clobbers D2,D4,A0 and condition codes. `$E310` is an original static table and is an explicit **standalone extraction dependency**. No claim is made that the helper by itself constitutes all of the game's handling model.

Runtime `$AAB0..$AB1E` uses that helper and integrates the per-task movement; significant instructions (unaltered):

```asm
$AAB0  MOVE.W   $0246(A5),D0      ; forward speed
$AAB4  MOVE.B   $0272(A5),D1      ; heading
$AAB8  BSR      $B042           ; heading/speed -> D0,D1
$AABC  MOVEM.L  D0-D1,$025C(A5)  ; save driven X/Y step
$AAC2  MOVE.L   D1,D2
$AAC4  ADD.L    $0264(A5),D0      ; additional planar X term
$AAC8  MOVE.L   $0268(A5),D1      ; vertical term
$AACC  ADD.L    $026C(A5),D2      ; additional planar Y term
$AAD0  ADD.L    D0,$0250(A5)     ; world X
$AAD4  ADD.L    D2,$0258(A5)     ; world Y
$AAD8  ADD.L    D1,$0254(A5)     ; height/vertical displacement
$AADC  BPL.S    $AAE6
$AADE  CLR.L    $0254(A5)        ; zero-ground clamp
$AAE2  CLR.L    $0268(A5)
$AAE6  LEA      $0220(A5),A0
$AAEA  MOVE.W   $0250(A5),$0008(A0)
$AAF0  MOVE.W   $0254(A5),$000A(A0)
$AAF6  MOVE.W   $0258(A5),$000C(A0)
$AAFC  MOVE.L   $0264(A5),D0
$AB00  MOVE.L   $026C(A5),D1
$AB04  ASR.L    #1,D0
$AB06  ASR.L    #1,D1
$AB08  SUB.L    D0,$0264(A5)     ; decay X additional term
$AB0C  SUB.L    D1,$026C(A5)     ; decay Y additional term
; conditional vertical term update, depending on $2DE bit 2:
$AB10  BTST     #2,$02DE(A5)
$AB18  SUBI.L   #$00000F00,$0268(A5)
```

**Established relationships, not speculative names:** `+$250/+258` are the planar position longs; `+$254` is a ground-clamped vertical displacement; `+$25C/+260` hold the heading-derived planar steps; `+$264/+26C` are separately accumulated planar terms that decay each update; `+$268` is an independently applied vertical component with gravity-like decrement. `A5+$220` contains a graphics/list node updated with high position words. The exact object-plane axis conventions, terrain effects and triggers that set `+$264/+268/+26C` remain to be traced before extracting collision/recovery code.

#### Vehicle position at grid creation — distinct from update

```asm
$A2C0  MOVEA.L  $3DD6(A6),A1    ; selected $82 race definition
$A2C4  MOVEA.L  $02E6(A5),A4    ; this car's player
$A2C8  MOVE.L   $0068(A4),D0    ; player's grid-local X
$A2CC  TST.W    $006A(A1)       ; grid X-direction flag
$A2D2  NEG.L    D0              ; only if flag is negative
$A2D4  ADD.L    $0062(A1),D0    ; race origin X
$A2D8  MOVE.L   D0,$0250(A5)
$A2DC  MOVE.L   $006C(A4),D0    ; player's grid-local Y
$A2E0  ADD.L    $0066(A1),D0    ; race origin Y
$A2E4  MOVE.L   D0,$0258(A5)
$A2E8  CLR.L    $0254(A5)       ; initial height zero
```

This is why `player+$68/+6C`, `race+$62/+66` and `A5+$250/+258` must **not** be collapsed into one address family. The grid offsets are input configuration; the car task owns the running position.

### 3. Input, AI, route, pit and presentation relationships

Input reaches a task through its associated player: `$A388..$A398` follows `A5+$2E6.l` into **A4**, dereferences `player+$20.l`, reads a control word and stores it in `A5+$2E0.w`. The control handlers at `$A8A0/$A914` process `+$2E0` and retain it in `+$2E2` near `$A898`. This establishes a route for explicit caller-supplied controls in a standalone module **but not a complete bit-level input contract yet**. AI also passes through flag/state and waypoint logic; it must not be assumed to require this exact human-input provider for every car.

Waypoint references are separate from movement arithmetic. The game seeds `+$2EE/+$2F6` route candidates, `+$2FC` current waypoint and `+$300` a related linked target around `$A1C0..$A1DE`. `$A492..$A4C8` reads waypoint progress, stores the previous sequence at `+$316.b`, increments/checks `+$318.w`, and consults the selected route descriptor `+$2F2.l` near `$A4D2`. During switching, `$AE10..$AE46` can swap route-candidate pointers. The task's three opponent pointers at `+$304/+$308/+$30C` are also consulted near `$A470..$A488` during progression handling — do not substitute a stride-indexed car table in extraction.

Pit pickup reads `+$216/+$218` screen position and `+$2DE` state, while pit targeting/commitment reads the selected `+$2EA` pit pointer and world `+$250/+258`, potentially resetting vertical or lateral components; this is already established in [[Race, Car and Pit Runtime Structures]]. Normal sprite selection uses `+$272.b` and `+$218.w` and writes `+$21E.w` near `$AB24`. The car-update renderer links its node at `+$220` into the A6 `+$3DB6` draw list near `$A73E`.

### 4. Extraction boundaries and explicitly unresolved fields

**Resolved for the Stage 1 memory-ownership acceptance criterion:** per-car live movement state is held inside **each independent `$31A` task**, with world/height position, speed command, speed ceiling, heading, two heading-derived planar steps, extra planar displacement terms, vertical step, player/pit/route/waypoint links, opponent links, and display node all explicitly locatable. The scheduler and shared A6 allocations remain independently identified in Stages 1A/1B. This is sufficient to begin tracing the *race execution path* in Stage 2 without inventing a car array or rewriting movement code.

**Not resolved and not silently named:** complete `+$216..+$319` field-by-field classification; control bit meanings and AI-versus-human dispatch; detailed source of vertical impulse and non-driven planar terms; four-wheel collision/surface state; exact fuel, turbo, damage and pit servicing state; `+$274/+$276` heading reference semantics; `+$2D2..+$2E5` flags/counters; all alternate `$38` frame ranges; original update call order and scheduling; race exit/task teardown. These remain in **one** list on [[Further Investigation]]. They are **follow-up routine-specific extraction questions**, not missing allocation/stride/ownership. Do not claim this Wiki map recreates complete gameplay or constitutes a standalone module.


## Stage 3B reconciled live fields, original-control paths and effect coroutines (13 October 2026)

The original Stage 1A/1B/1C and Stage 2/2B/2C source-level construction, lifetime and retirement findings above/below remain retained. This section updates *later established consumers* of the same fields; where early Stage 1C explicitly marked an item unknown, the later Stage 3B evidence takes precedence rather than implying an unresolved allocation/ownership question.

| Native context field | Confirmed consumer / purpose | Current standalone status at owner-accepted Pass 58 |
|---|---|---|
| `A5+$244.w` | Commanded signed acceleration/braking delta; also original `$A7D2` MPG fuel-drain operand after `MOVE.L` / `SWAP` | Original calculation active; **not** a fuel formula based on current speed |
| `A5+$246.w` | Forward speed, used by movement/speed cap and `$A9D2` pit speed gate | Original speed/physics active; distinct from fuel multiply operand |
| `A5+$248.w` | `$A854` Tyres-derived steering increment **and** heading-error/corner-throttle threshold | Original leaf present; host-cleared CPU-mode bit suppresses original 50% mode increase |
| `A5+$24A.w / +$24C.w` | Base/live Engine speed cap from `player+$E2`; damage and exhaustion can reduce live cap | Retail consumer integrated; standalone player initial upgrade context not full retail yet |
| `A5+$2D2.w` | Native damage reserve, original start `$0200` | Distinct from fuel; source and native diagnostic available |
| `A5+$2D8.w` | Delays opponent waypoint-conflict preference switching; original `$A23C=$00C8` | Start gate not yet reproduced consistently in live host |
| `A5+$2DE` bit 0 | Generated/CPU control classification from `player+$5F.b` | Host clears it during P58 live admission; bounded P59 priority |
| `A5+$2DE` bits 1 / 2 / 7 | Pickup vertical-band, committed service, request control respectively | Some paths original, pit release remains host shortcut |
| `A5+$2E4.w` | MPG fuel reserve, original start `$7FFF` | P58 Amiga low and empty seen; source RNG path included but activity unobserved |
| `A5+$2E6.l / +$2EA.l` | Associated player / selected `$16`-byte pit record | Original ownership established |
| `A5+$2EE.l / +$2F6.l` | Preferred and alternate A/B descriptor pointers | Original `$AEBA` swap source-proven but host stubbed |
| `A5+$2F2.l` | Currently selected active descriptor (including C where appropriate) | Original `$A3A2/$A4FE` processing active |
| `A5+$2FA.w` | Native pit timer/cooldown (`$0190` initial; `$00C8` upon original `$A6D6` release) | Original service/release not yet integrated |
| `A5+$2FC.l / +$300.l` | Nearest physical waypoint and its signed-link steering target | Updated only on `(A6+$18EC&3)==A5+$278` original phase |
| `A5+$304 / +$308 / +$30C` | Other three live car context pointers, used in `$A43E` pointer-identity conflict testing | Original relationships established |
| `A5+$310 / +$312 / +$314` | Car-specific condition / AI Turbo cooldown / Turbo timer | Counters/condition observed but full Turbo activation deferred |

### Fuel operand: original `MOVE.L`, `BMI`, `SWAP`, `MULU.W`, `LSR.W`

The original `$A7DC MOVE.L $0244(A5),D0` loads **two words**: signed command at `car+$244.w` in the high half and forward speed at `car+$246.w` in the low half. `$A7E0 BMI.S` skips the nonnegative drain branch for a negative command; `$A7E2 SWAP D0` moves command into the low half, followed by `MULU.W (11−player+$CC),D0`, `LSR.W #1,D0`, and `SUB.W D0,car+$2E4`. Preserve original word-width/condition-code behaviour; do **not** rewrite the input as a speed-dependent formula. `$ACE4` low-fuel notification remains an external callback boundary in P58, even though fuel-low and fuel-empty status were accepted on Amiga.

### CPU steering and phased route selection

Original `$A1E0/$A1E8` constructs control-source bit 0 of `$2DE` from the selected player and `$A382/$A87E` branches distinguish generated versus sampled-input modes. `$A854` derives `+$248` from Tyres and scales it by 1.5× for CPU mode; `$A8A0` uses **that very word** as the turn increment and `$A412` uses it to gate corner acceleration. Pass 58's `HostAdmitOneLiveRoute` clears `$2DE` bit 0 before live movement and its manual red branch calls `$A43E`, unlike the original sampled-input branch. Preserve the original source differences during integration rather than adding host speed/turn bonuses.

`$A4FE..$A53D` writes `+$2F2` every call but only updates `+$2FC` and `+$300` on the original per-car tick phase. `$B0C0..$B105` scans `descriptor+$08.w` ordinary physical six-byte records with Manhattan <=48 and squared-distance minimum, excluding the boundary from nearest consideration; an ordinary link **may** still target that boundary. A no-in-radius candidate can leave a descriptor pointer in A0, not null; the caller does not add a safe fallback. `$AEBA..$AEC9` swaps preferred descriptors `+$2EE/+$2F6` on a native `$A43E` other-target conflict when `$2D8` permits; Pass 58 uses a counter-only shim there. These are separate *preference*, *active route* and *steering target* states.

### Event context admission and ownership are separate from four car contexts

Original `$C780/$C790/$C7BE` creates `$244`-byte **event coroutines**; `$C790` passes the event entry point in A0 to the allocator and yields through `$CD0C` when no task is available, retrying later. `$C780` additionally copies the spawning car's projected screen X/Y (`A5+$216.w / +$218.w`) into matching event state, and spawners commonly set `event+$232.l=A5`. `$A640` pit crew uses `$C790` directly; `$ACA8` debris, `$AFA4` spray, `$ACE4` warning and `$A99E` Turbo smoke use `$C780`. Event tasks must follow original lifecycle/retirement rather than synchronous host animations; they are not `$31A` car tasks or `$124` player records. Graphic producers and exact original source windows are on [[Stage 3B - Original Race Effects and Event Tasks]].

### Remaining original-vs-host distinction

The owner accepted Pass 58 (`RC=0`) with original motion, surface/rough contact, wall rebound, opponent collision, damage, running counters, MPG fuel threshold/exhaustion, height rendering and lap progression; its `RNG`, vertical impulse, damage-cap depletion/restoration were **not exercised in that particular run**, not failures. Original pit servicing, A/B opponent preference swap, generated CPU-mode classification, Turbo request/action and full original event-task presentation remain later source-first integration items. Do not infer status from earlier Stage 1C labels that predate these accepted passes.

## Stage 2 — Original race execution, scheduler and interrupt call graph (9 October 2026)

### Scope, source and confidence

This pass follows **execution relationships**, not new car-record discovery. Evidence is from the retail `Disk.1` decrunched `$1206A`-byte original main image (`runtime = main offset + $1000`), including direct 68000 branch/call operands. Stage 1A already proved four `$31A` A5 car coroutines and Stage 1B proved the A6 `$E590` global workspace: neither ownership result is re-opened here. A call-site trace establishes **which code is entered**, but does not by itself prove a full frame's elapsed wall-clock time or prove a task's release by the existence of a generic release function.

**Settled in this Stage 2 pass:** main/game-to-race entry, the four-car constructor's reachable caller, pre-run cooperative yields, conditional ordered per-car update calls, the task-switch mechanism, the actual installed interrupt vector and its register-save workspace, two original wait services and the race routine's visible return boundary. **Still unresolved:** the car-task-specific termination/release path and exact post-race heap lifetime; some race-end condition semantics and whether graphics/audio must be copied or replaced for a headless port. The results below should support Stage 3 *planning*, not a claim that the original engine already runs independently.

### 1. Entry chain: original startup → event runner → race

The original boot sets A6 and installs its scheduler and interrupt infrastructure before entering the wider menu/championship loop. Direct executable call sites:

| Call site (runtime) | Direct target | Meaning supported by caller/target |
|---|---|---|
| `$628A` | `$CD66` | Initialise the two cooperative scheduler roots at `A6+$18D0/+$18DC`. |
| `$62A6` | level-3 interrupt vector `$006C.w ← $00006B96` | Install the game-owned interrupt handler. |
| `$62EA` | `$CD02` | Enter the `+$18D0` root scheduler context (`A5` selected from the root list). |
| `$6300` | `$634A` | Main game/championship loop's event-processing call. |
| `$63AC` | `$6444` | Preparation within event processing; not the car constructor. |
| `$63B0` | `$6574` | **Race-running routine**; returned to the event/championship caller. |
| `$63FE` | `$6508` | Advance the original active `$82` race pointer, separately from racing. |
| `$65EC` | `$9D48` | Construct four fresh race-car/task contexts. |
| `$9D62/$9D6E/$9D7A/$9D86` | `$C776` | Request/schedule the four `$31A` contexts. |
| `$66B0` | `RTS` | Visible end/return of the original `$6574` race-running routine. |

The original code at the critical transition is:

```asm
; Original race/championship dispatcher (abridged)
$63AC  BSR.W    $6444
$63B0  BSR.W    $6574         ; run selected race
$63B4  ST       $45BA(A6)    ; later race/post-race control follows
; ... transition, results and championship logic ...
$63FE  BSR.W    $6508         ; advance active $82 race record

; In the selected-race routine
$65D4  MOVE.B   $3E39(A6),D0 ; control/state combination feeding Z flag
$65D8  OR.B     $41A5(A6),D0
$65DC  OR.B     $4081(A6),D0
$65E0  SEQ      $45B2(A6)   ; write condition-derived race state
$65E4  SF       $45BB(A6)   ; clear race-running gate
$65E8  SF       $45BD(A6)   ; clear second gate
$65EC  BSR.W    $9D48         ; FOUR live car tasks, not four player records
; ... draw/audio/timing/flag state and race loop ...
$66A2  MOVEQ    #$14,D0
$66A4  BSR.W    $CD44         ; wait against interrupt-maintained timebase
$66AC  BSR.W    $58DA         ; later race helper; NOT proof of deleting car tasks
$66B0  RTS
```

**Important qualification:** this is a **bounded execution outline**, not an assertion that each line between `$65EC` and `$66B0` runs in the same tick. The intervening code contains conditions, loops, yields and presentation work. Race progression, display/results and subsequent championship control remain managed by the original game and cannot be included unchanged in an independent race engine.

The race pointer at `A6+$3DD6` continues to select a `$82` race definition (Stage 1B and [[Race, Car and Pit Runtime Structures]]); race event advancement at `$6508` is an *outer* championship responsibility and must not be mistaken for an in-race lap-completion routine.

### 2. Car entry, first cooperative switch, and ordered update calls

Each created car task begins at the original `$A16C`, `$A176`, `$A180` or `$A18A` entry, converging on common initialisation around `$A194`. The bootstrap fills `A5+$2E6` with the assigned persistent player pointer, seeds route/pit/position/upgrade-dependent fields (Stage 1C), and reaches the first call sequence around `$A2F0`.

```asm
$A2F0  BSR.W    $AB56    ; task-local presentation/progression helper
$A2F4  BSR.W    $A336    ; task-local race/control state helper
$A2F8  BSR.W    $A6FE    ; car update/conditional dispatch
$A2FC  BEQ.S    $A2F4    ; original conditional repetition
$A2FE  BSR.W    $CD0C    ; yield/switch, no return on same car until rescheduled
$A302  BTST     #6,$02DE(A5)
$A308  BNE.S    $A2FE
$A30A  BTST     #7,$02DE(A5)
$A310  BNE.S    $A2FE
```

The update routine at `$A6FE` contains a **code-proven sequential set of direct calls**. Conditional state bits at `A6+$45B0` and `A6+$45BB` can bypass portions of it; therefore “each call once per video frame” is **not** proved. When the branch reaches the full update group, the original order is:

| Original call | Target | Proven direct stage / function |
|---|---|---|
| `$A70C` | `$A854` | Tyre/handling-derived state preparation (see Stage 1C). |
| `$A710` | `$A87E` | Controls/heading state processing. |
| `$A714` | `$AA5A` | **Forward-speed integration and ceiling clamp** (`A5+$244/+$246/+$24C`). |
| `$A718` | `$AAB0` | **Heading-based displacement + X/height/Y integration**, using `$B042` and table `$E310`. |
| `$A71C` | `$A82A` | Additional car update helper; full side effects not mapped. |
| `$A720` | `$A7D2` | Additional vehicle/player-dependent processing. |
| `$A724` | `$AB56` | Subsequent task-local processing. |
| `$A728` | `$AB22` | Car frame selection and graphics state (normal `$38` frames). |
| `$A72C` | `$A9D2` | Pit-related/countdown state. |
| `$A730` | `$AB68` | Collision/terrain/presentation-adjacent helper group; detailed sub-call dependency open. |

Immediately after this dispatch, the original routine updates the global draw list at `A6+$3DB6` using the local car object at `A5+$220`. Later, `$A7CA` executes `BSR.W $CD0C` (another cooperative switch). The code after that yield branches into a shared tail/return. **Do not read the apparent linear instruction order as a conventional one-car synchronous step function**: A5 and A7 are switched by the scheduler, and the original code expects later resumption of each task.

For this stage the bounded proof is the **direct order and conditions** visible in `$A6FA..$A73C`, not the complete contents of each callee. Physics/control effects already established in Stage 1C are cited by their real consumers; fuel, turbo, damage, detailed surface contact and opponent interaction remain separate callee-level dependencies.

### 3. The actual coroutine switch and root contexts

The game initialises the two root headers at `A6+$18D0` and `A6+$18DC` through `$CD66..$CD82`. Each root's next/previous pointers refer to itself initially; its saved stack pointer is separately installed at `+$08`.

```asm
$CD02  LEA      $18D0(A6),A5
$CD06  BRA.S    $CD0C
$CD08  LEA      $18DC(A6),A5
$CD0C  MOVE.L   A7,$0008(A5)   ; save current stack in current task
$CD10  MOVEA.L  (A5),A5        ; follow NEXT-task pointer
$CD12  MOVEA.L  $0008(A5),A7   ; load next task's stack
$CD16  RTS                    ; resume its saved return address
```

The main entry at `$62EA` calls `$CD02`; the interrupt path calls `$CD08` at `$6C26`. The common car coroutines call `$CD0C` themselves (e.g. `$A2FE`, `$A7CA`). Tasks are linked dynamically using `+$000/+004` and stack `+$008`; these slots belong to each independently allocated `$31A` context. A consumer that merely runs `$A6FE` four times on a conventional CPU call stack would **not** preserve the original coroutine state, local task stack or ordering.

### 4. Hardware interrupt source and two different wait methods

**Newly proved in Stage 2:** the game installs the absolute **level-3 autovector** at address `$006C` with the handler's original entry `$6B96` (runtime `$62A6`). This is not just a timer guessed from the presence of an `RTE`.

```asm
$62A6  MOVE.L   #$00006B96,$006C.W   ; level-3 interrupt handler

$6B96  MOVEM.L  D0-D7/A0-A6,$00006C52.L ; save registers to image workspace
; ... hardware/status handling; original handler reloads A6=$E590 ...
$6C18  TST.B    $45B0(A6)
$6C1C  BNE.S    $6C22
$6C1E  ADDQ.L   #1,$18EA(A6)  ; shared race/timing counter advances when enabled
$6C22  BSR.W    $6CB8
$6C26  BSR.W    $CD08        ; switch via alternate scheduler root
; ... shared render/interrupt work ...
$6C48  MOVEM.L  $00006C52(PC),D0-D7/A0-A6 ; restore original saved set
$6C4E  RTE
```

The exact register-save/restoration *address* is particularly important: the entry uses an **absolute long** destination `$00006C52`, while the exit uses a **PC-relative** source resolving to `$6C52`. The code at `$6C52` is executable-image-adjacent scratch, not a task-local area. An extracted module must relocate/provide that scratch and cannot blindly leave an absolute `$006C` vector installation or `$DFFxxx` hardware accesses in otherwise independent code. The level-3 interrupt is a plausible original cadence source; an exact **one game update per display refresh** relation has not been established by this source trace.

The wait helper at `$CD42/$CD44` uses **the value at `A6+$18EA`**, whereas `$CD5A` performs a fixed number of cooperative yields:

```asm
$CD42  MOVEQ    #1,D0
$CD44  EXT.L    D0
$CD46  ADD.L    $18EA(A6),D0   ; target tick = now + requested D0
$CD4A  MOVE.L   D0,-(A7)
$CD4C  BSR.S    $CD0C         ; yield
$CD4E  MOVE.L   $18EA(A6),D0
$CD52  SUB.L    (A7),D0      ; now - target
$CD54  BMI.S    $CD4C         ; not there yet: yield again
$CD56  ADDQ.W   #4,A7
$CD58  RTS

$CD5A  MOVE.W   D0,-(A7)
$CD5C  BSR.S    $CD0C
$CD5E  SUBQ.W   #1,(A7)
$CD60  BNE.S    $CD5C
$CD62  ADDQ.W   #2,A7
$CD64  RTS
```

Unlike a simplistic delay-loop port, `$CD44` will only complete if the external time source supplies advancing `A6+$18EA` ticks **and cooperative task selection continues**. The `A6+$45B0` gate may suspend advancement. The saved scheduler stacks and the interrupt worker must therefore be part of the extraction contract or deliberately replaced with a behaviourally justified scheduling layer; this pass does **not** choose that design.

### 5. Race exit and task release — Stage 2 initial evidence limits (resolved in Stage 2C)

The ordinary outer race call visibly **returns**: `$63B0 BSR.W $6574` eventually returns through `$66B0 RTS`; the event/championship wrapper goes on to results/state and eventually `$6508` advances its selected event. That proves a **race-runner return boundary**, *not* the release of every heap-allocated coroutine.

A generic current-task termination routine exists at `$CD18`; it is reached by several other unconditional branches in the original executable (for example `$6E1A`, `$7DBE`, `$8ADE`, `$B5B4/$B5EE`, `$C874`). Its original operations show what a task exit must do:

```asm
$CD18  MOVEQ    #0,D0
$CD1A  MOVE.W   $0214(A5),D0  ; remember task allocation length
$CD1E  MOVEA.L  A5,A0        ; to-be-freed context
$CD20  MOVEA.L  (A5),A5      ; choose next task
$CD22  MOVEA.L  $0008(A5),A7 ; resume its saved stack
$CD26  MOVEM.L  ...,-(A7)    ; preserve registers during unlink
$CD2A  MOVEA.L  (A0),A4     ; unlinked task's next
$CD2C  MOVEA.L  $0004(A0),A0 ; unlinked task's previous
$CD30  MOVE.L   A4,(A0)     ; prev->next = next
$CD32  MOVE.L   A0,$0004(A4) ; next->prev = prev
$CD36  MOVEM.L  (A7)+,...
$CD3A  SUBQ.W   #1,$18E8(A6)
$CD3E  BRA.W    $B902       ; allocator-free path, tail branch
```

**Critical negative result:** a scan of direct 68000 branch destinations into `$CD00..$CD7F` identifies the generic `$CD18` branches above, but **no proven direct branch from the original four-car entry/update span `$A16C..$B1FF` into `$CD18`**. That is **not** proof that the cars leak or that no indirect termination exists; it means the exact per-car task-exit edge has not been established. Likewise the four A6 car-pointer slots `+$45BE/+$45C2/+$45C6/+$45CA` are directly assigned at `$9D66/$9D72/$9D7E/$9D8A` and then read to wire the opponent links; no explicit direct *clearing* of those four slot operands has been identified elsewhere in the main image. Broad/global clearing, indirect writes or different teardown paths may still be responsible.

At the time of the **initial** Stage 2 pass, the source supported two separate conclusions: (a) the original engine has a real linked-task removal/free primitive, and (b) the task-release order and exact car-specific call path had not yet been proved. **Stage 2C below supersedes (b), identifying the shared epoch, conditional car exit and direct branch through `$C874` into `$CD18`.** **Do not document leak-free per-race teardown as settled and do not assume all four contexts are simply persistent across races.** `A6+$18E8` is decremented on task removal and incremented during creation (`$CE2E`), but its value alone does not identify which entries were removed.

### 6. Extraction implications and next bounded questions

The original race-runner cannot be copied as a plain `RunRace()` with one synchronous `UpdateCar()` call per car without resolving these dependencies:

1. **Execution/ownership:** four individually allocated `$31A` A5 task contexts, live separate stacks and linked task roots, plus static A6 global workspace and external selected `$82` race/route/pit/player inputs (Stages 1A–1C).
2. **Timebase/scheduling:** original installed level-3 interrupt at `$6B96`, shared counter `A6+$18EA`, `$CD0C` task switch and `$CD44/$CD5A` wait services; distinguish interrupt ticks from completed car updates.
3. **Car update and outputs:** the conditional call group `$A70C..$A730`, renderer/draw-list node `A5+$220` and original hardware-facing routines; decide later whether to preserve exact graphics/audio or expose effects as host callbacks.
4. **End-of-race lifetime:** trace the **actual caller/flag/indirect path** which suspends or deletes the four car tasks as `$6574` returns. The generic `$CD18` path by itself is insufficient. Identify any race-specific timer/graphics/loader allocations which are freed and which persist across events.
5. **Independent control interface:** inspect how `A6+$45B0/+$45BB/+$45AC/+$45BD` drive race start, tick suspension and finish; these are not yet a documented external API or human/CPU input protocol.

**Historical Stage 2 status, before Stage 2C:** core call chain, per-car ordered dispatch, scheduler switch, interrupt installation/timebase and generic free primitive were code-proven. The previously missing car-specific teardown chain is now resolved in Stage 2C; the runner's `13/14` finish sentinel and resource-release edge are now documented in Stage 2B below. track those gaps only on [[Further Investigation]]. This is an evidence boundary, **not** a request to start Stage 3 or build a standalone game/HTML5 implementation without those dependencies.

## Stage 2B — the race finish sentinel and post-race release boundary

**Scope:** This pass follows the unfinished transition from a racing car's accepted lap to the selected-race runner's finish path, then distinguishes **track-resource release** from **coroutine/vehicle-context release**. The original task scheduler, memory ownership and normal movement-field map above remain unchanged. All `$` addresses below are runtime addresses in the original decrunched `Disk.1` executable, not WHDLoad hook locations.

### 1. An accepted lap reaches a finish test

The route/waypoint progression path at `$A4A8` increments the current car's lap field and calls `$AA1C` to reconcile it against the associated player and the currently selected `$82` race record:

```asm
$A4A8  ADDQ.W   #1,$0318(A5)     ; accepted lap transition
$A4AC  BSR.W    $AA1C           ; per-car lap/finish bookkeeping

$AA1C  MOVEA.L  $3DD6(A6),A0    ; current $82 race record
$AA20  MOVEA.L  $02E6(A5),A1    ; this car's player record
$AA24  MOVE.W   $0026(A1),D0    ; player's recorded lap/status value
$AA28  MOVE.W   $0318(A5),D3    ; current car's lap count
$AA2C  CMP.W    D0,D3
$AA2E  BLE.S    $AA58           ; no new higher lap: return
$AA30  MOVE.W   D3,D0
$AA32  CMPI.W   #$000E,D0      ; explicit fixed sentinel: 14
$AA36  BNE.S    $AA3C
$AA38  ST       $45BD(A6)       ; set shared finish/transition gate
$AA3C  CMP.W    $0028(A0),D0   ; equals selected race's lap total?
$AA40  BNE.S    $AA50
$AA42  MOVEQ    #$0D,D0        ; replace matched value by 13
$AA44  MOVE.W   #1,$45D4(A6)
$AA4A  MOVE.W   #$001A,$45D6(A6)
$AA50  MOVE.W   D0,$0026(A1)
$AA54  MOVE.W   D0,$0318(A5)
$AA58  RTS
```

**Important relationship:** `race+$28.w` is a **configurable race-lap total** but the value `14` (`$000E`) is an **independent hard-coded sentinel**. Equality to the configured total assigns `13` (`$0D`) back to **both** `player+$26` and `A5+$318`, as well as writing the two global `+$45D4/+$45D6` status words. A subsequent accepted lap transition which raises the car's lap field from 13 to 14 can then raise `A6+$45BD`. In particular, the `14` compare must **not** be interpreted as proof that every retail race has fourteen laps, or that `$45BD` is set immediately at `race+$28` equality.

The eleven original race-record totals, read directly at `$5902 + ($82 × eventIndex) + $28.w`, are:

```text
Event:  1  2  3  4  5  6  7  8  9 10 11
Laps:   8  8 10 10 11 10  9 10 11 12 12
```

This proves that the special `13/14` values are a **state/termination mechanism separate from retail event length**. It also matters to any future standalone engine accepting lap totals **above 14**: the unmodified retail compare can set the shared sentinel before the configured total is reached. The precise behaviour with extended/custom lap totals requires an actual original/modified runtime test; Stage 2B does **not** claim a tested failure or change current WHDLoad behaviour.

The source scan for the **direct** `A6+$45BD` displacement identifies the explicit `SF` at `$65E8` (race-runner initialisation) and `ST` at `$AA38` (accepted lap state 14); the remaining direct uses test the byte rather than establishing alternative setters. This is a focused code-reference finding, not a runtime assertion about every indirectly addressed write.

### 2. The selected-race runner watches the shared gate

The race-running routine first resets the state bytes and allocates the four car tasks. Later, it waits for/uses the flags raised by the workers. Relevant original control-flow excerpts:

```asm
$65E4  SF       $45BB(A6)       ; initial clear
$65E8  SF       $45BD(A6)       ; initial clear of shared finish gate
$65EC  BSR.W    $9D48           ; create four car/task contexts

$663A  ST       $45BB(A6)       ; switch phase/gate after wait
; ... additional wait and conditional control ...
$6652  ST       $45AC(A6)       ; set another race state gate on a conditional path
$6656  TST.B    $45AC(A6)
$665A  BNE.S    $668A           ; not yet on the finish-check path
$665C  TST.B    $45BD(A6)
$6660  BEQ.S    $6642           ; keep waiting without shared finish gate
; ... race finish/presentation sequence ...
$66AC  BSR.W    $58DA           ; release selected race's resource-backed state
$66B0  RTS                      ; return to outer championship dispatcher
```

**Offset caution:** `$6656` is the test instruction and `$665A` the conditional branch; `$665C` tests `+$45BD` and `$6660` branches. These are the actual instruction addresses, rather than an inferred high-level `raceFinished` routine. `+$45AC` can keep execution on a different path, so **setting `+$45BD` alone is not a proof of instantaneous outer-race return**. The exact frame/tick of the transition and flag behaviour on pause/AI/finished cars remain candidates for live tracing.

### 3. `$58DA` unloads three track resources; it does NOT delete the four A5 car contexts

The previously known final call at `$66AC` has now been followed into its callee. `$66A8` obtains the active race pointer; the routine at `$58DA` reads three resource-directory entry pointers from the race record (Foreground `+$3A`, Surface `+$3E`, Recovery `+$42`), routes each through the **resource free** service `$BB1A`, and clears corresponding global resource state:

```asm
$66A8  MOVEA.L  $3DD6(A6),A0  ; selected race
$66AC  BSR.W    $58DA

$58DA  MOVEA.L  A0,A2
$58DC  MOVEA.L  $003A(A2),A0   ; foreground resource-entry pointer
$58E0  BSR.W    $BB1A
$58E4  CLR.L    $4292(A6)
$58E8  MOVEA.L  $003E(A2),A0   ; surface resource-entry pointer
$58EC  BSR.W    $BB1A
$58F0  CLR.L    $4296(A6)
$58F4  MOVEA.L  $0042(A2),A0   ; recovery resource-entry pointer
$58F8  BSR.W    $BB1A
$58FC  CLR.L    $429A(A6)
$5900  RTS
```

The service at `$BB1A` operates on a *resource-directory entry*, reads its `+$10.l` size and `+$0C.l` allocation pointer, clears `+$0C.l`, and invokes the allocator-free path at `$B900`. Its compact original release sequence is:

```asm
$BB1A  MOVEM.L  ...,-(A7)
$BB1E  MOVEA.L  A0,A1
$BB20  MOVE.L   $0010(A1),D0   ; allocated byte length in directory entry
$BB24  MOVEA.L  $000C(A1),A0   ; resource payload address
$BB28  CLR.L    $000C(A1)      ; directory entry no longer owns the payload
$BB2C  BSR.W    $B900          ; free heap allocation
$BB30  MOVEM.L  (A7)+,...
$BB34  RTS
```

It is not the coroutine `A5` unlink/free service at `$CD18`. In particular, **`$58DA` does not dereference `A6+$45BE/+$45C2/+$45C6/+$45CA` and cannot by itself prove removal of the four car tasks**. The separate race-background/freeing and other temporary resource work is not exhaustively re-traced here.

### 4. Stage 2B historical teardown question (answered by Stage 2C)

The original coroutine creation path (`$9D48 -> $C776 -> $CDC6`) inserts four independently allocated task contexts into scheduler links. The generic task deletion path `$CD18..$CD40` unlinks the **currently selected A5 task** and decrements `A6+$18E8`. This is a distinct operation from the resource-directory release at `$BB1A`. A focused static direct-branch check has not established a branch from the car-code span `$A16C..$B1FF` to `$CD18`; other workers do reach `$CD18` through their own exits. This does **not** rule out a call via another function, indirect transfer, scheduler-side unlink or program-wide allocator reset.

To settle the remaining point with minimum further work, capture **one original-game race boundary** in an emulator debugger:

1. At the return from `$9D48` during race 1, record four pointer slot values (`A6+$45BE`, `+$45C2`, `+$45C6`, `+$45CA`), `A6+$18E8` and the linked list rooted at `A6+$18DC` (next/previous links at task `+$00/+04`, stack pointer `+$08`). The absolute offsets follow `A6=$E590` on the retail build.
2. Break/log on `$CD18` and `$B902` during the transition through `$66AC -> $58DA -> $66B0` and until the **next** `$9D48`. Record A5 at each task deletion; for resource frees use the **pointer passed as A0**, so that `BB1A` resource allocations are not mistaken for car contexts.
3. Immediately before the next race's `$9D48`, inspect whether the previous four pointers still name scheduler-list members, whether their memory remains allocated and whether `A6+$18E8` returned to the pre-race value. Check whether their pointer slots have been reset or simply overwritten at construction.
4. Repeat the capture across one second race if the first boundary does not show a definitive release. An unchanged pointer slot **alone** does not establish a live task: the owner might have left a stale address in the slot after freeing the context.

A source-only scan cannot replace those runtime observations. If those checks show that the four contexts survive, the standalone module must explicitly decide its own repeated-race lifecycle rather than treating retail persistence as leak-free teardown. If they show removal, record the exact original call path and timing, and **then** mark Stage 2 teardown resolved.

**Stage 2B historical outcome (the task-free uncertainty is superseded by Stage 2C):** the original finish-condition state machine's key `13/14` sentinel, the relationship to variable retail lap totals, the runner's `+$45AC/+$45BD` test and the specific resource-release path at `$58DA` are now code-proven. The **task-specific car unlink/free path** is the remaining Stage 2 ownership blocker. Do not re-investigate these settled comparisons, race-record totals or resource-pointer offsets in the next pass.

## Stage 2C — Original four-car coroutine stop, unlink and free (9 October 2026)

**Stage 2 source-level milestone: COMPLETE.** The missing path is not a direct call from the A5 car code to `$CD18`. The normal car task **tail-branches to `$C874`, which immediately tail-branches to `$CD18`**. Its decision to stop running comes from a **global generation/epoch word** at `A6+$18C4`, changed by the outer race runner. This closes the Stage 2B task-ownership question without assuming that deleting a track resource also deletes a car or that scheduler entries persist into the next race.

### 1. Task construction attaches each car to the shared race generation

The previously proven path `$65EC -> $9D48 -> $C776 -> $C7C6 -> $CDC8` independently constructs all four `$31A`-byte car tasks. The common task-creation wrapper then overrides the scheduler-provided default `A5+$20C` pointer with an address inside the original A6 global workspace. The following bytes are from the original game at runtime `$C7FC..$C808`:

```asm
$C7FC  LEA       $18C4(A6),A2        ; address of shared epoch word
$C800  MOVE.L    A2,$020C(A0)       ; car task's epoch-source pointer
$C804  MOVE.W    (A2),$0210(A0)     ; capture current epoch value
```

Here **A0 is the newly allocated task base** (the future A5), and the record fields are therefore:

| Car-task field | Width | Proven meaning |
|---|---|---|
| `A5+$20C` | long | Pointer to the global epoch word `A6+$18C4`. The task creation wrapper sets this for each car. |
| `A5+$210` | word | Snapshot of the shared epoch on creation, used as the race/task generation ID. |
| `A5+$214` | word | Allocator-requested task size (`$031A` for each car), consumed on task exit. |
| `A5+$000/+$004/+$008` | longs | Coroutine next/previous/saved-stack pointers, already proved in Stage 1A. |

**Correction to earlier assumptions:** `+$20C` is not permanently just an intra-task self-pointer. The generic scheduler initially establishes a local bookkeeping pointer in the allocation path, but the car-task wrapper explicitly replaces `+$20C` with the shared A6 epoch pointer before the task runs. Do not rename `+$210` as a frame counter or infer task life from its numeric value alone.

### 2. The scheduler/update return compares the captured and current epoch

The common tail at `$CCD2` reads the source pointer and compares the initial snapshot against the pointed-to current word:

```asm
$CCD2  MOVEA.L   $020C(A5),A0
$CCD6  MOVE.W    $0210(A5),D0
$CCDA  SUB.W     (A0),D0            ; snapshot - current generation
$CCDC  RTS                          ; returns with Z=1 if unchanged
```

For each task this is reached through the conditional full-car update path:

```asm
$A2F4  BSR.W     $A336                 ; pre-update car/AI helper
$A2F8  BSR.W     $A6FE                 ; car update entry
$A2FC  BEQ.S     $A2F4                 ; same generation: keep running
$A2FE  BSR.W     $CD0C                 ; generation changed: yield
$A302  BTST      #6,$02DE(A5)
$A308  BNE.S     $A2FE                 ; wait while bit 6 remains set
$A30A  BTST      #7,$02DE(A5)
$A310  BNE.S     $A2FE                 ; wait while bit 7 remains set
```

The **actual tail** of the update routine is a branch to this epoch comparator, after the car's update, draw-list and other per-car work:

```asm
$A7CA  BSR.W     $CD0C                 ; cooperative yield
$A7CE  BRA.W     $CCD2                 ; return comparator result to $A2FC
```

Thus an unchanged generation keeps a car coroutine active. A changed generation eventually takes the fall-through at `$A2FE`, subject to the two task-local bit checks. These exact branch conditions explain why simply searching for calls to `$CD18` in the car code missed its normal exit path. This is a *generation-test* mechanism, **not** a per-car comparison against the shared race-finish byte `A6+$45BD`.

### 3. Race finish invalidates the generation before freeing graphics data

The original race runner increments the shared word near its final exit, **after** its race-completion sequence and **before** releasing track resources:

```asm
$6692  BSR.W     $CEAA                 ; preceding race-end helper
$6696  ADDQ.W    #1,$18C4(A6)         ; INVALIDATE all car-task epochs
$669A  ADDQ.W    #1,$18CC(A6)
$669E  ADDQ.W    #1,$18C8(A6)
$66A2  MOVEQ     #$14,D0              ; 20 timebase ticks
$66A4  BSR.W     $CD44                 ; cooperative tick wait / grace period
$66A8  MOVEA.L   $3DD6(A6),A0          ; current race record
$66AC  BSR.W     $58DA                 ; unload foreground/surface/recovery
$66B0  RTS                            ; return to championship dispatcher
```

`$CD44` is the previously proven tick-based cooperative wait using `A6+$18EA`. The **20-tick interval separates the invalidation of live car tasks from the unloading of their shared track assets**. That is consistent with allowing car coroutines to resume, see their changed generation, finish bookkeeping and free themselves first. Source inspection establishes the ordering; **it does not alone guarantee that every task has exited by an exact tick or prove all pause/status states satisfy the wait**. Those timing checks are normal later runtime acceptance tests rather than an unidentified car-removal routine.

A second original-code reference at `$73B6` also performs `ADDQ.W #1,$18C4(A6)` (followed by an increment of `+$18C6` and a 20-tick wait). This is another generation-invalidation path in a separate higher-level transition. The specific presentation/menu trigger need not be reverse-engineered to settle the race runner's `$6696` ownership edge. A literal-reference scan of the original main image found the `+$18C4` operands at `$6698`, `$73B8` and `$C7FE`, corresponding to these two increments and the creation-time `LEA`.

### 4. Car exit completes statistics and *reaches* the existing generic task remover

After a changed generation and the bit-6/bit-7 wait, the original car entry flows directly into its player statistics finalisation and **unconditional** teardown tail. The key original instructions are:

```asm
$A312  MOVEA.L   $02E6(A5),A4          ; car's player record
$A316  CLR.W     $0054(A4)
$A31A  BSR.W     $8272                 ; original finalisation helper
$A31E  MOVE.W    $0040(A4),D1
$A322  BEQ.S     $A332                 ; no divisor: skip quotient
$A324  MOVE.L    $003C(A4),D0
$A328  DIVU.W    D1,D0
$A32A  MOVE.W    D0,$0042(A4)
$A32E  ADD.W     D0,$0044(A4)
$A332  BRA.W     $C874                 ; CAR TASK EXIT — direct branch!

$C874  BRA.W     $CD18                 ; task-shutdown trampoline
```

The exact branch chain is **`$A332 -> $C874 -> $CD18`**. `$A332` is within the same common car entry sequence used by all four entry stubs `$A16C/$A176/$A180/$A18A`; it is not a menu-only worker or an unrelated animation task. The earlier Stage 2 negative scan searched only for a **direct** branch to `$CD18`, missing the intermediate `$C874`. This is a concrete resolution of the prior false uncertainty, not an assumption about idle/waiting tasks.

The generic exit removes the *current car/task A5* from the linked scheduler and returns its allocation to the heap:

```asm
$CD18  MOVEQ     #0,D0
$CD1A  MOVE.W    $0214(A5),D0          ; allocated size, e.g. $031A
$CD1E  MOVEA.L   A5,A0                 ; departing task context
$CD20  MOVEA.L   (A5),A5              ; select the next live task
$CD22  MOVEA.L   $0008(A5),A7         ; resume next task's stack
$CD26  MOVEM.L   ...,-(A7)            ; preserve unlink registers
$CD2A  MOVEA.L   (A0),A4              ; departing context's next
$CD2C  MOVEA.L   $0004(A0),A0         ; departing context's previous
$CD30  MOVE.L    A4,(A0)              ; previous->next = next
$CD32  MOVE.L    A0,$0004(A4)        ; next->previous = previous
$CD36  MOVEM.L   (A7)+,...
$CD3A  SUBQ.W    #1,$18E8(A6)        ; decrement scheduler count
$CD3E  BRA.W     $B900                ; allocator-free entry (not $B902)
```

The restored D0/A0 arguments carry the allocation size and departing context address into `$B900` (which begins `TST.L D0`). The free operation is distinct from `$BB1A`, which releases resource-directory-owned payloads. **No explicit clearing of the four pointer slots `A6+$45BE/+$45C2/+$45C6/+$45CA` is required to prove that the tasks have been unlinked and freed**; those locations can retain stale pointers until the next `$9D48` overwrites them. Never use non-zero slot values by themselves to judge whether a car is still alive.

### 5. Race-to-race ownership and Stage 2 closure

The complete original source-level life-cycle is now:

```text
$65EC -> $9D48                construct 4 separate $31A car contexts
$C7FC..$C804                 each captures A6+$18C4 into A5+$210
                                 and stores epoch pointer at A5+$20C
$A2F4 -> $A6FE -> $A7CE      per-task update + epoch check ($CCD2)
              | Z=1          continue racing on same generation
              | Z=0          yield; await clearance of A5+$2DE bits 6/7
$665C / $6660                runner's established shared finish gate
$6696                         runner increments A6+$18C4
$A312..$A332                 each exiting car finalises player statistics
$A332 -> $C874 -> $CD18      unlink task, decrement +$18E8, free via $B900
$66A2..$66A4                 runner allows 20 shared timebase ticks
$66AC -> $58DA -> $BB1A      unload race foreground/surface/recovery
$66B0                         return from race runner
(next race) $65EC -> $9D48   allocate four new contexts from the heap
```

The drawing above is a **dependency/ownership diagram**, not a claim that every instruction on different coroutines executes in the printed line order. The source proves how car tasks exit and how the runner invalidates them; exact interleaving depends on `$CD0C`, the level-3 timebase and the bit-6/7 clear conditions.

**Stage 2 is closed for static execution-graph and ownership research.** The former one-blocker question (how the four car tasks are removed) now has its original-code answer. Later Stage 3 development should use this as a known lifecycle contract rather than re-disassemble it. A focused emulator check of scheduler membership/`A6+$18E8` before and after one race, and a repeated-race heap check, remain **acceptance tests**, not reasons to keep Stage 2 academically open. They can reveal a timing bug or unexpected status-bit behaviour; if so record the runtime contradiction specifically.

Remaining separate work for Stage 3/4: define the supplied race/route/player/pit/resource inputs, explicit storage/stack ownership and epoch reset, level-3/tick-service replacement, callbacks or retained Amiga-facing graphics/audio, and runtime proof that the original CPU steering/physics/AI and effect paths execute without a full game environment. The independent Motorola 68000 engine and a later HTML5 game remain separate deliverables; neither has been implemented in this documentation pass.

