# Stage 3B - Fuel Damage and Native Pit Service

> **Consolidated complete Wiki reference (13 October 2026).** This page incorporates the complete research findings below. Its component sections were originally produced during the Pass 58 research preparation period. These are source-level preparation notes; they do not confer Amiga acceptance on untested routines. Treat the latest accepted original engine candidate as Pass 58 (`RC=0`).


> **Original-address correction:** the original 22-byte RNG body starts at retail `$6E36`, although the accepted Pass 58 symbol and one old fixture filename say `$6E38`; the low-fuel warning event entry is `$ACE4`, although earlier notes labelled `$ACE6`. Displacements and bytes govern the correction. Do not alter the P58 accepted HUNK solely to rename those labels.

**Pass 62 candidate update (14 October 2026):** the original `$AC10..$AC55` damage-exhaustion branch is now live through its warning/two task-admission producers; `$B4A0` debris and `$A5F4` pit coroutine bytes are retained with original pointer identities, but native `$C790` task scheduling remains unextracted. See [[Stage 3B Pass 62 - Original Damage Events and Live Gauges]].

## 14 October 2026 implementation status (latest)

Pass 60 **passed on the Amiga** with `$RC=0`, original pit refill and release exercised, and a native vertical impulse observed. Pass 61 is **unaccepted until Amiga-tested**, but its candidate source reconnects original `$A7D2` low-fuel threshold to original `$ACE4` request bit 7 / `player+$36` transition and original `$C780` projected event admission. Automatic service is now admitted for any committed vehicle, whereas Pass 60's original service bridge was yellow-P-only. Original event coroutine `$C790`, warning graphics, pit crew scheduling and final automatic-departure cleanup remain bounded host interfaces; do not claim full native pit lifecycle. See [[Stage 3B Pass 61 - Native Turbo and Automatic Pit Warning]].

## Navigation and source status

- The original executable address space refers to the decompressed `Disk.1` runtime image; code/data offsets are original retail locations, not fixed final standalone module addresses.
- Do not reproduce external service functions by guesswork; retain original code and verify native register/flag effects when integrated.
- Canonical pre-existing game-data pages remain the comprehensive background references; this consolidation is the direct documentation home for post-P58 extraction findings.
- A section labelled *research-only* is not a passed host runtime test.

## Consolidated findings


### Stage 3B - Fuel, Pit Service and Damage Event Source Research

**Research date:** 12 October 2026  
**Scope:** Preparation for passes following Pass 58; **no new engine candidate, no runtime-acceptance claim**.  
**Authority:** owner-tested Pass 57 observations; supplied/locally present Pass 58 candidate (`Stage_3b_Pass58.s`, `build_pass58.py` and original opcode fixtures); existing Wiki structures/graphics/upgrade findings; original runtime bytes decrunched from public `whdload/data/Disk.1` using the repository's `app/indyheat.js` Imploder implementation. No Dropbox or GitHub write was made.

### 1. Acceptance and reference boundaries

Pass 56 was owner-accepted with `RC=0`. Pass 57 reported successful diagnostics, authentic fuel-like slowdown after a prolonged run, but **no numeric return code** was included. Pass 58 was subsequently **accepted by the owner on 13 October 2026 with `RC=0`**. Its FUEL/EMPTY diagnostic paths were observed, but **RNG was not exercised** in the accepted run. The earlier candidate-only statement is superseded.

Prior proven results are not reopened: four `$31A` car contexts, player stride `$124`, original resource directory, MPG descriptor `player+$CC`, Crew descriptor `player+$B6`, Engine descriptor `player+$E2`, normal `$38` car frames, contact/Recovery and existing original collisions.

**Important boundary:** Pass 58's live harness still uses host-allocated/host-timed tasks, an Intuition/graphics display, a host pit-box release and deferred event/service callbacks. Extracting genuine routine instructions is necessary, but restoring their original *caller, allocation and timing* is also necessary for retail parity.

### 2. Address correction: exact original entry points

Reviewing the original bytes and **PC-relative BSR.W displacement targets** identifies two earlier two-byte documentation errors. The preserved *instruction bodies* are genuine; the source labels/fixture filenames refer to addresses two bytes inside their actual retail entry instructions.

| Meaning | Correct original entry / extent | Earlier Pass 58 label (incorrect) | Proving retail call |
| --- | --- | --- | --- |
| Fuel RNG | **`$6E36..$6E4B`**, 22 bytes | `Original_6E38` / `$6E38..$6E4D` | `$A810: BSR.W`, extension at `$A812=$C624`; signed destination **`$6E36`** |
| Low-fuel/shared service warning event | **`$ACE4..$AD0D`**, 42 bytes | `$ACE6` | `$A806: BSR.W`, extension at `$A808=$04DC`; destination **`$ACE4`** |

For these retail `BSR.W` instructions, the displacement is relative to the **extension-word address**. At `$6E36`, the first opcode is `$202E` (`MOVE.L $18EE(A6),D0`); `$6E38` is its displacement word, **not** another entry. At `$ACE4`, the opcode is `$4A6D` (`TST.W $02FA(A5)`); `$ACE6` is its displacement word. Existing Pass 58 adapter routines still *assemble to the correct logical instruction bodies*, so these findings **do not by themselves diagnose a Pass 58 gameplay regression**. Rename labels, comments and fixture filenames when those routines next change, preserving the original 22-byte fixture's content, and amend any parity assertions that reference the incorrect retail addresses.

The existing Pass 58 byte-comparison is valuable evidence of a matching instruction sequence, but **byte equality alone did not catch an incorrect original runtime-address label**. Future source-parity checks should verify original entry offsets and PC-relative branch targets as well as byte slices.

### 3. Source-confirmed MPG fuel path

The existing Pass 58 Wiki correctly classifies `car+$2E4.w` as **fuel reserve**, separate from `car+$2D2.w` collision-damage reserve:

- `$A204`: original `MOVE.W #$7FFF,$02E4(A5)` seeds the fuel reserve (note the seed opcode begins `$A204`, not `$A206`, which is its immediate operand).
- `$A7D2..$A829`: the actual live routine uses the MPG descriptor `player+$CC.w`, speed from `car+$244/+246`, and `11 − MPG` to reduce the fuel reserve.
- `$A7EE..$A7FC`: zero/clamp and the conditional `car+$24C = $0080` reduced speed ceiling. `car+$310` gates that specific write.
- `$A7FE..$A809`: compares reserve with `$2EE0` and calls the shared warning/event path at **`$ACE4`** when at/below threshold.
- `$A810`: calls the original RNG at **`$6E36`** when empty; the original continuation at `$A814..$A828` adjusts and bounds the speed ceiling.
- The graphics banks `$0B/$0C` remain the established out-of-fuel overlay and companion smoke/effect bank (see `Race Presentation and Graphics Resources`); merely calling the fuel calculation does not render those banks.

The use of the exact RNG **with correct `BHI`** is already part of the Pass 58 candidate. The warning producer is **not**: Pass 58's `Host_P58_A806_EventDeferred` is an explicit `RTS` boundary. Consequently low fuel presently affects speed, but does not have the retail event/task presentation lifecycle.

#### 3.1 Original low-fuel/shared warning event `$ACE4..$AD0D`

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

### 4. Original pit service and refuelling — actual update mathematics

The original pit-service control entry begins at **`$A640`**; the bounded replenishment leaf is **`$A6A8..$A6D5`**. These are not yet invoked by the Pass 58 live pit adapter.

#### 4.1 Service state and caller ordering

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

#### 4.2 Refill/repair arithmetic (original bytes; no invented coefficients)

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

### 5. Original damage-exhaustion event chain and graphics-bank ownership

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

### 6. Game-start inputs: concrete discrepancy to test before speed tuning

Retail player initialisation at **`$A14E..$A16B`** seeds the named standard upgrade descriptor amounts: after the initial Turbos amount, it loads `D0=1` and writes **1** into `player+$8A` (Brakes), `+$A0` (Tyres), `+$B6` (Crew), `+$CC` (MPG) and `+$E2` (Engine). The same initialisation routine is **not called in the Pass 58 standalone `SeedFour`/`HostAdmitOneLiveRoute` startup**. `workspace` is declared under the HUNK BSS section; source review found no equivalent player `$B6/$CC/$E2` write in those live setup functions.

Consequences *if those BSS values are still zero when a visual race starts*:

- The original engine-cap routine `$A262` computes `(Engine+12)<<4`: **`$00C0` for 0** rather than **`$00D0` for retail initial 1**.
- The original MPG fuel drain uses `11−MPG`: **11 for 0**, compared with **10 for retail initial 1**. Under otherwise identical running state the standalone would deplete faster, not slower.
- The retail pit-fuel service formula uses Crew: **`$0100` for 0**, compared with **`$0110` for initial 1**.

This is a **source-level startup/input-parity gap**, not evidence that Pass 58's live car actually has a measured `$00C0` cap; the previous preflight and any other initialisation must be accounted for before making that assertion. The retail defaults and the effective runtime values should be logged together in a subsequent candidate. The described unusually high perceived speed is **not explained** by a missing +1 Engine level, which would instead lower the cap. Do not introduce a speed multiplier or claim to have settled pacing.

### 7. Next implementation contracts (source preparation, NOT a second backlog)

All still-unresolved work should continue to be maintained in the existing **[[Further Investigation]]** page, not a second open-work list. These are evidence contracts for later independently tested passes:

**Fuel warning / event admission** — On a host-safe A5/A7 boundary, integrate original `$ACE4..$AD0D` and its `$C780` task allocator; preserve the original `+$2FA` timer/bit-7 gate, owner `+$232`, and player `+$36` transition. Then trace `$B33E` to its actual object/BOB selection. Do not replace it with a host-drawn sign.

**Pit service** — Restore `$A640..$A6E3` in the correct coroutine sequence, including admission at `$C790`, original `$A6A8` repair/fuel leaf and native `$A6D6` release. Compare pit service events to real Crew levels. Host UI may still provide an optional test input, but must not write substitute fuel or damage changes.

**Damage events** — Close `$AC34..$AC55`, `$AC7A`, `$B534` and `$B3EA` with original `$C780` object lifecycle and graphics resources. Verify resource `$0A/$0B` selection and find the producer for `$06` debris. Do not claim an event merely because its resource bank is identified.

**Baseline/performance** — Explicitly reproduce player `$A14E..$A16B` initial amounts before comparing starting-car speed. Report retail cap, speed, MPG, fuel and car-update count over a fixed period. Compare task cadence and actual clock pacing before adjusting any coefficients.

**Frame-state selector** — Independently trace the `$38` non-normal-frame consumers; retain normal bank selection until real conditions are source-confirmed.

A next HUNK pass should be **narrow** and owner-testable; none of these strands requires combining all features into one pass.

### 8. Evidence and verification method

- Original `Disk.1`: `whdload/data/Disk.1`, main File Imploder block at disk `$2C00`, decrunch to 0x1206A bytes, game runtime offset = decompressed main offset + `$1000`.
- Existing Wiki: `Player, Driver and Car Data Structures` for upgrade IDs/current amounts; `Live Race Memory and Vehicle Contexts` for per-car fields and tasks; `Race, Car and Pit Runtime Structures` for pit geometry; `Race Presentation and Graphics Resources` for resource names and frame counts; `Disk Image, Loader and Runtime Resource Map` for descriptor/table mapping.
- Source baseline: `/tests/Stage_3b_Pass58.s` inside the supplied Pass 58 candidate ZIP, and its byte-comparison builder / original excerpt fixtures. This research does not modify those source files.
- Evidence extraction: retail bytes obtained by the repository's **existing** `explode` decoder applied to the main packed block. The observed bytes for `$A640..$A6E3`, `$ACE4..$AD0D`, `$AC10..$AC55` and the corrected `$6E36..$6E4B` are in the original `Disk.1` image; their bytes/checksums are embedded at the end of this page.
- **Confidence categories:** opcode/descriptor mapping = source confirmed; expected future host integration = implementation contract; actual gameplay animation, task timing or pit results = **unverified until tested on Amiga**.

**No production code changed, no new HUNK generated, no runtime acceptance inferred.**


### Stage 3B - Fuel Operand and Pit Gate Source Audit

**13 October 2026 | Source research only | No executable produced.** The owner-tested runtime baseline is **Pass 57** (all reported checks passed; numeric `$RC` not supplied). **Pass 58 is a candidate**, awaiting the owner’s Amiga test. Source work here does not establish gameplay acceptance, and nothing in GitHub or Dropbox was modified.

### Scope and existing authority

The current Dropbox Wiki already settles `race+$2C/$2E/$30` pit geometry, `race+$60` approach Y, service record format, `car+$2DE` pit flags, fuel `car+$2E4`, damage `car+$2D2`, `$06/$07/$09/$0A` effect resource identities, the `$C780/$C790` event-task interface and pit-service/release dependencies. Those findings are **reused, not re-extracted**. The previous research page is [[Stage 3B - Native Pit Pickup, Service Exit and Graphics Effect Source Map]]. The current original source reference is the complete Pass 58 ZIP; this package contains narrowly selected **raw retail fixtures** for reproducibility, not a new running engine.

This pass resolves **two specific source interpretations** that materially affect future testing and integration: the fuel-consumption operand, and the X-edge comparison for the original automatic pit approach. It also turns the accepted/unaccepted source boundary into a reproducible test contract, so a successful output message is not mistaken for native service or full retail timing.

### 1. Fuel use depends on the signed commanded speed delta (`car+$244`), not simply live forward speed (`+$246`)

The exact unmodified original instructions at `$A7D2..$A7ED` (see the embedded original-source excerpt **Original_A7D2_A82A.bin** below) are:

```asm
$A7D2  MOVEA.L $02E6(A5),A4   ; owning player record
$A7D6  MOVEQ   #$0B,D1
$A7D8  SUB.W   $00CC(A4),D1    ; player MPG upgrade amount
$A7DC  MOVE.L  $0244(A5),D0    ; [high word=car+$244][low word=car+$246]
$A7E0  BMI.S   $A80A           ; no positive-throttle fuel decrement on negative delta
$A7E2  SWAP    D0              ; low word of D0 becomes ORIGINAL +$244 word
$A7E4  MULU.W  D1,D0           ; unsigned 16-bit × unsigned 16-bit, 32-bit result
$A7E6  LSR.W   #1,D0           ; only low 16 bits are shifted
$A7E8  SUB.W   D0,$02E4(A5)   ; decrease original fuel reserve
$A7EC  BGT.S   ...
```

**Consequence:** the input to the multiplication is the signed **acceleration/braking command** at `car+$244.w`, not `car+$246.w` current speed. When `+$244.w` is negative, the `BMI` branch bypasses this decrement. When that word is nonnegative and its product is small enough to avoid low-word truncation, the per-call reduction is `floor(+$244 × (11 − player MPG amount) / 2)`. **This is a mnemonic-level statement about this routine only**: do not promote it to a claim that overall race fuel use is perfectly modelled, that fuel is a speed odometer, or that all input paths always use +5 or +10.

**68000 exactness:** `MULU.W` writes a long result; `LSR.W` subsequently shifts only its *low word*. For extreme/uninitialised upgrade or command values, ordinary integer multiplication followed by division is **not an equivalent implementation**. The reference test vectors deliberately use values within the small positive range (no multiplication overflow), and treat `+$244` as a signed 16-bit word for the `BMI` decision. Retain the original instructions rather than recoding a “fuel percentage”.

| Input case | MPG amount | `+$244.w` | `+$246.w` | Native fuel reduction at this call (normal-range inputs) | Why useful |
|---|---:|---:|---:|---:|---|
| Positive command | 0 | +10 | any | 55 | The MPG value **must be read from player memory**; do not assume 1 is installed. |
| Positive command | 1 | +10 | any | 50 | Retail first-tier MPG **if** authentic player setup was applied. |
| Smaller command | 0 | +5 | any | 27 | `LSR.W` truncation matters. |
| Smaller command | 1 | +5 | any | 25 | Shows effect of one MPG unit. |
| Coasting | 0 or 1 | 0 | any | 0 | Speed alone does not drain through this positive-delta branch. |
| Braking | 0 or 1 | -13 | any | 0 | The `BMI` bypass is exercised. |

Original startup `car+$2E4=$7FFF` is in `$A204..$A209`. Low-reserve event threshold at `$A7FE` is **`$2EE0` (=12,000)**. At reserve zero, the no-timer path applies ceiling `$0080` and invokes the original RNG-adjusted empty-fuel response. The `$A806` low-fuel event branch targets the original shared warning helper **`$ACE4`**; in Pass 58 that event callback is a no-op. It is therefore possible to see fuel slowdown *without* seeing the original automatic pit-request/attendant behaviour or being able to refuel. Restore the original warning/service chain before treating such a demo as a complete race.

#### Why this affects performance comparisons

The accepted P56 damage cap path and P57 fuel slowdown are different mechanics. Because throttle command and MPG upgrades affect the fuel reserve, comparing “slow” and “medium” surfaces after arbitrary driving time also mixes **dissimilar fuel/damage states**. Save `car+$244/+$246/+$24A/+$24C/+$2D2/+$2E4/+$310`, `player+$CC/+$E2`, the actual number of native engine calls and task cadence at snapshots. Do not tune speed multipliers or friction to correct an unmeasured input/state difference.

The current Pass 58 host seeds `$A1FC` live damage/fuel state and runs `$A262` engine-cap arithmetic but **does not execute the full retail player-upgrade setup sequence**. Retail shop/startup documentation records value 1 for standard upgrade amounts; the live host should separately log the *actual* bytes it supplies (especially `player+$CC/$E2`) instead of assuming those retail menu inputs are present. `car+$24C` should be derived from `($E2+$000C)×16` by the original instructions; if the associated amount is 0 then this yields `$00C0`, while amount 1 yields `$00D0` — neither result alone establishes the observed “late-game speed” sensation. Native call rate, lap/AI inputs and other missing interactions remain possible contributors.

### 2. Original CPU pit approach accepts the horizontal half-width edge (`<=`), not strict `<`

The existing [[Race, Car and Pit Runtime Structures]] entry describes an X limit of `abs(screenX-centreX) < half-width` and says equality falls outside. The preserved retail instructions `$A3C0..$A3D0` are:

```asm
         MOVE.W $0216(A5),D0
         SUB.W  $002C(A0),D0
         BPL.S  .positive
         NEG.W  D0
.positive:
$A3C8   CMP.W  $0030(A0),D0
$A3CC   BGT.S  .ordinaryRoute   ; actual opcode $6E0C, not BGE
$A3CE   MOVEA.L $02EA(A5),A1   ; accepted on equal half-width
```

`BGT` rejects **only** `distance > half-width` (signed compare). For normal nonnegative half-width data, it accepts `distance == half-width`, so the correct original **CPU approach selection** test is `abs(dx) <= half-width`. The Y band remains `top <= screenY < top+30`, controlled by its own original bit-1 update; the later commitment speed and pit-box-X gates are separate. This is an **identified contradiction with the Wiki's strict-X wording**, not a change to the original code. Correct that one statement in the canonical document; retain the existing pit data and numeric examples.

The distinction matters at track boundaries, especially if a host reproduces the rectangle using `<` and then assumes the source routine has rejected the same point. It also means a “pickup acquired” counter should distinguish: bit 7 request present, Y-band bit 1 present, horizontal `dx <= halfwidth`, *then* actual Route-C/service-X approach choice. Mere low speed or a drawable pit rectangle does not prove commitment.

#### Exact, deterministic pit-approach edge vectors

With **Illinois** `race+$2C=160` and half-width `race+$30=78` (already settled in Wiki), and with both request bit 7 and Y-band bit 1 **true**:

| Projected X | Signed delta | Absolute delta | Source `$A3CC BGT` | Consequence |
|---:|---:|---:|---|---|
| 81 | -79 | 79 | branch | ordinary-route fallback |
| 82 | -78 | 78 | **not taken** | service approach eligible |
| 160 | 0 | 0 | not taken | service approach eligible |
| 238 | +78 | 78 | **not taken** | service approach eligible |
| 239 | +79 | 79 | branch | ordinary-route fallback |

These vectors isolate the **X condition only**, not automatic pit pickup or service. If request/Y-band flags are absent, the branch never reaches this comparison. Nor does a route-target selection establish the downstream `<$0100` speed and `<3` world-X service commitment.

### 3. User-tested, candidate-only and source-only distinctions

| Layer | Status as of this page | Safe assertion | Still unsafe |
|---|---|---|---|
| P57 | User reported a complete PASS diagnostic set and progressive slowdown; numerical RC not in posted log | Fuel reserve/condition visibly changes and cars slow | Correct original warning/exit; retail fuel parity |
| P58 | Complete code/ZIP built; not yet user-run | Source includes original `$6E38..$6E4D` RNG and retained consumption law | Runtime PASS/RC/visual fuel variation |
| Future pit | Retail source/wikis document `$A36E→$A53E→$A640→$A6D6`, service effects and exit timer | Concrete integration seam mapped | Actual departure after servicing in standalone |
| Future effects | Retail source identifies event-emitter/descriptor pairs and `$244` event allocation | Code-proven producer identities | Actual animations, event scheduling, visual correctness |

The acknowledged limit of the current P58 test is **the host boundary**: the committed-car path in `TaskRound` is diverted to `HostAdvanceCommittedPitBox` before normal car stepping, and `HostReleaseCommittedPit` requires an extra `P` press, clears bit 2/7 and sets `$2FA=$0190`. Retail `$A6D6` sets `$00C8`, and native `$A640` repair/crew/return path is not integrated. Treat these as well-defined missing dependencies, not as a cue to invent a pit teleport or use a custom acceleration coefficient.

### 4. Original event task family remains an execution-dependency problem

The earlier verified event mapping is preserved: `$ACA8→$B4A0→$06` collision debris; `$AFA4→$B4F0→$09` rough-surface spray; `$A99E→$B520→$07` turbo smoke; `$AC44→$B3EA→$0A` fire; `$A640→$B1A8→$05` pit crew; shared warning `$ACE4→$B33E→$08` attendant. Resource `$0B/$0C` and alternative `$38` frames still need exact event/selector closure. For each emitter, first establish task creation, owner pointer, scheduling and retirement before enabling rendering. The authentic task is **`$244` bytes**, not a synchronous call into the car's `$31A`-byte working context.

Pass 58's low-fuel warning stub is particularly consequential: merely integrating `$ACE4` without its `$C780` allocation/event/owner path would cause the wrong gameplay transitions and would falsely imply that a PIT NOW visual event was integrated. Its flags, player status and event lifetime must be traced together.

### 5. Next evidence-first implementation steps

The priority is to **observe** complete native state changes without modifying physics. A targeted P59 diagnostic should record only the relevant original fields before and after `$A7D2` on each of four cars, preserve signed command and current speed as separate values, and capture the A3A2 X-edge input including bit-7/bit-1 gates. The next step can safely integrate `$ACE4` *only after* a valid bounded `$C780` event admission/retirement bridge exists. Then continue toward a real service call from `$A36E→$A53E` at arrival, native `$A640` refuelling/repair and `$A6D6` exit with `$00C8` timer, followed by retained Route-A/B reacquisition.

Full acceptance requires demonstrating **(a)** fuel warning/request, **(b)** approach, **(c)** final low-speed pickup, **(d)** incremental service refill/repair, **(e)** flag/timer release, **(f)** route target reacquisition and **(g)** physical departure. Each needs an independent positive condition and a non-fatal “not observed” status when a test scenario does not exercise it. A single `PIT PASS` message would hide the current missing steps.

No external stopwatch or guessed physics parameters should determine progress: source-derived input state, explicit coroutine cadence and observed car record mutations are the required proofs.

### Provenance and reproducibility

- Original code fixtures are copied unchanged from the current P58 package (main `$A3A2`, `$A7D2`, `$A82A`, `$A1FC`, `$6E38`) and the immediately preceding source research (`$A9D2`, `$C780`). They are raw retail instruction bytes, not generated software behaviour.
- the embedded original-source excerpt **SOURCE_MANIFEST.csv** below lists start-inclusive/end-exclusive runtime addresses, sizes and SHA256s; the temporary offline verifier **verify_source_invariants.py** (non-canonical and not required by this Wiki) asserts decisive opcodes and can optionally compare them to an on-disk P58 candidate archive.
- the embedded **FUEL_PIT_TEST_VECTORS.csv** table below contains pure reference input/output values for small normal-range operands. These are **not** user Amiga results or substitutes for original 68000 instructions.
- The existing Wiki stays authoritative. The original approach-X inequality is inclusive; the corrected opcode-level rule is recorded here, pending a complete replacement of the canonical race/pit subject page.

**Research gate:** no new Amiga code, no edit to Pass 58, no Dropbox/GitHub writes, no Amiga acceptance asserted.


### Stage 3B - Human and CPU Pit Pickup, Exit and Waypoint Cleanup - Research 4

**13 October 2026.** Research and Wiki preparation only. **No new Amiga executable.** Latest authoritatively owner-tested engine: **Pass 57**; Pass 58's fuel RNG candidate still requires owner hardware testing. Retail runtime addresses refer to the decrunched main executable (`image offset + $1000`). Source facts, decoded retail Illinois data and unresolved runtime questions are explicitly separated below.

### 1. Research boundary / avoid prior work

Read the current Dropbox Wiki `Race, Car and Pit Runtime Structures`, `Waypoint, AI and Car Behaviour`, `Live Race Memory and Vehicle Contexts`, and `Further Investigation`, plus the previous Stage 3B native-pit and nearest-waypoint research. **Already known:** `$82` race record, `$16` pit records, picked-up Y band, pit approach half-width inclusive, service-X tolerance, three route descriptors, signed 6-byte waypoint links, ordinary-only nearest search, `$A4FE` staggered target refresh, and real `$A53E/$A640/$A6D6` service loop. None of these basics are re-extracted here.

This round answers **which admission checks actually differ for CPU vs externally controlled cars**, whether the low-speed automatic commitment depends on an explicit pit request, what happens if the car is still on Route C immediately after service, and what this implies for safe editor cleanup. A new exact source slice `$A336–$A3A1` is included; already-established code slices are retained only to make the evidence testable, not to rework prior extraction.

### 2. Important correction: pit *approach request* is NOT a mandatory condition for *automatic commitment*

There are three **independent** steps that must not be conflated:

1. **Vertical pickup-band flag:** `$A33E–$A361` clears `car+$2DE` bit 1, tests projected/screen Y `car+$218` against `race+$2E` inclusive and `top+30` exclusive, then sets bit 1. `$A336` first gates on `A6+$45B0` race state; the exact surrounding global scheduling context should be retained.
2. **CPU-directed pit approach / Route C request:** `$A3A2–$A3D9` takes the special pit-target steering branch *only* with **bit 7 request** AND bit 1 band AND `abs(screenX−race centreX) <= race half-width`. If either request/band condition fails it follows normal route acquisition. With request active but outside the approach rectangle it can choose Route C based on the separate player `+$26 == $000D` branch. `$A3A2` is the **internally generated** driving branch, not the human sampled-input branch.
3. **Automatic committed-pit pickup:** `$A9D2–$AA19` tests neither `car+$2DE` **bit 7** nor the race's centre-X/half-width! It uses its own countdown, committed bit 2, control-mode bit 0, pickup-band bit 1 and distance to **this car's own world-space service X**. Its only positive service-state mutation is `BSET #2,car+$2DE` at `$AA14`.

This **corrects** the earlier simplified statement that the request/routing flag is *mandatory* for commitment. In retail, a car can qualify for committed pickup even without a pit-warning request **if it satisfies the actual `$A9D2` checks**. It does not mean merely driving slowly anywhere on a circuit causes pickup; the position, timer and state checks still apply. This also provides a concrete explanation for unintentional pit pickups when authored pit geometry intersects the racing road.

#### Exact `$A9D2` commitment test, in retail instruction order

```asm
TST.B   $45BD(A6)               ; global gate: if nonzero, return
SUBQ.W  #1,$02FA(A5)            ; per-car entry cooldown
BPL.S   done                    ; countdown not yet exhausted
CLR.W   $02FA(A5)
BTST    #2,$02DE(A5)            ; already committed?
BNE.S   done
BTST    #0,$02DE(A5)            ; CPU generated-control mode?
BNE.S   position_checks         ; bypass forward-speed check in CPU mode
CMPI.W  #$0100,$0246(A5)       ; external-input mode: allow <= $0100
BGT.S   done
position_checks:
BTST    #1,$02DE(A5)            ; projected Y in pit band?
BEQ.S   done
MOVEA.L $02EA(A5),A0            ; this car's pit record
MOVE.W  (A0),D0                 ; integer/high-word service X
SUB.W   $0250(A5),D0           ; integer/high-word world X
; absolute value, SUBQ #3, BPL reject
BSET    #2,$02DE(A5)            ; committed
```

This is a readable **selection of original instructions**, not a new rewritten algorithm. The complete unchanged raw `$A9D2–$AA1B` is in `evidence`. Comparison is **signed `BGT`**: `$0100` is admitted in sampled-input mode; `$0101` is not. A previous page said `<$0100`; revise to **`<=$0100`**. Horizontal approach half-width equality is separately accepted by `$A3C8` (`BGT` excludes only `>`), unlike the `<3` service-box X tolerance at `$AA10`.

#### CPU/human contrast

| Decision | Original generated CPU (`car+$2DE` bit 0 set) | External-input / human (bit 0 clear) |
|---|---|---|
| Control source | `$A3A2` internal steering/target | `$A382–$A39A`: sample `player+$20` control word; invoke `$A4FE` on stored `$2EE` candidate |
| Bit 7/request affects steering? | Yes: pit approach or Route-C descriptor can be selected | Not through `$A3A2` (which this path bypasses); other game controls/events remain distinct and not completely classified |
| `$A9D2` speed test for commit | **Bypassed** at `$A9EC` when bit 0 is set | **`speed <= $0100`** required |
| Necessary common conditions | Timer `+$2FA` exhausted, not committed, Y-band bit 1, `abs(worldX−own pit serviceX)<3`, global gate clear | Same |
| Native service once committed | `$A336` bit-2 branch to `$A53E → $A640 → $A6D6` | Same |

**Caution:** An internally generated car may commit at speed *above* `$0100` if it reaches its own service X within the Y band. Actual timing/trajectory remains determined by the original scheduler and physics. Do not reinterpret this as teleporting at arbitrary high speed.

### 3. Why pit exit is not equivalent to an immediate A/B switch

The original committed branch `$A36A–$A381` invokes `$A53E` car movement and arrival; if the return condition permits, runs `$A640` genuine service and then `$A6D6` release. `$A6D6–$A6E3` **clears bit 2** and seeds `car+$2FA=$00C8` (200). **It does not itself change** `car+$2F2` active route, the preferred `$2EE/$2F6`, or the linked target `$300`. The 200-unit countdown also keeps the car from immediately recommitting. The exact original scheduling cadence of the service coroutines remains relevant.

The path `$A3A2` can select Route C, but the Wiki already establishes that C includes main-route and branch/rejoin points, not only pitlane. It is therefore **not yet source-proven that successful departure always requires changing C back to A/B immediately**. Earlier Pass 58 host logic explicitly forces an A/B reacquisition on a second `P` press, while skipping native `$A640` and seeding a different `$0190` delay: this is a *test adapter*, not the retail exit contract. A future pass must report **both** route identity and actual world-position departure, and accept a coherent original Route-C exit if the native source produces it.

**Potential persistent request:** the bounded retail `$A53E` cleanup mask `ANDI.B #$C7,car+$2DE` leaves bit 7 intact; `$A6D6` clears bit 2, not bit 7. The warnings set bit 7 at `$ACEA`. A direct `BCLR #7,car+$2DE` is not present in the source spans inspected. It is **not yet settled whether another status path clears/reinterprets the warning bit later**, so avoid assuming a forced return to A/B after service or implementing an invented clear. This is one targeted outstanding source-consumer question, not evidence that retail becomes stuck.

### 4. Retail Illinois pit-box positions and actual nearest/linked results

This pass follows the original complemented six-byte records, uses each route's *ordinary* count (A 46, B 46, C 45), applies `$B0C0` Manhattan radius 48 and squared-distance selection, and then follows **the signed link of the selected ordinary record**. Source fixtures: unchanged Illinois `$82` race record, 138 physical route records, four `$16` pit records.

Service target Y is 16.16 approximately `−4.5` for all four slots; the signed integer/high-word used by nearest acquisition is **`−5`**. The service X coordinates are `−95`, `−85`, `−65`, `−55` in slot order. Results are fully enumerated in the embedded **ILLINOIS_PIT_ROUTE_REACQUISITION.csv** table below.

| Pit slot | World service X,Y (integer/high word) | Route A nearest→link | Route B nearest→link | Route C nearest→link |
|---:|---|---|---|---|
| 0 | −95,−5 | 34→43 | 80→89 | 130→131 |
| 1 | −85,−5 | 43→44 | 89→90 | 132→133 |
| 2 | −65,−5 | 42→37 | 83→84 | 135→136 |
| 3 | −55,−5 | 38→39 | 84→85 | **136→136 (self-link)** |

**New, actionable Route-C edge case:** Illinois C's **last ordinary record**, physical index 136, at `(-56,-11)` progress 1, has a signed relative link of **zero** (its linked target is itself). The separate explicit boundary at index 137 is **not** part of `$B0C0` nearest candidate search. If car 3 reacquires while Route C is active at its pit-box service position, the original search selects ordinary 136 and its next steering target is also 136. This can *plausibly* affect exit navigation; it does **not** by itself prove the actual game fails to exit the pit, because the full service/route/status coroutine sequence can change state or target before or after the snapshot.

**Do not auto-repair this self-link.** It is present in retail and may deliberately terminate a pit branch. Unlike an invalid dangling pointer, it is an address-valid node with a self-reference. Its safety meaning must be evaluated in the actual runtime state and authoring context. The fixture scan also finds **no ordinary Illinois link longer than 20 world units** (rounded geometric length; see CSV), but this does not prove every position on the screen is within the `$B0C0` 48-Manhattan radius. The route coordinates, projection and world-space pit service are different decision inputs.

### 5. What the editor's waypoint cleanup does — and must not promise

The user is right that waypoint cleaning can be beneficial, but it should be called a **source-aware authoring aid**, not an automatic guarantee of correct AI. The original nearest search selects from **physically stored ordinary records**, while the link graph determines **which point to drive towards**. Therefore:

- **Potential benefit:** remove unintentional physically duplicated/overcrowded records that steal nearest search by tie or proximity; keep points sufficiently distributed along actual lane geometry; make branch/rejoin topology explicit; validate pit-exit target reacquisition; identify accidental gaps where no ordinary point is within Manhattan radius 48.
- **Preserve:** signed links (including deliberate non-`+6` branch/rejoin, backwards links and valid boundary targets), physical order where it affects tie priority, low 7-bit progress across route switches, AI Turbo high bit, ordinary count vs explicit boundary, independent authored route A/B/C records, and any intentional self links or pitlane endpoints.
- **Unsafe automatic 'cleanup':** turn all links into `+6`, reorder records while keeping only visual geometry, renumber progression per route without respecting cross-route sequence alignment, treat an intentional self-link as universally invalid, erase Turbo markers, or turn the explicit boundary into another ordinary nearest candidate.
- **Useful independent editor validation:** report candidate density, nearest-search no-hit zones at intended grid/pit exit/branch points, physically ambiguous ties, cross-route look-ahead destination stability, self-links and abnormal link spans **as warnings** with human overrides; never silently invent host waypoints or change engine search law.

The new fixture CSV enables deterministic review of the four Illinois pit slots on A/B/C; this is a *data model* exercised against documented instruction semantics, **not live 68000 behaviour** or approval of a particular editor cleanup option.

### 6. Source-first next test design — no invented game rules

Future Pass 59+ preparation, not implemented here:

1. **Preserve and compare control modes:** for each car log `car+$2DE` bit 0, 1, 2, 7; `car+$2E0` source, speed `$246`, `+$2FA` timer, screen `$216/$218`, world `$250/$258`, pit `$2EA`, and `A6+$45BD`. Classify human vs generated CPU *before* checking speed.
2. **Bounded automatic commitment:** test both control profiles under identical timer/band/service-X geometry at speed `$00FF`, `$0100`, `$0101`, with request bit7 cleared and set. The pure source-condition matrix the embedded **PIT_COMMIT_TEST_VECTORS.csv** table below gives 24 cases and verifies that **bit 7 does not alter the `$A9D2` result**. An actual 68000 test must still run the unchanged routine and verify bit-2 mutation, not trust this matrix alone.
3. **Native committed branch:** run `$A36E→$A53E` until its native arrival result enables service, then `$A640` incremental repair/refuel and `$A6D6` release. Instrument `player+$36`, `$2D2/$2E4` reserves, `+$2FA`, and service-state flags; do not require a second host `P`.
4. **Separate departure/route interpretation:** record preferred `$2EE/$2F6`, active `$2F2`, nearest `$2FC`, linked `$300`, original phase `A6+$18EC`, link at `$300+4` (only if target is valid), world X/Y displacement after release, and car speed. Demonstrate motion over multiple updates. If Route C remains active, verify that a coherent linked target is available rather than treating non-A/B status as failure by definition.
5. **WHD/editor route-package quality test:** compare before/after `Clean route` exports **by decoded physical ordinary point order, all signed link targets, Turbo markers, sequence values and pit-exit nearest→target maps**, not only by rendered route appearance. A cleaning action that changes a result must report it, especially for intentional C terminal links.

**Classification:** source-proven conditions and retail data observations are established; whether bit 7 clears elsewhere, how/when the real engine changes route at exit, and whether Illinois C 136 can immobilise a car are **unresolved** and should be kept only in the canonical `Further Investigation` unresolved-work page until verified. No new artificial steering, pickup, release or route-switching code should be written as a result of this research alone.

## Canonical integration cautions

The new source evidence supersedes these particular earlier descriptions **without deleting the historic evidence from the older subject page**: `car+$2E4` is MPG-linked fuel, not collision reserve; `$A7D2` uses the commanded `car+$244` word for positive fuel consumption; starting descriptor increment `1` is not proof starting upgrade level `1`; the pit-approach half-width X edge is inclusive; and `$A9D2` automatic commitment is distinct from a selected Route C/pit request. The original human/CPU speed-gate difference and the original service/release dependency must be retained together. Treat the existing Pass58 second-`P` host release as a test shortcut only.

For full pre-P58 memory ownership/background, retain [[Live Race Memory and Vehicle Contexts]] and [[Race, Car and Pit Runtime Structures]] until complete baseline-preserving replacements exist.

## Embedded research fixtures — no temporary folder dependency


The following research-only CSVs were formerly placed under disposable `tests/`, `analysis/` or `host-audit/` directories. Their complete source-derived values are now embedded in this full Wiki page. They are **static predictions and source audits**, not claims of user Amiga acceptance.


<details><summary><strong>SOURCE MANIFEST.csv</strong> — 7 data records</summary>


| file | start_inclusive | end_exclusive | length | sha256 | provenance |
| --- | --- | --- | --- | --- | --- |
| Original_A3A2_A412.bin | $A3A2 | $A412 | 112 | 7d1094a4332df3cd454d5bd56d8c35cd3c77fccdaa8c3ed65939dee3d0388707 | Accepted-source P58 candidate fixture (Amiga P58 not yet accepted) |
| Original_A7D2_A82A.bin | $A7D2 | $A82A | 88 | e8dcc3e18d5109f63aeda050ea3efaebe8719315576958bda111be149b660bbd | Accepted-source P58 candidate fixture (Amiga P58 not yet accepted) |
| Original_A82A_A854.bin | $A82A | $A854 | 42 | 6872b150c88c7492dec9d3561084d7f9eef95c3ab990b160e990105c15472790 | Accepted-source P58 candidate fixture (Amiga P58 not yet accepted) |
| Original_A1FC_A220.bin | $A1FC | $A220 | 36 | aa1414670032c776cd8a0c04843fab5d021d08b560dfae0b27336f88c969d06a | Accepted-source P58 candidate fixture (Amiga P58 not yet accepted) |
| Original_6E38_6E4E.bin | $6E38 | $6E4E | 22 | 420335f693a7f6debc809e82384e27bf12bb5a7e7148d6a2dd8213146ce3fc01 | Accepted-source P58 candidate fixture (Amiga P58 not yet accepted) |
| Original_A9D2_AA1C.bin | $A9D2 | $AA1C | 74 | e2b800b192f0b76fa9507d86e7eed0100fe3428528509fe2cc671527dc13776a | 12 Oct 2026 earlier retail research source slice; reused |
| Original_C780_C7A2.bin | $C780 | $C7A2 | 34 | e5e91fb77ae4d517a646b5684a7455c3017cbea7dcaac2de5178889137d1e89e | 12 Oct 2026 earlier retail research source slice; reused |


</details>


<details><summary><strong>FUEL PIT TEST VECTORS.csv</strong> — 7 data records</summary>


| case | MPG_amount | command_car_plus_244_signed | speed_car_plus_246 | fuel_before | expected_delta_for_this_call | fuel_after | note |
| --- | --- | --- | --- | --- | --- | --- | --- |
| delta10_mpg0_speed100 | 0 | 10 | 100 | 32767 | 55 | 32712 | positive command; speed is NOT the multiplication operand |
| delta10_mpg0_speed700 | 0 | 10 | 700 | 32767 | 55 | 32712 | same delta, changed speed: exact same fuel decrement |
| delta10_mpg1_speed100 | 1 | 10 | 100 | 32767 | 50 | 32717 | retail amount 1 if supplied |
| delta5_mpg0_speed100 | 0 | 5 | 100 | 32767 | 27 | 32740 | low word shift rounds 55/2 ->27 |
| delta5_mpg1_speed100 | 1 | 5 | 100 | 32767 | 25 | 32742 | 5*10/2 = 25 |
| delta0_mpg0_speed700 | 0 | 0 | 700 | 32767 | 0 | 32767 | coasting zero positive command |
| brake13_mpg0_speed700 | 0 | -13 | 700 | 32767 | 0 | 32767 | negative delta: BMI bypass |


</details>


<details><summary><strong>PIT APPROACH EDGE VECTORS.csv</strong> — 7 data records</summary>


| test | centreX | halfwidth | projectedX | requested_bit7 | yband_bit1 | abs_dx | ordinary_route_bgt | approach_x_accepted |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| left_outside | 160 | 78 | 81 | 1 | 1 | 79 | 1 | 0 |
| left_equal | 160 | 78 | 82 | 1 | 1 | 78 | 0 | 1 |
| middle | 160 | 78 | 160 | 1 | 1 | 0 | 0 | 1 |
| right_equal | 160 | 78 | 238 | 1 | 1 | 78 | 0 | 1 |
| right_outside | 160 | 78 | 239 | 1 | 1 | 79 | 1 | 0 |
| no_request | 160 | 78 | 160 | 0 | 1 | 0 | not_reached | 0 |
| no_yband | 160 | 78 | 160 | 1 | 0 | 0 | not_reached | 0 |


</details>


<details><summary><strong>P58 SOURCE BOUNDARY.csv</strong> — 14 data records</summary>


| subsystem | retail_origin | retail_destination_or_field | P58_test_source_or_host_boundary | status | why_it_matters |
| --- | --- | --- | --- | --- | --- |
| Fuel consumption | $A7D2-$A7ED | car+$244 delta; player+$CC MPG; car+$2E4 fuel | Original_A7D2_VehicleCondition | Retail mnemonics active | Current speed car+$246 is NOT the operand after SWAP |
| Fuel warning | $A806 | $ACE4 and eventual $C780 event + request state | Host_P58_A806_EventDeferred: RTS | Deferred external callback | Depletion runs without original automatic request/attendant |
| Fuel empty RNG | $A810 | $6E38 RNG with A6+$18EE | Original_6E38_FuelRandom | Original routine candidate | P58 executable not yet Amiga-tested |
| Engine game start | $A262-$A277 | player+$E2 -> car+$24A/$24C | Original_A262_EngineSpeedCap after host live seed | Original computation; host-owned player input | Retail full player upgrade initialiser not reproduced |
| Pit approach half-width | $A3C8-$A3CF | CMP halfwidth; BGT ordinary -> <= accepted | Original_A3A2_CPUGeneratedControl | Original branch mnemonic active | Canonical Wiki previously stated strict < |
| Pit committed movement | $A36E->$A53E | native service-arrival state and CCR | HostAdvanceCommittedPitBox | Host shortcut | Not native service arrival CCR propagation |
| Pit final commitment | $A9D2-$AA19 | timer, bit2, speed, service-X | Original_A9D2_PitCommitment | Original routine active | May set committed bit without servicing |
| Pit service | $A640 | $A6A8 Crew-linked repair/refuel; $C790 crew | Not integrated in P58 | Missing | No native refuel or repair in live race |
| Pit release | $A6D6 | clear bit2; +$2FA=$00C8 | HostReleaseCommittedPit: second P; +$2FA=$0190 | Host substitution | Not original conditions or timing |
| Effect task admission | $C780/$C790 | allocate $244 task; event+$232 owner | Deferred | Missing | Original graphics require coroutine lifetime |
| Collision debris | $ACA8->$B4A0 | resource $06 task | Not rendered as native event | Missing | Collision physics can succeed without debris |
| Car frame special | original $38 special selector unknown | two alternate 40-frame groups / perspective | Only 96 normal frames in P58 fixture | Incomplete | No unproven shake labels or fake sprites |
| Host bounds safeguard | none | temporary manual player X/screen protection | HostKeepManualRedOnScreen | Host-created correction | Do not classify as retail rebound physics |
| Visual projection | $AB56-$AB67 | world X/height/Y; car+$216/+$218 | Original_AB56_RetailCarProjection | Original computation active | Original height used; event rendering separate |


</details>


<details><summary><strong>ILLINOIS PIT ROUTE REACQUISITION.csv</strong> — 12 data records</summary>


| pit_slot | route | service_world_x_hi | service_world_y_hi | eligible_ordinary_records | nearest_physical_record | nearest_world_x | nearest_world_y | nearest_sequence | nearest_link_delta | linked_target_record | linked_target_x | linked_target_y | self_link |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 0 | A | -95 | -5 | 14 | 34 | -92 | -12 | 31 | 54 | 43 | -85 | -12 | 0 |
| 0 | B | -95 | -5 | 17 | 80 | -94 | -11 | 31 | 54 | 89 | -87 | -11 | 0 |
| 0 | C | -95 | -5 | 20 | 130 | -97 | -11 | 30 | 6 | 131 | -90 | -11 | 0 |
| 1 | A | -85 | -5 | 15 | 43 | -85 | -12 | 32 | 6 | 44 | -79 | -12 | 0 |
| 1 | B | -85 | -5 | 18 | 89 | -87 | -11 | 31 | 6 | 90 | -81 | -11 | 0 |
| 1 | C | -85 | -5 | 20 | 132 | -83 | -11 | 31 | 6 | 133 | -76 | -11 | 0 |
| 2 | A | -65 | -5 | 19 | 42 | -63 | -12 | 0 | -30 | 37 | -58 | -12 | 0 |
| 2 | B | -65 | -5 | 24 | 83 | -63 | -11 | 0 | 6 | 84 | -56 | -11 | 0 |
| 2 | C | -65 | -5 | 17 | 135 | -64 | -11 | 0 | 6 | 136 | -56 | -11 | 0 |
| 3 | A | -55 | -5 | 22 | 38 | -53 | -12 | 2 | 6 | 39 | -47 | -12 | 0 |
| 3 | B | -55 | -5 | 26 | 84 | -56 | -11 | 1 | 6 | 85 | -48 | -10 | 0 |
| 3 | C | -55 | -5 | 19 | 136 | -56 | -11 | 1 | 0 | 136 | -56 | -11 | 1 |


</details>


<details><summary><strong>PIT COMMIT TEST VECTORS.csv</strong> — 24 data records</summary>


| cpu_bit0 | speed_hex | pickup_band_bit1 | request_bit7 | distance_from_pit_service_x | timer_gate | expect_commit_bit2 |
| --- | --- | --- | --- | --- | --- | --- |
| 0 | 0x00FF | 0 | 0 | 2 | passed | 0 |
| 0 | 0x00FF | 0 | 1 | 2 | passed | 0 |
| 0 | 0x00FF | 1 | 0 | 2 | passed | 1 |
| 0 | 0x00FF | 1 | 1 | 2 | passed | 1 |
| 0 | 0x0100 | 0 | 0 | 2 | passed | 0 |
| 0 | 0x0100 | 0 | 1 | 2 | passed | 0 |
| 0 | 0x0100 | 1 | 0 | 2 | passed | 1 |
| 0 | 0x0100 | 1 | 1 | 2 | passed | 1 |
| 0 | 0x0101 | 0 | 0 | 2 | passed | 0 |
| 0 | 0x0101 | 0 | 1 | 2 | passed | 0 |
| 0 | 0x0101 | 1 | 0 | 2 | passed | 0 |
| 0 | 0x0101 | 1 | 1 | 2 | passed | 0 |
| 1 | 0x00FF | 0 | 0 | 2 | passed | 0 |
| 1 | 0x00FF | 0 | 1 | 2 | passed | 0 |
| 1 | 0x00FF | 1 | 0 | 2 | passed | 1 |
| 1 | 0x00FF | 1 | 1 | 2 | passed | 1 |
| 1 | 0x0100 | 0 | 0 | 2 | passed | 0 |
| 1 | 0x0100 | 0 | 1 | 2 | passed | 0 |
| 1 | 0x0100 | 1 | 0 | 2 | passed | 1 |
| 1 | 0x0100 | 1 | 1 | 2 | passed | 1 |
| 1 | 0x0101 | 0 | 0 | 2 | passed | 0 |
| 1 | 0x0101 | 0 | 1 | 2 | passed | 0 |
| 1 | 0x0101 | 1 | 0 | 2 | passed | 1 |
| 1 | 0x0101 | 1 | 1 | 2 | passed | 1 |


</details>


<details><summary><strong>ILLINOIS ROUTE LINKS.csv</strong> — 137 data records</summary>


| route | record_idx | seq | turbo | x | y | signed_link | target_idx | target_seq | dx | dy | euclidean_distance | self_link |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| A | 0 | 0 | 0 | -63 | -29 | 6 | 1 | 1 | 8 | 0 | 8.0 | 0 |
| A | 1 | 1 | 1 | -55 | -29 | 6 | 2 | 2 | 8 | 0 | 8.0 | 0 |
| A | 2 | 2 | 1 | -47 | -29 | 6 | 3 | 3 | 6 | 1 | 6.08 | 0 |
| A | 3 | 3 | 1 | -41 | -28 | 6 | 4 | 4 | 7 | 2 | 7.28 | 0 |
| A | 4 | 4 | 1 | -34 | -26 | 6 | 5 | 5 | 8 | 4 | 8.94 | 0 |
| A | 5 | 5 | 1 | -26 | -22 | 6 | 6 | 6 | 7 | 7 | 9.9 | 0 |
| A | 6 | 6 | 0 | -19 | -15 | 6 | 7 | 7 | 2 | 14 | 14.14 | 0 |
| A | 7 | 7 | 0 | -17 | -1 | 6 | 8 | 8 | -2 | 14 | 14.14 | 0 |
| A | 8 | 8 | 0 | -19 | 13 | 6 | 9 | 9 | -7 | 10 | 12.21 | 0 |
| A | 9 | 9 | 1 | -26 | 23 | 6 | 10 | 10 | -8 | 10 | 12.81 | 0 |
| A | 10 | 10 | 1 | -34 | 33 | 6 | 11 | 11 | -8 | 10 | 12.81 | 0 |
| A | 11 | 11 | 1 | -42 | 43 | 6 | 12 | 12 | -8 | 10 | 12.81 | 0 |
| A | 12 | 12 | 1 | -50 | 53 | 6 | 13 | 13 | -9 | 11 | 14.21 | 0 |
| A | 13 | 13 | 1 | -59 | 64 | 6 | 14 | 14 | -9 | 12 | 15.0 | 0 |
| A | 14 | 14 | 1 | -68 | 76 | 6 | 15 | 15 | -11 | 15 | 18.6 | 0 |
| A | 15 | 15 | 1 | -79 | 91 | 6 | 16 | 16 | -13 | 10 | 16.4 | 0 |
| A | 16 | 16 | 0 | -92 | 101 | 6 | 17 | 17 | -16 | -4 | 16.49 | 0 |
| A | 17 | 17 | 0 | -108 | 97 | 6 | 18 | 18 | -8 | -16 | 17.89 | 0 |
| A | 18 | 18 | 1 | -116 | 81 | 6 | 19 | 19 | -5 | -19 | 19.65 | 0 |
| A | 19 | 19 | 1 | -121 | 62 | 6 | 20 | 20 | -4 | -14 | 14.56 | 0 |
| A | 20 | 20 | 1 | -125 | 48 | 6 | 21 | 21 | -2 | -12 | 12.17 | 0 |
| A | 21 | 21 | 1 | -127 | 36 | 6 | 22 | 22 | -4 | -9 | 9.85 | 0 |
| A | 22 | 22 | 1 | -131 | 27 | 6 | 23 | 23 | -3 | -8 | 8.54 | 0 |
| A | 23 | 23 | 1 | -134 | 19 | 6 | 24 | 24 | -3 | -8 | 8.54 | 0 |
| A | 24 | 24 | 1 | -137 | 11 | 6 | 25 | 25 | -1 | -8 | 8.06 | 0 |
| A | 25 | 25 | 0 | -138 | 3 | 6 | 26 | 26 | 2 | -9 | 9.22 | 0 |
| A | 26 | 26 | 0 | -136 | -6 | 6 | 27 | 27 | 6 | -11 | 12.53 | 0 |
| A | 27 | 27 | 0 | -130 | -17 | 6 | 28 | 28 | 9 | -7 | 11.4 | 0 |
| A | 28 | 28 | 0 | -121 | -24 | 6 | 29 | 29 | 13 | -4 | 13.6 | 0 |
| A | 29 | 29 | 1 | -108 | -28 | 6 | 30 | 30 | 12 | -1 | 12.04 | 0 |
| A | 30 | 30 | 1 | -96 | -29 | 6 | 31 | 31 | 10 | 0 | 10.0 | 0 |
| A | 31 | 31 | 1 | -86 | -29 | 6 | 32 | 32 | 11 | 0 | 11.0 | 0 |
| A | 32 | 32 | 1 | -75 | -29 | 6 | 33 | 33 | 6 | 0 | 6.0 | 0 |
| A | 33 | 33 | 1 | -69 | -29 | -198 | 0 | 0 | 6 | 0 | 6.0 | 0 |
| A | 34 | 31 | 0 | -92 | -12 | 54 | 43 | 32 | 7 | 0 | 7.0 | 0 |
| A | 35 | 4 | 0 | -41 | -11 | 6 | 36 | 5 | 7 | 2 | 7.28 | 0 |
| A | 36 | 5 | 0 | -34 | -9 | 24 | 40 | 6 | 6 | 3 | 6.71 | 0 |
| A | 37 | 1 | 0 | -58 | -12 | 6 | 38 | 2 | 5 | 0 | 5.0 | 0 |
| A | 38 | 2 | 0 | -53 | -12 | 6 | 39 | 3 | 6 | 0 | 6.0 | 0 |
| A | 39 | 3 | 0 | -47 | -12 | -24 | 35 | 4 | 6 | 1 | 6.08 | 0 |
| A | 40 | 6 | 0 | -28 | -6 | -198 | 7 | 7 | 11 | 5 | 12.08 | 0 |
| A | 41 | 35 | 0 | -68 | -12 | 6 | 42 | 0 | 5 | 0 | 5.0 | 0 |
| A | 42 | 0 | 0 | -63 | -12 | -30 | 37 | 1 | 5 | 0 | 5.0 | 0 |
| A | 43 | 32 | 0 | -85 | -12 | 6 | 44 | 33 | 6 | 0 | 6.0 | 0 |
| A | 44 | 33 | 0 | -79 | -12 | 6 | 45 | 34 | 6 | 0 | 6.0 | 0 |
| A | 45 | 34 | 0 | -73 | -12 | -24 | 41 | 35 | 5 | 0 | 5.0 | 0 |
| B | 46 | 1 | 0 | -57 | -25 | 6 | 47 | 2 | 5 | 0 | 5.0 | 0 |
| B | 47 | 2 | 0 | -52 | -25 | 6 | 48 | 3 | 5 | 0 | 5.0 | 0 |
| B | 48 | 3 | 0 | -47 | -25 | 6 | 49 | 4 | 5 | 2 | 5.39 | 0 |
| B | 49 | 4 | 0 | -42 | -23 | 6 | 50 | 5 | 6 | 2 | 6.32 | 0 |
| B | 50 | 5 | 0 | -36 | -21 | 6 | 51 | 6 | 7 | 5 | 8.6 | 0 |
| B | 51 | 6 | 0 | -29 | -16 | 6 | 52 | 7 | 4 | 8 | 8.94 | 0 |
| B | 52 | 7 | 0 | -25 | -8 | 6 | 53 | 8 | -1 | 10 | 10.05 | 0 |
| B | 53 | 8 | 1 | -26 | 2 | 6 | 54 | 9 | -5 | 8 | 9.43 | 0 |
| B | 54 | 9 | 1 | -31 | 10 | 6 | 55 | 10 | -6 | 8 | 10.0 | 0 |
| B | 55 | 10 | 1 | -37 | 18 | 6 | 56 | 11 | -6 | 7 | 9.22 | 0 |
| B | 56 | 11 | 1 | -43 | 25 | 6 | 57 | 12 | -7 | 9 | 11.4 | 0 |
| B | 57 | 12 | 1 | -50 | 34 | 6 | 58 | 13 | -8 | 11 | 13.6 | 0 |
| B | 58 | 13 | 0 | -58 | 45 | 6 | 59 | 14 | -8 | 12 | 14.42 | 0 |
| B | 59 | 14 | 0 | -66 | 57 | 6 | 60 | 15 | -8 | 10 | 12.81 | 0 |
| B | 60 | 15 | 0 | -74 | 67 | 6 | 61 | 16 | -8 | 8 | 11.31 | 0 |
| B | 61 | 16 | 0 | -82 | 75 | 6 | 62 | 17 | -10 | 4 | 10.77 | 0 |
| B | 62 | 17 | 0 | -92 | 79 | 6 | 63 | 18 | -8 | -4 | 8.94 | 0 |
| B | 63 | 18 | 0 | -100 | 75 | 6 | 64 | 19 | -6 | -10 | 11.66 | 0 |
| B | 64 | 19 | 1 | -106 | 65 | 6 | 65 | 20 | -4 | -10 | 10.77 | 0 |
| B | 65 | 20 | 1 | -110 | 55 | 6 | 66 | 21 | -4 | -10 | 10.77 | 0 |
| B | 66 | 21 | 1 | -114 | 45 | 6 | 67 | 22 | -2 | -10 | 10.2 | 0 |
| B | 67 | 22 | 1 | -116 | 35 | 6 | 68 | 23 | -4 | -9 | 9.85 | 0 |
| B | 68 | 23 | 0 | -120 | 26 | 6 | 69 | 24 | -4 | -8 | 8.94 | 0 |
| B | 69 | 24 | 0 | -124 | 18 | 6 | 70 | 25 | -3 | -9 | 9.49 | 0 |
| B | 70 | 25 | 0 | -127 | 9 | 6 | 71 | 26 | -2 | -6 | 6.32 | 0 |
| B | 71 | 26 | 0 | -129 | 3 | 6 | 72 | 27 | 1 | -9 | 9.06 | 0 |
| B | 72 | 27 | 0 | -128 | -6 | 6 | 73 | 28 | 3 | -6 | 6.71 | 0 |
| B | 73 | 28 | 0 | -125 | -12 | 6 | 74 | 29 | 11 | -9 | 14.21 | 0 |
| B | 74 | 29 | 1 | -114 | -21 | 6 | 75 | 30 | 10 | -2 | 10.2 | 0 |
| B | 75 | 30 | 1 | -104 | -23 | 6 | 76 | 31 | 11 | -2 | 11.18 | 0 |
| B | 76 | 31 | 1 | -93 | -25 | 6 | 77 | 32 | 8 | 0 | 8.0 | 0 |
| B | 77 | 32 | 1 | -85 | -25 | 6 | 78 | 33 | 12 | 0 | 12.0 | 0 |
| B | 78 | 33 | 1 | -73 | -25 | 6 | 79 | 0 | 10 | 0 | 10.0 | 0 |
| B | 79 | 0 | 0 | -63 | -25 | -198 | 46 | 1 | 6 | 0 | 6.0 | 0 |
| B | 80 | 31 | 0 | -94 | -11 | 54 | 89 | 31 | 7 | 0 | 7.0 | 0 |
| B | 81 | 3 | 0 | -40 | -9 | 6 | 82 | 4 | 5 | 2 | 5.39 | 0 |
| B | 82 | 4 | 0 | -35 | -7 | 24 | 86 | 5 | 5 | 2 | 5.39 | 0 |
| B | 83 | 0 | 0 | -63 | -11 | 6 | 84 | 1 | 7 | 0 | 7.0 | 0 |
| B | 84 | 1 | 0 | -56 | -11 | 6 | 85 | 2 | 8 | 1 | 8.06 | 0 |
| B | 85 | 2 | 0 | -48 | -10 | -24 | 81 | 3 | 8 | 1 | 8.06 | 0 |
| B | 86 | 5 | 0 | -30 | -5 | -198 | 53 | 8 | 4 | 7 | 8.06 | 0 |
| B | 87 | 33 | 0 | -72 | -11 | 6 | 88 | 34 | 5 | 0 | 5.0 | 0 |
| B | 88 | 34 | 0 | -67 | -11 | -30 | 83 | 0 | 4 | 0 | 4.0 | 0 |
| B | 89 | 31 | 0 | -87 | -11 | 6 | 90 | 32 | 6 | 0 | 6.0 | 0 |
| B | 90 | 32 | 0 | -81 | -11 | 6 | 91 | 32 | 4 | 0 | 4.0 | 0 |
| B | 91 | 32 | 0 | -77 | -11 | -24 | 87 | 33 | 5 | 0 | 5.0 | 0 |
| C | 92 | 0 | 0 | -63 | -25 | 6 | 93 | 1 | 8 | 0 | 8.0 | 0 |
| C | 93 | 1 | 0 | -55 | -25 | 6 | 94 | 2 | 8 | 0 | 8.0 | 0 |
| C | 94 | 2 | 0 | -47 | -25 | 6 | 95 | 3 | 6 | 2 | 6.32 | 0 |
| C | 95 | 3 | 0 | -41 | -23 | 6 | 96 | 4 | 6 | 2 | 6.32 | 0 |
| C | 96 | 4 | 0 | -35 | -21 | 6 | 97 | 5 | 8 | 5 | 9.43 | 0 |
| C | 97 | 5 | 0 | -27 | -16 | 6 | 98 | 6 | 4 | 8 | 8.94 | 0 |
| C | 98 | 6 | 0 | -23 | -8 | 6 | 99 | 7 | 0 | 10 | 10.0 | 0 |
| C | 99 | 7 | 1 | -23 | 2 | 6 | 100 | 8 | -4 | 10 | 10.77 | 0 |
| C | 100 | 8 | 1 | -27 | 12 | 6 | 101 | 9 | -7 | 9 | 11.4 | 0 |
| C | 101 | 9 | 1 | -34 | 21 | 6 | 102 | 10 | -7 | 10 | 12.21 | 0 |
| C | 102 | 10 | 1 | -41 | 31 | 6 | 103 | 11 | -6 | 8 | 10.0 | 0 |
| C | 103 | 11 | 1 | -47 | 39 | 6 | 104 | 12 | -7 | 11 | 13.04 | 0 |
| C | 104 | 12 | 0 | -54 | 50 | 6 | 105 | 13 | -8 | 10 | 12.81 | 0 |
| C | 105 | 13 | 0 | -62 | 60 | 6 | 106 | 14 | -10 | 12 | 15.62 | 0 |
| C | 106 | 14 | 0 | -72 | 72 | 6 | 107 | 15 | -9 | 10 | 13.45 | 0 |
| C | 107 | 15 | 0 | -81 | 82 | 6 | 108 | 16 | -11 | 7 | 13.04 | 0 |
| C | 108 | 16 | 0 | -92 | 89 | 6 | 109 | 17 | -12 | -6 | 13.42 | 0 |
| C | 109 | 17 | 1 | -104 | 83 | 6 | 110 | 18 | -6 | -13 | 14.32 | 0 |
| C | 110 | 18 | 1 | -110 | 70 | 6 | 111 | 19 | -4 | -11 | 11.7 | 0 |
| C | 111 | 19 | 1 | -114 | 59 | 6 | 112 | 20 | -4 | -12 | 12.65 | 0 |
| C | 112 | 20 | 1 | -118 | 47 | 6 | 113 | 21 | -3 | -12 | 12.37 | 0 |
| C | 113 | 21 | 1 | -121 | 35 | 6 | 114 | 22 | -3 | -7 | 7.62 | 0 |
| C | 114 | 22 | 0 | -124 | 28 | 6 | 115 | 23 | -3 | -9 | 9.49 | 0 |
| C | 115 | 23 | 0 | -127 | 19 | 6 | 116 | 24 | -3 | -7 | 7.62 | 0 |
| C | 116 | 24 | 0 | -130 | 12 | 6 | 117 | 25 | -1 | -9 | 9.06 | 0 |
| C | 117 | 25 | 0 | -131 | 3 | 6 | 118 | 26 | 6 | -10 | 11.66 | 0 |
| C | 118 | 26 | 0 | -125 | -7 | 6 | 119 | 27 | 5 | -3 | 5.83 | 0 |
| C | 119 | 27 | 0 | -120 | -10 | 6 | 120 | 28 | 8 | -1 | 8.06 | 0 |
| C | 120 | 28 | 0 | -112 | -11 | 6 | 121 | 29 | 8 | 1 | 8.06 | 0 |
| C | 121 | 29 | 0 | -104 | -10 | 54 | 130 | 30 | 7 | -1 | 7.07 | 0 |
| C | 122 | 27 | 0 | -120 | -18 | 6 | 123 | 28 | 8 | 0 | 8.0 | 0 |
| C | 123 | 28 | 0 | -112 | -18 | 6 | 124 | 29 | 6 | 5 | 7.81 | 0 |
| C | 124 | 29 | 0 | -106 | -13 | -18 | 121 | 29 | 2 | 3 | 3.61 | 0 |
| C | 125 | 33 | 1 | -71 | -26 | -198 | 92 | 0 | 8 | 1 | 8.06 | 0 |
| C | 126 | 29 | 1 | -103 | -25 | 6 | 127 | 30 | 9 | -1 | 9.06 | 0 |
| C | 127 | 30 | 1 | -94 | -26 | 6 | 128 | 31 | 10 | 0 | 10.0 | 0 |
| C | 128 | 31 | 1 | -84 | -26 | 6 | 129 | 32 | 8 | 0 | 8.0 | 0 |
| C | 129 | 32 | 1 | -76 | -26 | -24 | 125 | 33 | 5 | 0 | 5.0 | 0 |
| C | 130 | 30 | 0 | -97 | -11 | 6 | 131 | 31 | 7 | 0 | 7.0 | 0 |
| C | 131 | 31 | 0 | -90 | -11 | 6 | 132 | 31 | 7 | 0 | 7.0 | 0 |
| C | 132 | 31 | 0 | -83 | -11 | 6 | 133 | 32 | 7 | 0 | 7.0 | 0 |
| C | 133 | 32 | 0 | -76 | -11 | 6 | 134 | 33 | 6 | 0 | 6.0 | 0 |
| C | 134 | 33 | 0 | -70 | -11 | 6 | 135 | 0 | 6 | 0 | 6.0 | 0 |
| C | 135 | 0 | 0 | -64 | -11 | 6 | 136 | 1 | 8 | 0 | 8.0 | 0 |
| C | 136 | 1 | 0 | -56 | -11 | 0 | 136 | 1 | 0 | 0 | 0.0 | 1 |


</details>


## Embedded original 68000 reference slices (hex; research only)

These are the exact bytes provided in the previous short-lived research ZIPs, **retained in the Wiki itself**. The main original source remains `whdload/data/Disk.1`; source relocation, register/flag ownership and accepted engine code take priority over labels in temporary extraction filenames. Every file was hashed here; this does not substitute for an Amiga runtime test. Hex is grouped in 16-byte rows, with no additional file dependency.


<details><summary><strong>Original_6E36_6E4C.bin</strong> — 22 bytes; SHA256 420335f693a7f6debc809e82384e27bf12bb5a7e7148d6a2dd8213146ce3fc01</summary>

```text
0000: 20 2E 18 EE D0 80 62 06 0A 80 1D 87 2B 41 48 40
0010: 2D 40 18 EE 4E 75
```

</details>

<details><summary><strong>Original_6E38_6E4E.bin</strong> — 22 bytes; SHA256 420335f693a7f6debc809e82384e27bf12bb5a7e7148d6a2dd8213146ce3fc01</summary>

```text
0000: 20 2E 18 EE D0 80 62 06 0A 80 1D 87 2B 41 48 40
0010: 2D 40 18 EE 4E 75
```

</details>

<details><summary><strong>Original_A14E_A16C.bin</strong> — 30 bytes; SHA256 36dbd263354de16fb48c847b20cb2912ae3961e2b67ba71b1c956fd368101e8b</summary>

```text
0000: 39 7C 00 1E 00 74 70 01 39 40 00 8A 39 40 00 A0
0010: 39 40 00 B6 39 40 00 CC 39 40 00 E2 4E 75
```

</details>

<details><summary><strong>Original_A1FC_A220.bin</strong> — 36 bytes; SHA256 aa1414670032c776cd8a0c04843fab5d021d08b560dfae0b27336f88c969d06a</summary>

```text
0000: 42 6D 03 18 3B 7C 02 00 02 D2 3B 7C 7F FF 02 E4
0010: 42 6D 02 D6 42 6D 02 D4 3B 7C 00 1F 02 DA 3B 7C
0020: 01 90 02 FA
```

</details>

<details><summary><strong>Original_A336_A3A2.bin</strong> — 108 bytes; SHA256 5f4bc920fe069142f5da577c3677a1e83e72915d3eb5c665931b36712161bea4</summary>

```text
0000: 4A 2E 45 B0 66 00 01 8E 08 AD 00 01 02 DE 30 2D
0010: 02 18 20 6E 3D D6 32 28 00 2E 74 1E D4 41 B0 41
0020: 6D 0A B0 42 6C 06 08 ED 00 01 02 DE 42 6D 02 E0
0030: 08 2D 00 02 02 DE 67 14 61 00 01 CE 67 00 01 56
0040: 61 00 02 C8 61 00 03 5A 60 00 01 4A 08 2D 00 00
0050: 02 DE 66 18 28 6D 02 E6 20 6C 00 20 3B 50 02 E0
0060: 20 6D 02 EE 61 00 01 62 60 00 00 F2
```

</details>

<details><summary><strong>Original_A5F4_A63E.bin</strong> — 74 bytes; SHA256 ff2f99877b9ad899a9808837c0a78d7a8c9937846cce829f7bb3b37fc780e9d5</summary>

```text
0000: 08 2D 00 02 02 DE 67 3A 2B 7C FF FF B0 00 02 68
0010: 41 FA 2B 2C 61 00 06 52 61 00 00 D6 66 24 08 2D
0020: 00 02 02 DE 67 1C 08 2D 00 05 02 DE 66 14 20 2D
0030: 02 68 E2 80 91 AD 02 68 20 2D 02 68 44 80 E0 88
0040: 66 D6 42 AD 02 54 42 AD 02 68
```

</details>

<details><summary><strong>Original_A640_A6E4.bin</strong> — 164 bytes; SHA256 bcc656b21d2753dd50d002d0694c8fa18562ca687f60ec772b8cc9e9dee49d9b</summary>

```text
0000: 08 AD 00 05 02 DE 66 5E 41 FA 0B 5E 61 00 21 42
0010: 21 4D 02 32 61 00 00 8E 66 08 08 AD 00 03 02 DE
0020: 67 F2 61 00 FF 44 28 6D 02 E6 39 7C 00 02 00 36
0030: 3B 6D 02 4A 02 4C 61 30 61 00 00 6A 66 16 4A 2E
0040: 45 B0 66 F4 08 2D 00 05 02 DE 66 08 08 2D 00 04
0050: 02 DE 67 E2 08 AD 00 04 02 DE 28 6D 02 E6 42 6C
0060: 00 36 61 00 FF 50 4E 75 30 3C 02 00 72 04 41 ED
0070: 02 D2 61 18 30 3C 7F FF 28 6D 02 E6 72 00 32 2C
0080: 00 B6 E9 41 06 41 01 00 41 ED 02 E4 D3 50 B0 50
0090: 64 02 30 80 4E 75 08 AD 00 02 02 DE 3B 7C 00 C8
00A0: 02 FA 4E 75
```

</details>

<details><summary><strong>Original_A6D6_A6E4.bin</strong> — 14 bytes; SHA256 877360e41337420bfcd3163659d20caf7f7f127341e38913463f32d7bc8becd1</summary>

```text
0000: 08 AD 00 02 02 DE 3B 7C 00 C8 02 FA 4E 75
```

</details>

<details><summary><strong>Original_A7D2_A82A.bin</strong> — 88 bytes; SHA256 e8dcc3e18d5109f63aeda050ea3efaebe8719315576958bda111be149b660bbd</summary>

```text
0000: 28 6D 02 E6 72 0B 92 6C 00 CC 20 2D 02 44 6B 28
0010: 48 40 C0 C1 E2 48 91 6D 02 E4 6E 10 42 6D 02 E4
0020: 4A 6D 03 10 66 06 3B 7C 00 80 02 4C 0C 6D 2E E0
0030: 02 E4 6E 04 61 00 04 DC 4A 6D 02 E4 6E 18 61 00
0040: C6 24 02 40 00 FF 04 40 00 80 D1 6D 02 4C 6A 06
0050: 3B 7C 00 10 02 4C 4E 75
```

</details>

<details><summary><strong>Original_A82A_A854.bin</strong> — 42 bytes; SHA256 6872b150c88c7492dec9d3561084d7f9eef95c3ab990b160e990105c15472790</summary>

```text
0000: 4A 2E 45 BD 66 22 08 2D 00 02 02 DE 66 1A 30 2D
0010: 02 46 C0 FC 00 E1 E0 88 3B 40 02 4E 28 6D 02 E6
0020: D1 AC 00 3C 52 6C 00 40 4E 75
```

</details>

<details><summary><strong>Original_A9D2_AA1C.bin</strong> — 74 bytes; SHA256 e2b800b192f0b76fa9507d86e7eed0100fe3428528509fe2cc671527dc13776a</summary>

```text
0000: 4A 2E 45 BD 66 42 53 6D 02 FA 6A 3C 42 6D 02 FA
0010: 08 2D 00 02 02 DE 66 30 08 2D 00 00 02 DE 66 08
0020: 0C 6D 01 00 02 46 6E 20 08 2D 00 01 02 DE 67 18
0030: 20 6D 02 EA 30 10 90 6D 02 50 6A 02 44 40 57 40
0040: 6A 06 08 ED 00 02 02 DE 4E 75
```

</details>

<details><summary><strong>Original_AC10_AC56.bin</strong> — 70 bytes; SHA256 a2493a1094a1924c2b4e061d7d30dd399fc509d6c4f2ffb4dd0a7afab7669cbc</summary>

```text
0000: 4A 6D 02 D4 6E 40 3B 7C 00 32 02 D4 4A 6D 02 D2
0010: 67 34 E6 4B 97 6D 02 D2 6E 2C 42 6D 02 D2 3B 7C
0020: 00 80 02 4C 61 00 00 AE 41 FA 08 FA 61 00 1B 42
0030: 61 00 00 38 41 FA 07 A4 61 00 1B 36 21 4D 02 32
0040: 08 ED 00 00 02 DF
```

</details>

<details><summary><strong>Original_ACE4_AD0E.bin</strong> — 42 bytes; SHA256 95f9ddc85854fd6723149d06aaccdca9456a8197fdf1540b69f34a6f38c4dea0</summary>

```text
0000: 4A 6D 02 FA 66 22 08 ED 00 07 02 DE 66 1A 42 6D
0010: 02 FA 41 FA 06 46 61 00 1A 84 21 4D 02 32 28 6D
0020: 02 E6 39 7C 00 01 00 36 4E 75
```

</details>
