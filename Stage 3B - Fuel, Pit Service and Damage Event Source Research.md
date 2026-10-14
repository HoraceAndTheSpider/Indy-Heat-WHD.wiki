# Stage 3B — Fuel, Pit Service and Damage Event Source Research

**Research date:** 12 October 2026  
**Scope:** Preparation for passes following Pass 58; **no new engine candidate, no runtime-acceptance claim**.  
**Authority:** owner-tested Pass 57 observations; supplied/locally present Pass 58 candidate (`Stage_3b_Pass58.s`, `build_pass58.py` and original opcode fixtures); existing Wiki structures/graphics/upgrade findings; original runtime bytes decrunched from public `whdload/data/Disk.1` using the repository's `app/indyheat.js` Imploder implementation. No Dropbox or GitHub write was made.

## 1. Acceptance and reference boundaries

Pass 56 was owner-accepted with `RC=0`. Pass 57 reported successful diagnostics, authentic fuel-like slowdown after a prolonged run, but **no numeric return code** was included. Pass 58 is still a **candidate awaiting Amiga testing**. It restores the original random return on empty fuel and adds FUEL/EMPTY/RNG diagnostics. Do not report those diagnostics as observed until the user tests it.

Prior proven results are not reopened: four `$31A` car contexts, player stride `$124`, original resource directory, MPG descriptor `player+$CC`, Crew descriptor `player+$B6`, Engine descriptor `player+$E2`, normal `$38` car frames, contact/Recovery and existing original collisions.

**Important boundary:** Pass 58's live harness still uses host-allocated/host-timed tasks, an Intuition/graphics display, a host pit-box release and deferred event/service callbacks. Extracting genuine routine instructions is necessary, but restoring their original *caller, allocation and timing* is also necessary for retail parity.

## 2. Address correction: exact original entry points

Reviewing the original bytes and **PC-relative BSR.W displacement targets** identifies two earlier two-byte documentation errors. The preserved *instruction bodies* are genuine; the source labels/fixture filenames refer to addresses two bytes inside their actual retail entry instructions.

| Meaning | Correct original entry / extent | Earlier Pass 58 label (incorrect) | Proving retail call |
| --- | --- | --- | --- |
| Fuel RNG | **`$6E36..$6E4B`**, 22 bytes | `Original_6E38` / `$6E38..$6E4D` | `$A810: BSR.W`, extension at `$A812=$C624`; signed destination **`$6E36`** |
| Low-fuel/shared service warning event | **`$ACE4..$AD0D`**, 42 bytes | `$ACE6` | `$A806: BSR.W`, extension at `$A808=$04DC`; destination **`$ACE4`** |

For these retail `BSR.W` instructions, the displacement is relative to the **extension-word address**. At `$6E36`, the first opcode is `$202E` (`MOVE.L $18EE(A6),D0`); `$6E38` is its displacement word, **not** another entry. At `$ACE4`, the opcode is `$4A6D` (`TST.W $02FA(A5)`); `$ACE6` is its displacement word. Existing Pass 58 adapter routines still *assemble to the correct logical instruction bodies*, so these findings **do not by themselves diagnose a Pass 58 gameplay regression**. Rename labels, comments and fixture filenames when those routines next change, preserving the original 22-byte fixture's content, and amend any parity assertions that reference the incorrect retail addresses.

The existing Pass 58 byte-comparison is valuable evidence of a matching instruction sequence, but **byte equality alone did not catch an incorrect original runtime-address label**. Future source-parity checks should verify original entry offsets and PC-relative branch targets as well as byte slices.

## 3. Source-confirmed MPG fuel path

The existing Pass 58 Wiki correctly classifies `car+$2E4.w` as **fuel reserve**, separate from `car+$2D2.w` collision-damage reserve:

- `$A204`: original `MOVE.W #$7FFF,$02E4(A5)` seeds the fuel reserve (note the seed opcode begins `$A204`, not `$A206`, which is its immediate operand).
- `$A7D2..$A829`: the actual live routine uses the MPG descriptor `player+$CC.w`, speed from `car+$244/+246`, and `11 − MPG` to reduce the fuel reserve.
- `$A7EE..$A7FC`: zero/clamp and the conditional `car+$24C = $0080` reduced speed ceiling. `car+$310` gates that specific write.
- `$A7FE..$A809`: compares reserve with `$2EE0` and calls the shared warning/event path at **`$ACE4`** when at/below threshold.
- `$A810`: calls the original RNG at **`$6E36`** when empty; the original continuation at `$A814..$A828` adjusts and bounds the speed ceiling.
- The graphics banks `$0B/$0C` remain the established out-of-fuel overlay and companion smoke/effect bank (see `Race Presentation and Graphics Resources`); merely calling the fuel calculation does not render those banks.

The use of the exact RNG **with correct `BHI`** is already part of the Pass 58 candidate. The warning producer is **not**: Pass 58's `Host_P58_A806_EventDeferred` is an explicit `RTS` boundary. Consequently low fuel presently affects speed, but does not have the retail event/task presentation lifecycle.

### 3.1 Original low-fuel/shared warning event `$ACE4..$AD0D`

The unintegrated retail instructions have a concrete, bounded interface:

```asm
; Original runtime $ACE4..$AD0D — informational transcription.
; No claim this code is already safe to invoke in Pass 58.
Retail_ACE4_Warning:
    tst.w   $02FA(a5)
    bne.s   .done
    bset    #7,$02DE(a5)
    bne.s   .done
    clr.w   $02FA(a5)
    lea     Retail_B33E_Entry(pc),a0   ; retail PC target $B33E
    bsr.w   Retail_C780_TaskEntry      ; retail target $C780
    move.l  a5,$0232(a0)              ; new task retains car pointer
    movea.l $02E6(a5),a4
    move.w  #1,$0036(a4)              ; player status = 1
.done:
    rts
```

`A5` is the active car when called; the event task returned in `A0` has an owner pointer at its `+$232`. The original `BSET #7,car+$2DE` is **an event latch**, not a host-written convenience flag. Repeated calls are guarded by `car+$2FA` and the existing bit. The task-allocation/scheduler path at `$C780` is not yet integrated into the AmigaOS-safe host.

**Shared condition:** the original severe-damage branch at `$AC34` also calls **`$ACE4`**. It is therefore a shared warning/event producer, not a routine exclusive to low fuel.

## 4. Original pit service and refuelling — actual update mathematics

The original pit-service control entry begins at **`$A640`**; the bounded replenishment leaf is **`$A6A8..$A6D5`**. These are not yet invoked by the Pass 58 live pit adapter.

### 4.1 Service state and caller ordering

Original `$A640..$A6A7`:

- `$A640`: `BCLR #5,car+$2DE`, then conditional gate; the bit has a genuine retail role.
- `$A648`: PC-relative `LEA` selects event-task entry **`$B1A8`**. `$A64C` calls task admission at **`$C790`**, attaches the original car via task `+$232` and subsequently enters other service/timing checks. A new task cannot be approximated by invoking its rendering procedure in a synchronous host loop.
- `$A66A`: `MOVE.W #2,player+$36` sets the original **servicing** state.
- `$A670`: copies baseline `car+$24A` to speed ceiling `car+$24C`.
- `$A676`: `BSR.S $A6A8` invokes original damage-and-fuel replenishment.
- `$A678`: `BSR.W $A6E4` invokes the original subsequent service/heading state routine, followed by loop/flag checks.
- `$A694` clears an additional service latch (bit 4 of `car+$2DE`). `$A69E` clears `player+$36`, with the original release continuation afterwards.
- `$A6D6..$A6E3` contains a related service release/timer update: `BCLR #2,car+$2DE` and `MOVE.W #$00C8,car+$2FA`. Its specific call conditions must be preserved from the original flow.

The recurring **player+$36 values** are now source-linked: `1` in the shared warning producer, `2` during service and `0` on service completion. Other uses of the field may exist; do not call it an exhaustive enumeration.

### 4.2 Refill/repair arithmetic (original bytes; no invented coefficients)

The `$A6A8` leaf is particularly well bounded. `A5` is the car context; `A4` is loaded from `car+$2E6` for the Crew descriptor. Original instruction order:

```asm
; Original $A6A8..$A6D5, reference transcription.
Retail_A6A8_RepairAndFuel:
    move.w  #$0200,d0
    moveq   #4,d1
    lea     $02D2(a5),a0        ; collision damage reserve
    bsr.s   .AddClamped        ; +4, saturate at $0200
    move.w  #$7FFF,d0
    movea.l $02E6(a5),a4
    moveq   #0,d1
    move.w  $00B6(a4),d1        ; named Crew upgrade
    asl.w   #4,d1
    addi.w  #$0100,d1
    lea     $02E4(a5),a0        ; fuel reserve
.AddClamped:
    add.w   d1,(a0)
    cmp.w   (a0),d0
    bcc.s   .done
    move.w  d0,(a0)
.done:
    rts
```

Therefore each admitted service iteration adds **4** units of reserve repair, saturating at `$0200`, and attempts to add **`$0100 + 16 × CrewAmount`** fuel reserve, saturating at `$7FFF`. This is not a *time-independent* instant refuel: the enclosing original `$A640` event/service loop controls how often the leaf is called. Both saturation limits, and the Crew upgrade input, come directly from original code. Arithmetic wrap and signedness should be checked against original 68000 `ADD.W`/`CMP.W` behaviour before building host tests that approach `$7FFF`.

**Pass 58 discrepancy:** `HostAdvanceCommittedPitBox` handles motion but does **not** invoke this retail leaf. `HostReleaseCommittedPit` clears bits and releases Route C through a host adapter, without refuelling or repairing. This explains why a *visual* pit arrival/release is not presently proof of service completion.

## 5. Original damage-exhaustion event chain and graphics-bank ownership

The accepted original rebound path `$ABB0..$AC55` decrements `car+$2D2` according to retail impact state. On full exhaustion it clears the reserve, sets `car+$24C = $0080`, and follows **more** native instructions than the present damage-cap diagnostic exercises:

| Runtime source | Verified operation | Direct target / ownership |
| --- | --- | --- |
| `$AC2A..$AC33` | Damage reserve zero + reduced speed ceiling | `car+$2D2`, `car+$24C` |
| `$AC34` | BSR.W shared warning routine | **`$ACE4`** |
| `$AC38` | LEA first visual-event entry | **`$B534`** |
| `$AC3C` | BSR.W event/task admission | **`$C780`** |
| `$AC40` | BSR.W event setup helper | **`$AC7A`** |
| `$AC44` | LEA second visual-event entry | **`$B3EA`** |
| `$AC48` | BSR.W event/task admission | **`$C780`** |
| `$AC4C` | Store originating car in new task `+$232` | owner association |
| `$AC50` | Clear original state bit | bit 0 of `car+$2DF` |

Two event-entry identities can now be linked to original **resource descriptors** without relying on sprite appearance:

- `$B3EA` begins with `MOVE.L #$00004294,$021A(A5)` for an event task. The original descriptor at runtime **`$4294`** has 33 frames and a resource-directory pointer for **resource `$0A`**, the established high-damage **fire overlay**. This is a **code-proven damage-event → resource `$0A` link**.
- `$B534` starts an entry path that loads the descriptor at runtime **`$42B8`**, containing 26 frames of **resource `$0B`** (the established out-of-fuel overlay). The original damage-exhaustion branch does select this entry, but the precise **visible meaning and conditional interplay** of both event tasks still require following `$AC7A` and the original event scheduler; do not claim that both overlays always render simultaneously.

Additional original event selector entries use known descriptor identities: `$B520` selects `$42D0` = resource `$07` (11-frame damaged smoke); `$B52A` selects `$42AC` = resource `$0C` (25-frame out-of-fuel companion). `$42A0` is the 64-frame resource `$06` debris descriptor. Its **exact triggering task** has not yet been established in this bounded investigation. These references are useful for locating the original shake/debris/fire implementation without guessed `$38` frame assignments.

The `$38` normal racing-car selector remains `+$40..71` within each perspective band. The two other 40-frame groups per perspective are **not automatically proven bump/shake states** merely because impact event tasks exist. Their car-state selector is still an independent source task.

## 6. Game-start inputs: concrete discrepancy to test before speed tuning

Retail player initialisation at **`$A14E..$A16B`** seeds the named standard upgrade descriptor amounts: after the initial Turbos amount, it loads `D0=1` and writes **1** into `player+$8A` (Brakes), `+$A0` (Tyres), `+$B6` (Crew), `+$CC` (MPG) and `+$E2` (Engine). The same initialisation routine is **not called in the Pass 58 standalone `SeedFour`/`HostAdmitOneLiveRoute` startup**. `workspace` is declared under the HUNK BSS section; source review found no equivalent player `$B6/$CC/$E2` write in those live setup functions.

Consequences *if those BSS values are still zero when a visual race starts*:

- The original engine-cap routine `$A262` computes `(Engine+12)<<4`: **`$00C0` for 0** rather than **`$00D0` for retail initial 1**.
- The original MPG fuel drain uses `11−MPG`: **11 for 0**, compared with **10 for retail initial 1**. Under otherwise identical running state the standalone would deplete faster, not slower.
- The retail pit-fuel service formula uses Crew: **`$0100` for 0**, compared with **`$0110` for initial 1**.

This is a **source-level startup/input-parity gap**, not evidence that Pass 58's live car actually has a measured `$00C0` cap; the previous preflight and any other initialisation must be accounted for before making that assertion. The retail defaults and the effective runtime values should be logged together in a subsequent candidate. The described unusually high perceived speed is **not explained** by a missing +1 Engine level, which would instead lower the cap. Do not introduce a speed multiplier or claim to have settled pacing.

## 7. Next implementation contracts (source preparation, NOT a second backlog)

All still-unresolved work should continue to be maintained in the existing **[[Further Investigation]]** page, not a second open-work list. These are evidence contracts for later independently tested passes:

**Fuel warning / event admission** — On a host-safe A5/A7 boundary, integrate original `$ACE4..$AD0D` and its `$C780` task allocator; preserve the original `+$2FA` timer/bit-7 gate, owner `+$232`, and player `+$36` transition. Then trace `$B33E` to its actual object/BOB selection. Do not replace it with a host-drawn sign.

**Pit service** — Restore `$A640..$A6E3` in the correct coroutine sequence, including admission at `$C790`, original `$A6A8` repair/fuel leaf and native `$A6D6` release. Compare pit service events to real Crew levels. Host UI may still provide an optional test input, but must not write substitute fuel or damage changes.

**Damage events** — Close `$AC34..$AC55`, `$AC7A`, `$B534` and `$B3EA` with original `$C780` object lifecycle and graphics resources. Verify resource `$0A/$0B` selection and find the producer for `$06` debris. Do not claim an event merely because its resource bank is identified.

**Baseline/performance** — Explicitly reproduce player `$A14E..$A16B` initial amounts before comparing starting-car speed. Report retail cap, speed, MPG, fuel and car-update count over a fixed period. Compare task cadence and actual clock pacing before adjusting any coefficients.

**Frame-state selector** — Independently trace the `$38` non-normal-frame consumers; retain normal bank selection until real conditions are source-confirmed.

A next HUNK pass should be **narrow** and owner-testable; none of these strands requires combining all features into one pass.

## 8. Evidence and verification method

- Original `Disk.1`: `whdload/data/Disk.1`, main File Imploder block at disk `$2C00`, decrunch to 0x1206A bytes, game runtime offset = decompressed main offset + `$1000`.
- Existing Wiki: `Player, Driver and Car Data Structures` for upgrade IDs/current amounts; `Live Race Memory and Vehicle Contexts` for per-car fields and tasks; `Race, Car and Pit Runtime Structures` for pit geometry; `Race Presentation and Graphics Resources` for resource names and frame counts; `Disk Image, Loader and Runtime Resource Map` for descriptor/table mapping.
- Source baseline: `/tests/Stage_3b_Pass58.s` inside the supplied Pass 58 candidate ZIP, and its byte-comparison builder / original excerpt fixtures. This research does not modify those source files.
- Evidence extraction: retail bytes obtained by the repository's **existing** `explode` decoder applied to the main packed block. The observed bytes for `$A640..$A6E3`, `$ACE4..$AD0D`, `$AC10..$AC55` and the corrected `$6E36..$6E4B` are in the accompanying `evidence/` directory.
- **Confidence categories:** opcode/descriptor mapping = source confirmed; expected future host integration = implementation contract; actual gameplay animation, task timing or pit results = **unverified until tested on Amiga**.

**No production code changed, no new HUNK generated, no runtime acceptance inferred.**
