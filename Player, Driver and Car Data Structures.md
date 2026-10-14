# Player, Driver and Car Data Structures

Updated: 9 October 2026 — Stage 1C movement/input field trace added; Stages 1A/1B and prior player results retained.

This is the canonical reference for the original game's static driver identity, four player records, upgrade-family descriptors, and their relationship to the currently processed car. The race (`$82`) and pit (`$16`) structures are **separate** and already documented in [[Race, Car and Pit Runtime Structures]]. The original code addresses below are **runtime addresses**; subtract `$1000` to locate them in the `$1206A`-byte decompressed main image in `Disk.1`. Values are derived from that image, not from editor assumptions. For the **complete Stage 1A memory allocation/ownership trace**, use [[Live Race Memory and Vehicle Contexts]].

## Confirmed division of responsibility

| Object | Basis | Current confidence |
|---|---|---|
| Driver identity | Zero-based portrait ID `0..43`, two banks `$10/$11`, and 44-byte female lookup at runtime `$7AF8` | Confirmed |
| Four live player records | `A6+$3DDA`, `A6+$3EFE`, `A6+$4022`, `A6+$4146`; **stride `$124`** | Source-proven |
| Active menu/shop player | `A4`, often obtained via pointer `A5+$232.l` or by direct `LEA` of one of the four `A6` offsets | Source-proven at cited call sites |
| Upgrade/purchase records | **Eight `$16`-byte descriptors** at `player+$74..+$123`; six selectable CPU-upgrade families, two auxiliary descriptors | Source-proven |
| Active vehicle's player association | The car-initialisation code stores an `A4` player pointer at `A5+$2E6.l` | Source-proven |
| **Four on-track A5 task/car contexts** | **Four separate `$31A`-byte heap allocations**, with pointers in `A6+$45BE/+$45C2/+$45C6/+$45CA`; each has its own coroutine stack and other-car pointers | **Stage 1A source-proven** |
| Live car working fields | A5-relative motion, graphics, pit and route working fields in its **upper region**, through `+$318` | Core motion/input fields Stage 1C source-proven; remaining specialized fields open |

Unlike the four contiguous `$124` player records, the four `$31A` car contexts have **no fixed stride**. A5 identifies the **currently scheduled** car/task; a stack-switch routine at `$CD0C` changes A5 to the next task. The four car pointers are explicitly crossed via `+$304/+$308/+$30C` inside each context. See [[Live Race Memory and Vehicle Contexts]] for original excerpts, allocator calls and exact cross-pointer ordering.

Do not equate equal-numbered offsets belonging to `race`, `player`, `pit`, and the A5-relative vehicle context. In particular, `race+$6C.l` is the Route A/B polarity selector. The previous table mislabelled `A5+$6C.l` as world-Y: the polarity trace at `$A1C0` actually reads **`$006C(A4)`**, with A4 the selected **player** pointer. The car startup reads **player+$68.l** and **player+$6C.l** as grid-local X/Y offsets, applies the race grid X-direction rule and adds race-origin `+$62.l` and `+$66.l`, writing the resulting on-track world position to A5-relative `+$250.l` and `+$258.l` (runtime `$A2C8..$A2E8`).

## Global-versus-per-race player lifetime (Stage 1B)

The original executable fixes `A6=$E590` at startup (`$6230`) and clears `$4ADA` bytes at this base. Consequently the four `$124` player records beginning at `A6+$3DDA` reside in the zeroed **global program workspace**, not the allocator-managed `$31A` car task blocks. Their first runtime absolute address is `$1236A`; all four occupy `$1236A..$127F9`. `+$3DD6.l` is the adjacent pointer to the active race definition, not part of player 0.

The bootstrap at `$6292` calls the four-player initialiser at `$9DF6`. By contrast, each race's startup at `$65EC` calls `$9D48`, which **allocates four new car/task contexts** and associates each with an existing A6-local player record via `A5+$2E6.l`. This proves **separate setup lifetimes** but does not prove that every field in a player record is immutable across the championship. The game-wide allocator and global memory structure are now documented on [[Live Race Memory and Vehicle Contexts]], Stage 1B.

## 1. Driver selection: what is actually static?

The established zero-based IDs `0..43` select corresponding five-plane portraits in resources `$10` and `$11`. The original executable has a **44-byte female-presentation lookup** at:

```text
main +$6AF8 = runtime $7AF8
length $2C (44 bytes)
```

It has value `1` for IDs `03, 04, 05, 08, 09, 13, 19, 22, 28, 37, 40, 43`, and zero for all other IDs. The known hand-drawn non-mechanical portrait flips are artwork variants, not a new driver-record type. See [[Race Presentation and Graphics Resources]].

The original selector at runtime `$7AE0..$7AF7` reads the **chosen ID from the current player record** and writes the derived presentation byte into that same record:

```asm
; effective code at runtime $7AE0
MOVEA.L  $0232(A5),A4        ; current player selected by the menu
MOVE.W   $0016(A4),D0        ; zero-based chosen portrait/driver ID
BSR.S    female_lookup       ; helper at $7AF0
MOVE.B   D0,$001B(A4)        ; PIT-board gender/presentation flag
RTS

female_lookup:               ; runtime $7AF0
MOVE.B   ($06,PC,D0.W),D0    ; indexes bytes beginning at runtime $7AF8
EXT.W    D0
RTS
```

The original player-initialisation code at runtime `$9F60` independently repeats the `player+$16 -> $7AF0 -> player+$1B` relationship. Thus **`+$16` and `+$1B` are genuinely fields of the same `$124` player record**, not merely unrelated presentation offsets which happened to share a register.

An original-game path also copies `player+$17` into `player+$1B` and clears `+$17`. `+$17` remains a **transient override with unproven higher-level meaning**. Do not label it a second permanent sex field.

**Static-DRIVER conclusion:** The 44-element identity/presentation lookup is proven. No separate **44 × N-byte static gameplay DRIVER-statistics table** is established by these traced paths. The four mutable player records must not be mistaken for 44 static records. Locating any further static driver metadata requires an actual reader/initialiser trace, not inference from the portrait count.

## 2. The four player records: address and stride

Four original routines explicitly construct the same four `A6`-relative player bases. The CPU shop iterator at runtime `$748A` is particularly clear:

```asm
; original instruction sequence at runtime $748A
LEA      $3DDA(A6),A4       ; player 0 (red)
BSR.S    shop_player
LEA      $4146(A6),A4       ; player 3 (blue)
BSR.S    shop_player
LEA      $4022(A6),A4       ; player 2 (yellow)
BSR.S    shop_player
LEA      $3EFE(A6),A4       ; player 1 (grey/white)
; fall through to shop_player
```

| Player / colour | A6-relative base | Gap from preceding address |
|---|---:|---:|
| 0 — red | `$3DDA` | — |
| 1 — grey/white | `$3EFE` | `$124` |
| 2 — yellow | `$4022` | `$124` |
| 3 — blue | `$4146` | `$124` |

The contiguous four-player range is therefore `A6+$3DDA .. A6+$4269`, four records of `$124` bytes each. **This proves record stride in this global context**, but not an independently allocated C-style `DRIVER` table.

Other code visits these records in a different order for on-screen, HUD and race work. Player colour/order is not necessarily the order of subroutine calls.

At runtime `$9DFC..$9F5F`, the original initialiser uses these four bases and writes distinct initial data. At `player+$10.l` it writes the literal four-byte tokens `HAM\0`, `NOZ\0`, `LIZ\0`, and `CPU\0`, respectively. These are **default player/name bytes**, not the 44 possible chosen portrait identities. Adjacent per-player fields are initialised too, but their gameplay semantics should be assigned only from their actual consumers.

### Confirmed or directly observed player-relative fields

| Field | Width | Interpretation | Original evidence |
|---|---:|---|---|
| `+$10` | long / 4 chars | Default name token `HAM`, `NOZ`, `LIZ`, `CPU` written in player initialiser | `$9E2E/$9E8A/$9EF0/$9F30` region |
| `+$16` | word | Chosen 0–43 driver/portrait index | `$7AE4`, `$9F60` |
| `+$17` | byte | Transient source/override for `+$1B`, meaning beyond assignment unconfirmed | Previously traced presentation path |
| `+$1B` | byte | Male/female presentation selector, derived through `$7AF0` | `$7AE8`, `$9F68` |
| `+$20` | long pointer | Pointer dereferenced by shop/selection input path; pointed-to structure not fully mapped | `$7E86`, `$7EAD` |
| `+$42` | word | Average MPH of completed race | Championship statistics path, [[Race, Car and Pit Runtime Structures]] |
| `+$44` | word | Accumulated per-race average MPH | Same; final average near `$8EC4` |
| `+$46` | word | Championship points | Same |
| `+$4C` | word | **Spendable shop cash** (decremented when buying an upgrade) | `$74B7..$74BF` |
| `+$5F` | byte | **Automatic-purchase gate** (zero enters repeated CPU chooser at `$7DC2`) | `$74A0` |
| `+$68` | long (16.16) | Initial grid-local X, negated on the `-X` grid direction before race-origin X is added | `$A2C8..$A2D8` through A4 |
| `+$6C` | long (16.16) | Initial grid-local Y, added to race-origin Y | `$A2DC..$A2E8` through A4; **not** an A5 field |
| `+$74..+$123` | eight records × `$16` | Upgrade and auxiliary-family descriptors | `$7E02..$7E51`, `$9F6C..$A0B6` |

`+$00..+$0F`, `+$14..+$15`, `+$18..+$1A`, `+$1C..+$1F`, other `+$21..+$73` offsets and many values initialised at `$9DFC..$9F5F` are not comprehensively classified. This is **unknown semantics**, not free memory or empty space. The address/stride proof does not establish the meaning of every field in the `$124` record.

## 3. Upgrade family records: eight `$16`-byte entries

Six entries are the actual Gasoline Alley CPU-chooser candidates, in established order. **The player has two additional records of the same stride** after Engine. The existence of eight entries is now source-proven by the consecutive initialiser's `+$82..+$11C` ID fields and `+$78..+$112` purchase increments. The CPU chooser at `$7DC2` selects only the first six.

| Slot | Player-relative base | Function | Initial price at `+2` | Initial per-purchase increment at `+4` | Initial ID at `+$0E` |
|---:|---:|---|---:|---:|---:|
| 0 | `$74` | Turbos | 30 | 10 | 1 |
| 1 | `$8A` | Brakes | 30 | 1 | 2 |
| 2 | `$A0` | Tyres | 40 | 1 | 3 |
| 3 | `$B6` | Crew | 40 | 1 | 4 |
| 4 | `$CC` | MPG | 50 | 1 | 5 |
| 5 | `$E2` | Engine | 50 | 1 | 6 |
| 6 | `$F8` | **Additional auxiliary descriptor — purpose not yet assigned** | -1 | 1 | 7 |
| 7 | `$10E` | **Additional auxiliary descriptor — purpose not yet assigned** | -2 | 1 | 8 |

The negative initial `+2` values in slots 6/7 are **source facts**; their intended special handling is not yet proven. In particular, they must **not** be exposed as two further purchasable CPU upgrades without consumer evidence.

### Within each `$16` entry

| Relative byte(s) | Width | Established use / evidence | Confidence |
|---|---:|---|---|
| `+00..+01` | word | Current upgrade amount; CPU chooser reads this as unsigned word | Proved: `$7E54`; shop changes it at `$74B3` |
| `+02..+03` | word | Purchase price; deducted from `player+$4C` | Proved: `$74B9` |
| `+04..+05` | word | Amount added per purchase; level calculation divisor | Proved: `$74B0`, `$7E56`, `$7FA9` |
| `+06..+0D` | 8 bytes | Two longwords copied from original-game static tuning tables during initialisation | Observed initialisation near `$A052..$A0B6`; **field meanings need consumers** |
| `+0E..+0F` | word | Entry ordinal 1..8 | Proved values at `$9F94..$9FC0`; interpretation as type ID is likely |
| `+10..+11` | word | Per-entry initial constants, including `$039F..$03AE`, `$08DF..$08EE` | Proved values at `$9FC4..$9FEE`; **purpose unknown** |
| `+12..+15` | long | Some original entries receive pointers/addresses in the `$D0CC..$D0F0` region | Observed at `$A018..$A054`; **consumer meaning unknown** |

The exact row uses `$16`-byte stride. The eight rows therefore occupy **`player+$74` through `player+$123`**, ending precisely at the established `$124` player stride. This is a structural cross-check of the player layout, not evidence that all eight rows are gameplay upgrades.

### Source-code proof: choosing the six actual upgrades

The candidate dispatch at runtime `$7E02..$7E52`, called from `$7DC2`, sets `A0` to one of six player-local descriptor bases and `D3` to the corresponding race weight:

```asm
; representative instructions from original $7E02 onwards
MOVEQ    #0,D2
LEA      $0074(A4),A0
MOVE.W   $0050(A3),D3     ; race+$50, Turbos
; ... same pattern for $8A/$52, $A0/$54, $B6/$56,
;                      $CC/$58, $E2/$5A
```

`A3` is loaded from `A6+$3DD6` at runtime `$7DC2` and refers to the **upcoming race record**; `A4` is the current **player record**. This confirms the two independent data planes: six **race weights** versus six **player upgrade amounts**.

At runtime `$7E54..$7E61`, the candidate scoring calculation is:

```asm
MOVEQ    #0,D4
MOVE.W   (A0),D4          ; current upgrade amount
DIVU.W   $0004(A0),D4     ; whole level = amount / purchase increment
MOVEQ    #11,D5
SUB.W    D4,D5
MULU.W   D5,D3            ; raceWeight * (11 - current level)
```

The separate eligibility calculation around `$7FA5..$7FB9` uses the **post-purchase** prospective amount, the same increment, and the cap of ten levels. This prevents another purchase when the candidate would exceed the permitted ten-step range. These computations use the first six descriptors only; do not restart the already settled upgrade weight ordering or deterministic chooser interpretation.

### Source-code proof: purchase, cash, and repeat

The CPU shop loop around runtime `$74A0..$74C2` is direct evidence for three field meanings:

```asm
; original logic, reduced to the decisive instructions
TST.B    $005F(A4)       ; automatic-purchase gate
BNE.S    return
loop:
MOVE.L   A4,-(SP)
BSR      $7DC2           ; result: selected upgrade descriptor A0, or 7
MOVEA.L  (SP)+,A4
SUBQ.W   #7,D0
BEQ.S    return
MOVE.W   $0004(A0),D0    ; purchase increment
ADD.W    D0,(A0)         ; increase selected player's upgrade amount
MOVE.W   $0002(A0),D0    ; current purchase price
SUB.W    D0,$004C(A4)    ; deduct spendable cash
BRA.S    loop            ; choose again if another upgrade is possible
```

The current source shows shop affordability gates by price class (30/40/50). Whether and how prices are ever varied during a championship is a **separate question**; this trace establishes their initial values and immediate deduction.

## 4. Connecting a player record to the active vehicle

Race-car initialisation around runtime `$A16C..$A19A` selects one of the four player bases and stores its address in the active A5-relative working context:

```asm
; representative original sequence at runtime $A16C and following variants
$A16C  MOVEQ    #0,D0
$A16E  MOVEQ    #0,D3
$A170  LEA      $3DDA(A6),A4     ; player 0
; other entries choose $4022, $3EFE, or $4146, and select D0=1,2,3.
$A194  MOVE.L   A4,$02E6(A5)    ; player's record for this car task
$A198  MOVE.W   D0,$0278(A5)    ; logical car/colour index
```

This routine sets `D3` to `0`, `$16`, `$2C`, or `$42` corresponding to the four entries before setting up further on-track state. **Do not label that `$16` stride as the player-record stride:** it selects a pit entry, distinct from the `$124` player record and `$31A` heap car context.

More proof of the pointer's use follows near runtime `$A260`:

```asm
MOVEA.L  $02E6(A5),A4
MOVE.W   $00E2(A4),D0    ; read this player's Engine descriptor current amount
ADDI.W   #$000C,D0
ASL.W    #4,D0             ; original $A26E opcode $E940
MOVE.W   D0,$024A(A5)
MOVE.W   D0,$024C(A5)
```

This directly connects **a named upgrade family (`player+$E2`) to vehicle setup**, rather than inferring the link from the Gasoline Alley UI. `A5+$24A/+$24C` are seeded with **(Engine amount + 12) × 16**; the downstream meaning of those two vehicle words is not yet fully established.

Likewise, the menu's `MOVEA.L $0232(A5),A4` selects a player record for driver choice/shop presentation. The original trace establishes **two A5-relative player-pointer holders for two paths** — menu `+$232` and car-setup `+$2E6`. The newly proved scheduler model means the A5 base is the **active task**; the menu task need not be one of the four car tasks and may have a different allocation size. Do not assume a universal player pointer or identical task layout across menus and racing.

### Source-proven car context ownership and opponent relationships (Stage 1A)

The constructor `$9D48..$9DF4`, called at `$65EC`, creates **four heap-allocated** `$31A` contexts through `$C776` and saves their independent addresses as follows:

| Car task entry | Pointer slot | Associated player record | Opponents (`+$304`, `+$308`, `+$30C`) |
|---|---|---|---|
| `$A16C` car 0 | `A6+$45BE` | `A6+$3DDA` | car 3, car 1, car 2 |
| `$A176` car 1 | `A6+$45C6` | `A6+$4022` | car 0, car 3, car 2 |
| `$A180` car 2 | `A6+$45CA` | `A6+$3EFE` | car 0, car 3, car 1 |
| `$A18A` car 3 | `A6+$45C2` | `A6+$4146` | car 0, car 1, car 2 |

Each A5 context is a coroutine node: `+$000.l` next-task link, `+$004.l` reverse link, `+$008.l` saved A7, a private stack below `+$20C`, and car working memory above. `$CD0C` saves the outgoing A7, follows `(A5)` into the next task's **different A5**, restores A7 and returns into that task's code. `$A2FE` and `$A7CA` are actual car-code yields. There is **no fixed car record stride**, and record addresses must not be computed by multiplying the car number. Details and exact original disassembly: [[Live Race Memory and Vehicle Contexts]].

## Stage 3B original upgrade operands and CPU-mode constructor (13 October 2026)

The source-level distinction between **upgrade current amount** and **purchase increment** is critical to standalone inputs. Each ordinary `$16`-byte player upgrade descriptor has its current amount at `+0` and its purchase increment at `+4`. Original `$9FF0..$A013` writes `$000A` to Turbos increment `player+$78` and `1` to the corresponding Brakes/Tyres/Crew/MPG/Engine increment words `$8E/$A4/$BA/$D0/$E6`. **This does not establish starting purchased amounts as 1.** Their actual starting values require the separate original constructor/reset trace. Pass 58's supplied player profiles must therefore be inspected without inferring retail start levels from the increment initialiser.

| Descriptor / related field | Original retail consumer | Proven semantics and standalone cautions |
|---|---|---|
| `player+$A0.w` Tyres | `$A854` | Sets `car+$248.w=$0280+40×amount`; original generated/CPU mode increases result 50%, affecting both angular increment and corner throttle gate. |
| `player+$CC.w` MPG | `$A7D2..$A7E8` | `D1.w=11−MPG`; the multiply operand is **the high word at `car+$244.w` after SWAP**, not the current speed `car+$246.w`. Negative command delta bypasses the positive-drain branch; retain exact 68000 word semantics. |
| `player+$E2.w` Engine | `$A262..$A277` | Sets initial `car+$24A.w` and `car+$24C.w` from `(Engine+12)<<4`; Pass 58 does not run the complete retail player-upgrade initialiser. |
| `player+$B6.w` Crew | `$A6A8` | Enters original incremental service/repair/refuelling timing; not a generic fuel decrement. |
| `player+$34.w` Turbo stock | `$A8A0/$A916`, `$A99E` | Original activation is stock-limited and mode/input-edge dependent, not just a waypoint marker or cooldown expiry. |
| `player+$5F.b` control source | `$A1E0/$A1E8`, `$A382`, `$A87E` | Original CPU/sampled-input distinction controls `car+$2DE` bit 0. Pass 58's live host clears this flag; CPU-mode parity remains to implement. |
| `player+$6C.l` starting side | `$A1B6` with `race+$6C` | Original initial A/B preference, independent of later `$AEBA` opponent-triggered swap. |

Exact MPG instruction semantics:

```asm
MOVEA.L $02E6(A5),A4
MOVEQ   #$0B,D1
SUB.W   $00CC(A4),D1
MOVE.L  $0244(A5),D0   ; high word $244 command, low word $246 speed
BMI.S   .nonpositive
SWAP    D0             ; $244 command is now the low word
MULU.W  D1,D0
LSR.W   #1,D0
SUB.W   D0,$02E4(A5)  ; fuel, not collision damage $2D2
```

For ordinary nonnegative low-word input values, this yields a per-invocation decrement resembling `floor(command×(11−MPG)/2)`, but **the native opcodes and exact low-word overflow/sign rules are normative**, not this simplified formula. Original `car+$2E4.w=$7FFF` is fuel, while `car+$2D2.w=$0200` is a separate collision damage reserve. An accepted native fuel-low or fuel-empty result does not prove warning/event-task or pit-refuel integration.

The original yellow car's shorter `$A4E8` Turbo cooldown (340 versus 400/380/360 for the indexed peers), original route opportunities and CPU mode collectively affect relative pace. No universal yellow-only skill multiplier has been established. See [[Stage 3B - CPU Route Steering and Difficulty]] and [[Stage 3B - Fuel Damage and Native Pit Service]] for full source evidence.

## 5. Live vehicle working-field reference (retained findings, corrected pointer base)

These are A5-relative values only where the original instruction **actually uses A5**. The four independent contexts are `$31A` bytes each, ending after word `+$318`. The lower region includes a task stack, so it is not a general contiguous list of physics fields. **The complete original instruction traces for the new Stage 1C field relationships are on [[Live Race Memory and Vehicle Contexts]].**

| Offset | Width | Known use | Code evidence |
|---|---:|---|---|
| `+$000` | long pointer | Next scheduler task | `$CD0C..$CD12` |
| `+$004` | long pointer | Previous scheduler task | `$CD28..$CD34` |
| `+$008` | long pointer | Saved A7 task stack pointer | `$CD0C` |
| `+$00C..+$208` | stack region | Private coroutine stack, not permanent car data | `$CE28..$CE2E` |
| `+$20C` | long pointer | Shared A6-relative scheduling/tick object | `$C7FC..$C804` |
| `+$210` | word | Initial snapshot of shared object word (meaning pending) | `$C804` |
| `+$212` | word | Task scheduling value set from constructor D0 | `$CE18` |
| `+$214` | word | Requested allocation length `$031A` | `$CE1C`, `$CD18` |
| `+$216` | word | Projected screen X in pit detection | Race/pit runtime page |
| `+$218` | word | Projected screen Y / graphics perspective | `$AB24` |
| `+$21E` | word | Selected `$38` racing-car frame index | `$AB24`, from `$A728` |
| `+$244` | word, signed | Current acceleration/braking delta consumed by live-speed update | `$A8D8..$A8F2`, `$AA64` |
| `+$246` | word | Current forward speed, non-negative and bounded | `$AA54..$AA80`, `$AAB0` |
| `+$248` | word | Tyres-derived heading-error threshold (precise handling units open) | `$A850..$A878`, `$A410..$A440` |
| `+$24A` | word | Engine-derived startup reference (downstream physical role incomplete) | `$A260..$A274`, `$A670` |
| `+$24C` | word | Engine-derived current upper-speed reference; speed-update ceiling | `$A260..$A274`, `$AA54..$AA74` |
| `+$250` | long | Running world X, set from grid and updated each frame | `$A2D8`, `$AAD0` |
| `+$254` | long | Ground-clamped vertical displacement/height, initially zero | `$A2E8`, `$AAD8..$AAE2` |
| `+$258` | long | Running world Y, set from grid and updated each frame | `$A2E4`, `$AAD4` |
| `+$25C/+$260` | longs | Stored heading/speed-derived planar X/Y steps | `$AAB0..$AAC0`, `$B042..$B064` |
| `+$264/+$26C` | longs | Added, damped planar X/Y movement components | `$AAC4..$AB0C` |
| `+$268` | long | Signed vertical motion component applied to `+$254` | `$AAC8`, `$AAD8`, `$AB18` |
| `+$272` | byte | Driving heading used for movement and 32-way sprite rotation | `$AAB4`, `$AB24` |
| `+$274/+$276` | words | Heading/control references; physical meaning still open | `$A950..$A976`, `$A6E8` |
| `+$278` | word | Index `0..3` for player association on vehicle initialisation | `$A16C..$A19A` |
| `+$2DE/+$2DF/+$2E1` | bytes | Bitwise state/flags; pickup/recovery/control consumers, incomplete bit semantics | `$A340..$A45C`, `$AB10` |
| `+$2E0/+$2E2` | words | Sampled input/control word and prior sample, via `player+$20` | `$A388..$A398`, `$A898..$A914` |
| `+$2E6` | long | Selected `A6`-relative **player record pointer** | `$A194`, `$A260` |
| `+$2EA` | long | Selected per-car `$16`-byte pit record pointer | `$A21A..$A226`; `$A55E..$A59E` |
| `+$2EE/+$2F6` | long pointers | Competing route data pointers established at initial selection, later swap | `$A1C0..$A1D4`, `$AE10..$AE46` |
| `+$2F2` | pointer | Active 12-byte route descriptor | `$A1BA` route setup; lap helper |
| `+$2FC` | long pointer | Current six-byte waypoint record | `$A1D0`; `$A494..$A4C8` |
| `+$300` | long pointer | Associated linked waypoint/target pointer | `$A1D8`, `$A468..$A488` |
| `+$304/+$308/+$30C` | longs | Three other live car-context pointers | `$9D8E..$9DE4` |
| `+$316` | byte | Previous waypoint progress/sequence | `$A494..$A4C8` |
| `+$318` | word | Lap count | `$A4CC..$A4E6` |

**Correction:** The previously listed “`A5+$6C` = world-Y” is removed. The original code reads `MOVE.L $006C(A4),D0` with A4 pointing to this car's *player record*, not A5. `$A2C8..$A2E8` proves `player+$68/+6C` are local grid X/Y values later combined with the race origin. Do not treat the task's stack offset `+$6C` as a persistent position.

The four-wheel/tyre-contact structures and the alternate `$38` 40-frame car-state ranges remain genuine open car-behaviour work, not gaps in the known `Disk.1` resource mapping. Normal car rendering retains the settled heading selection at `$AB24`:

```text
rotation = ((vehicle+$272.b + 4) & $FF) >> 3
frame = 40 + rotation
if vehicle+$218.w >= $38: frame += 112
if vehicle+$218.w >= $7E: frame += 112
vehicle+$21E.w = frame
```

The race/pit structures must remain distinct: `race+$32` points to four pit records, and the selected car's `+$2EA` points to its `$16`-byte pit entry. Route descriptors are independent `$0C`-byte race substructures, while waypoint data are the established six-byte complemented records.

## 6. Field classification, evidence standard and subsequent bounded passes

**Settled prior to Stage 1A:** four contiguous player records and exact `$124` stride; 44-byte lookup's exact address; `player+$16/+$1B` fields; eight 22-byte descriptor slots; current amount, price, increment, ordinal and known initial values; shop cash `player+$4C`; menu and vehicle association pointers; first direct Engine-upgrade-to-car setup consumer.

**Newly settled in Stage 1A:** four separate heap-allocated `$31A` car-task contexts, no contiguous stride; four A6 pointer-slot locations and four code entry points; `$C776/$CDC8/$B8A8` allocation path; A5 selection by linked coroutine switch `$CD0C`; `+$000/+004/+008` scheduler fields; `+$214` size; `+$304/+308/+30C` opponent-link relationships; correction of mistaken A5 `+$6C` reading. See [[Live Race Memory and Vehicle Contexts]].

**Still unknown:** whether a separate 44-entry static driver-stat table exists; detailed semantics of other player fields; auxiliary upgrade slots `$F8/$10E`; descriptor tuning payload; detailed collision/surface/fuel/turbo/damage physics beyond the confirmed Stage 1C core-motion map; alternate `$38` sprite-state groups; and exact race-exit teardown for the four heap tasks. Stage 1A/1B ownership and heap registration are already resolved. Those belong in [[Further Investigation]] and later Stage 1B/1C/2 passes, not in an unbounded continuation of Stage 1A.


**Stage 1C core vehicle-field result:** `+$244` controls acceleration/braking, `+$246` is live speed, `+$24C` is the current ceiling; `+$250/+$254/+$258` are world X/vertical/Y, `+$25C/+$260` the direct heading-derived planar steps, `+$264/+$26C` additional damped X/Y terms, and `+$268` vertical motion. `$B042` is the original speed/heading lookup-and-scale helper. The detailed source proof, register effects and limitations are on [[Live Race Memory and Vehicle Contexts]] (Stage 1C).
