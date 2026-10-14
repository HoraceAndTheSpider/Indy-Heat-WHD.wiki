# Stage 3B — Fuel operand, pit-approach gate and integration-input audit

**13 October 2026 | Source research only | No executable produced.** The owner-tested runtime baseline is **Pass 57** (all reported checks passed; numeric `$RC` not supplied). **Pass 58 is a candidate**, awaiting the owner’s Amiga test. Source work here does not establish gameplay acceptance, and nothing in GitHub or Dropbox was modified.

## Scope and existing authority

The current Dropbox Wiki already settles `race+$2C/$2E/$30` pit geometry, `race+$60` approach Y, service record format, `car+$2DE` pit flags, fuel `car+$2E4`, damage `car+$2D2`, `$06/$07/$09/$0A` effect resource identities, the `$C780/$C790` event-task interface and pit-service/release dependencies. Those findings are **reused, not re-extracted**. The previous research page is [[Stage 3B - Native Pit Pickup, Service Exit and Graphics Effect Source Map]]. The current original source reference is the complete Pass 58 ZIP; this package contains narrowly selected **raw retail fixtures** for reproducibility, not a new running engine.

This pass resolves **two specific source interpretations** that materially affect future testing and integration: the fuel-consumption operand, and the X-edge comparison for the original automatic pit approach. It also turns the accepted/unaccepted source boundary into a reproducible test contract, so a successful output message is not mistaken for native service or full retail timing.

## 1. Fuel use depends on the signed commanded speed delta (`car+$244`), not simply live forward speed (`+$246`)

The exact unmodified original instructions at `$A7D2..$A7ED` (see `evidence/Original_A7D2_A82A.bin`) are:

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

### Why this affects performance comparisons

The accepted P56 damage cap path and P57 fuel slowdown are different mechanics. Because throttle command and MPG upgrades affect the fuel reserve, comparing “slow” and “medium” surfaces after arbitrary driving time also mixes **dissimilar fuel/damage states**. Save `car+$244/+$246/+$24A/+$24C/+$2D2/+$2E4/+$310`, `player+$CC/+$E2`, the actual number of native engine calls and task cadence at snapshots. Do not tune speed multipliers or friction to correct an unmeasured input/state difference.

The current Pass 58 host seeds `$A1FC` live damage/fuel state and runs `$A262` engine-cap arithmetic but **does not execute the full retail player-upgrade setup sequence**. Retail shop/startup documentation records value 1 for standard upgrade amounts; the live host should separately log the *actual* bytes it supplies (especially `player+$CC/$E2`) instead of assuming those retail menu inputs are present. `car+$24C` should be derived from `($E2+$000C)×16` by the original instructions; if the associated amount is 0 then this yields `$00C0`, while amount 1 yields `$00D0` — neither result alone establishes the observed “late-game speed” sensation. Native call rate, lap/AI inputs and other missing interactions remain possible contributors.

## 2. Original CPU pit approach accepts the horizontal half-width edge (`<=`), not strict `<`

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

### Exact, deterministic pit-approach edge vectors

With **Illinois** `race+$2C=160` and half-width `race+$30=78` (already settled in Wiki), and with both request bit 7 and Y-band bit 1 **true**:

| Projected X | Signed delta | Absolute delta | Source `$A3CC BGT` | Consequence |
|---:|---:|---:|---|---|
| 81 | -79 | 79 | branch | ordinary-route fallback |
| 82 | -78 | 78 | **not taken** | service approach eligible |
| 160 | 0 | 0 | not taken | service approach eligible |
| 238 | +78 | 78 | **not taken** | service approach eligible |
| 239 | +79 | 79 | branch | ordinary-route fallback |

These vectors isolate the **X condition only**, not automatic pit pickup or service. If request/Y-band flags are absent, the branch never reaches this comparison. Nor does a route-target selection establish the downstream `<$0100` speed and `<3` world-X service commitment.

## 3. User-tested, candidate-only and source-only distinctions

| Layer | Status as of this page | Safe assertion | Still unsafe |
|---|---|---|---|
| P57 | User reported a complete PASS diagnostic set and progressive slowdown; numerical RC not in posted log | Fuel reserve/condition visibly changes and cars slow | Correct original warning/exit; retail fuel parity |
| P58 | Complete code/ZIP built; not yet user-run | Source includes original `$6E38..$6E4D` RNG and retained consumption law | Runtime PASS/RC/visual fuel variation |
| Future pit | Retail source/wikis document `$A36E→$A53E→$A640→$A6D6`, service effects and exit timer | Concrete integration seam mapped | Actual departure after servicing in standalone |
| Future effects | Retail source identifies event-emitter/descriptor pairs and `$244` event allocation | Code-proven producer identities | Actual animations, event scheduling, visual correctness |

The acknowledged limit of the current P58 test is **the host boundary**: the committed-car path in `TaskRound` is diverted to `HostAdvanceCommittedPitBox` before normal car stepping, and `HostReleaseCommittedPit` requires an extra `P` press, clears bit 2/7 and sets `$2FA=$0190`. Retail `$A6D6` sets `$00C8`, and native `$A640` repair/crew/return path is not integrated. Treat these as well-defined missing dependencies, not as a cue to invent a pit teleport or use a custom acceleration coefficient.

## 4. Original event task family remains an execution-dependency problem

The earlier verified event mapping is preserved: `$ACA8→$B4A0→$06` collision debris; `$AFA4→$B4F0→$09` rough-surface spray; `$A99E→$B520→$07` turbo smoke; `$AC44→$B3EA→$0A` fire; `$A640→$B1A8→$05` pit crew; shared warning `$ACE4→$B33E→$08` attendant. Resource `$0B/$0C` and alternative `$38` frames still need exact event/selector closure. For each emitter, first establish task creation, owner pointer, scheduling and retirement before enabling rendering. The authentic task is **`$244` bytes**, not a synchronous call into the car's `$31A`-byte working context.

Pass 58's low-fuel warning stub is particularly consequential: merely integrating `$ACE4` without its `$C780` allocation/event/owner path would cause the wrong gameplay transitions and would falsely imply that a PIT NOW visual event was integrated. Its flags, player status and event lifetime must be traced together.

## 5. Next evidence-first implementation steps

The priority is to **observe** complete native state changes without modifying physics. A targeted P59 diagnostic should record only the relevant original fields before and after `$A7D2` on each of four cars, preserve signed command and current speed as separate values, and capture the A3A2 X-edge input including bit-7/bit-1 gates. The next step can safely integrate `$ACE4` *only after* a valid bounded `$C780` event admission/retirement bridge exists. Then continue toward a real service call from `$A36E→$A53E` at arrival, native `$A640` refuelling/repair and `$A6D6` exit with `$00C8` timer, followed by retained Route-A/B reacquisition.

Full acceptance requires demonstrating **(a)** fuel warning/request, **(b)** approach, **(c)** final low-speed pickup, **(d)** incremental service refill/repair, **(e)** flag/timer release, **(f)** route target reacquisition and **(g)** physical departure. Each needs an independent positive condition and a non-fatal “not observed” status when a test scenario does not exercise it. A single `PIT PASS` message would hide the current missing steps.

No external stopwatch or guessed physics parameters should determine progress: source-derived input state, explicit coroutine cadence and observed car record mutations are the required proofs.

## Provenance and reproducibility

- Original code fixtures are copied unchanged from the current P58 package (main `$A3A2`, `$A7D2`, `$A82A`, `$A1FC`, `$6E38`) and the immediately preceding source research (`$A9D2`, `$C780`). They are raw retail instruction bytes, not generated software behaviour.
- `evidence/SOURCE_MANIFEST.csv` lists start-inclusive/end-exclusive runtime addresses, sizes and SHA256s; `tests/verify_source_invariants.py` asserts decisive opcodes and can optionally compare them to an on-disk P58 candidate archive.
- `tests/FUEL_PIT_TEST_VECTORS.csv` contains pure reference input/output values for small normal-range operands. These are **not** user Amiga results or substitutes for original 68000 instructions.
- The existing Wiki stays authoritative. Correct the one X inequality with `wiki-merge/Race, Car and Pit Runtime Structures - fix X boundary.md`; add the new MPG operand clarification without overwriting the established player/track knowledge.

**Research gate:** no new Amiga code, no edit to Pass 58, no Dropbox/GitHub writes, no Amiga acceptance asserted.
