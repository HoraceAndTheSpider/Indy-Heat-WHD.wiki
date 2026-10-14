# Stage 3B - CPU Route Steering and Difficulty

> **Consolidated complete Wiki reference (13 October 2026), current pass-status supplement (14 October 2026).** This page incorporates the complete research findings below. Its component sections were originally produced during the Pass 58 research preparation period. These are source-level preparation notes; they do not confer Amiga acceptance on untested routines. Treat the latest accepted original engine candidate as Pass 58 (`RC=0`).


> **Pass 58 acceptance update:** the owner subsequently reported `RC=0` on 13 October 2026. Earlier sections reproduced verbatim from source-only research may mention an initially pending P58 run; such provisional status is now superseded by the accepted target report.

## 14 October 2026 implementation status (latest)

Pass 59 CPU mode and AEBA source was **accepted on Amiga** (`RC=0`) but no natural preferred-route switch was seen. Pass 60 was subsequently **accepted** (`RC=0`), with native pit refill and release exercised. **Pass 61 is accepted on Amiga (`RC=0`)**: A43E Turbo bit 0 is no longer masked from the A8A0 input consumer; original A99E stock/cap/timer instructions now run with a bounded C780 event child admission, and 2 Turbo stock is explicitly a **host fixture input** rather than claimed native player initialisation. Native A98C maintenance, C790 event lifecycle, graphics and audio remain open. See [[Stage 3B Pass 61 - Native Turbo and Automatic Pit Warning]]. The Pass 58 descriptions below are historic baseline comparisons, not current implementation-status claims.

## Navigation and source status

- The original executable address space refers to the decompressed `Disk.1` runtime image; code/data offsets are original retail locations, not fixed final standalone module addresses.
- Do not reproduce external service functions by guesswork; retain original code and verify native register/flag effects when integrated.
- Canonical pre-existing game-data pages remain the comprehensive background references; this consolidation is the direct documentation home for post-P58 extraction findings.
- A section labelled *research-only* is not a passed host runtime test.

## Consolidated findings


### Stage 3B - CPU Route Preference and Opponent Pace Source Analysis

**Research date:** 13 October 2026. **Status:** original 68000 source investigation and host-gap audit; NO new Amiga executable. Pass 58 was subsequently **accepted on Amiga on 13 October 2026 with `RC=0`**. The research period itself produced no new executable; its unexercised RNG/pit/cap paths remain unproved.

### Scope, authority and not-researched-again items

Read the current `Waypoint, AI and Car Behaviour`, `Live Race Memory and Vehicle Contexts`, `Race, Car and Pit Runtime Structures`, `Player, Driver and Car Data Structures` and Stage 3B Pass 58 assembly. The six-byte complemented waypoint format, three route descriptors, 16.16 motion, tyre/engine upgrade laws, per-car heap contexts, original starting A/B XOR polarity, route-C pit relevance and ordinary A4FE/B0C0 nearest-node finder were **already established**. This pass does not redo those findings, decode another disc resource, change the editor or invent an AI algorithm.

Original address convention: retail image decompressed from `whdload/data/Disk.1`; retail runtime address = image offset + `$1000`. Original byte extracts and SHA256s appear below in this Wiki page; source is the original main image. The latest available standalone comparison is `Stage_3b_Pass58_RetailFuelAndRandomReturn/tests/Stage_3b_Pass58.s`, NOT a presumed full retail runtime. Existing wiki references are used as the starting point, not proof that every original call is in the standalone build.

### 1. NEW: original opponent route-conflict response is an A/B candidate swap

#### Exact original `$AEBA–$AEC9`, 16 bytes

```asm
; Entry at original $AEBA.  A5 = active original car task.
MOVE.L  $02EE(A5),D0
MOVE.L  $02F6(A5),$02EE(A5)
MOVE.L  D0,$02F6(A5)
RTS
```

Machine bytes: `20 2D 02 EE 2B 6D 02 F6 02 EE 2B 40 02 F6 4E 75`. Both fields contain *route descriptor pointers* (the initial A and B candidates), not a waypoint byte, a numerical steering force, a new third route, or a random choice. Original `$A1B6–$A1DF` had already established their initial candidates via `player+$6C` XOR `race+$6C`. `$AEBA` **reverses preference after start**, without changing the circuit's actual route data.

#### Original caller `$A43E–$A491`: precisely what triggers the swap

The CPU post-steering section checks (source bytes in the embedded original-source excerpt **Original_A43E_A492.bin** below):

1. It decrements `car+$312` and, at expiry, checks the high bit of `car+$2FC` waypoint `+2.b`. If that original AI Turbo marker is set, it sets `car+$2E1` bit 0 and calls `$A4E8` to reseed the cooldown. This is NOT a free-standing difficulty variable.
2. It checks `car+$2D8.w`. **When nonzero it decrements that timer and skips the opponent-conflict branch.** When zero it proceeds to the comparison.
3. It calculates `A1 = car+$300.l + (signed word at waypoint+$4)`, i.e. the **linked successor of this car's next waypoint**. It compares this **pointer address**, not waypoint X/Y or distance, with each other car's target pointer `opponent+$300.l`, from the three opponent links `car+$304/+$308/+$30C`.
4. If any of those pointers is equal, `$A48E BSR.W $AEBA` swaps `car+$2EE` and `car+$2F6`. The branch then continues to the already-established `$A492` progress/lap update.

**Precision matters:** this is *not* a general proximity algorithm and not a car-to-car collision response; it is a waypoint-graph conflict test. It can operate at a shared/rejoining address on A/B tracks if pointer identity matches. Distinct-but-coincident coordinate records do not pass the pointer comparison. The `+$2D8` gate means that even an identical target conflict should not swap on every tick.

#### Route switch versus waypoint retarget

Original `$A3A2` takes the preferred A/B descriptor from `car+$2EE` except when original pit-request state selects C. `$A4FE` immediately stores the selected descriptor to `car+$2F2`, but **only reacquires nearest `car+$2FC` and `car+$300` when `(A6+$18EC & 3) == car+$278`**. A freshly swapped preference can therefore be followed by a delayed waypoint retarget; reporting only `car+$2F2` changes is insufficient proof of completed rerouting. Do not force an extra host retarget on the swap frame to hide this original phase relationship.

**Current Pass 58 gap:** its `Original_A43E_PostSteeringProgression` calls `Host_AEBA_OpponentBoundary` instead of `$AEBA`; that host function **only increments** `visualOpponentBoundaryHits` and returns. Consequently a successful P58 CPU/route diagnostic does NOT demonstrate this retail A/B conflict-avoidance behaviour. The real 16-byte routine requires no invented maths or effect backend and is a strong small later integration candidate.

### 2. NEW: per-car AI Turbo cooldowns are unequal, yellow receives the shortest

Original `$A4E8–$A4FD` seeds `car+$312.w` from a four-word indexed table using `car+$278.w × 2`, with the following byte-exact original words:

| Original car index `+$278` | Standalone colour association | Initial/reset `+$312` | Decimal |
|---:|---|---:|---:|
| 0 | red | `$0190` | 400 |
| 1 | white | `$017C` | 380 |
| **2** | **yellow (CPU record)** | **`$0154`** | **340** |
| 3 | blue | `$0168` | 360 |

`$A43E–$A45B` connects this countdown to the confirmed route-local AI Turbo marker (high bit of waypoint `+2.b`), and the original generated input sets a turbo request bit consumed downstream. In a controlled scenario with equivalent markers, turbo supply and ticks, a smaller cooldown **may** allow more frequent boost opportunities. The yellow interval is 15% shorter than red's; the theoretical opportunity-rate ratio is 400/340 ≈ 1.176, *not* a proven 17.6% improvement in race speed. A race without qualifying turbo marker encounters, or with no available turbo stock, need not show this difference.

This is **direct evidence of a car-index-dependent AI behavioural parameter** and is relevant to the observation that yellow is often the strongest opponent. It does **not** establish a universal “difficulty” setting, intrinsic yellow top-speed advantage, better steering coefficients or unconditional yellow wins. Yellow's fixed CPU identity is independently visible in original player initialisation (`"CPU"` record at `A6+$3EFE`) and in the current Pass 58 car-index-2 association. Other cars may switch between player and computer mode.

**No evidence was found in this *bounded* trace for an explicit global AI difficulty word.** Wider difficulty/handicap mechanics may involve upgrade progression, CPU control mode, tyre thresholds, route topology, turbo availability or other routines; none is automatically a single slider.

### 3. NEW host discrepancy: original non-generated input bypasses the CPU-specific post-steering branch

The byte-exact `$A382–$A3A1` route dispatch tests bit 0 of `car+$2DE`:

```asm
BTST    #0,$02DE(A5)
BNE.S   $A3A2                    ; internally generated CPU control
MOVEA.L $02E6(A5),A4            ; other mode: player record
MOVEA.L $0020(A4),A0            ; pointer to input word
MOVE.W  (A0),$02E0(A5)
MOVEA.L $02EE(A5),A0
BSR.W   $A4FE                    ; ordinary route reacquisition
BRA.W   $A492                    ; goes DIRECTLY to progress/lap helper
```

This sampled-input branch **does not pass through** `$A412` steering and `$A43E` Turbo/conflict branch on this pass. Yet the current Pass 58 host's manual-red branch calls `Original_A43E_PostSteeringProgression` explicitly after `$A4FE`. That is a **host-scheduling adaptation differing from the original branch**, not proof of a retail need to call CPU avoidance for a human car.

Future parity work should execute the *proper branch for each player mode*, or at minimum document the extra host call if retained for bounded diagnostics. Never remove it silently from an owner-accepted baseline; test the distinct behaviour separately.

### 4. NEW missing setup: original `+$2D8` start gate prevents instant conflict flips

Retail original car construction at `$A23C–$A241` includes:

```asm
MOVE.W  #$00C8,$02D8(A5)       ; 200 initial task-local ticks
```

Pass 58 host live initialisation calls only original `$A1FC–$A21F` state seed, which stops **before** `$A23C`. The host live routine doesn't independently seed `+$2D8`, and it begins with zero-cleared task buffers. A direct current-P58 search finds only the **later reader/decrementer** of `+$2D8` in `Original_A43E_PostSteeringProgression`; no original constructor write. Thus adding `$AEBA` alone to today's build risks introducing conflict switching *immediately* where retail deliberately waits out the initial 200-count guard. Extract that six-byte retail seed (or the surrounding exact constructor slice) before enabling native swapping.

A timer is not 'AI difficulty' merely because it affects AI behaviour. The initial gate and later cooldowns belong to distinct fields: `+$2D8` gates opponent conflict checks; `+$312` is the car-indexed Turbo opportunity timer.

### 5. Original pit and finish exceptions, revisited only where they constrain A/B switching

At `$A3A2–$A411`, pit-demand bit 7 of `car+$2DE` can select Route C (`race+$18`) rather than the preferred `+$2EE` A/B candidate. During pickup (bit 1 plus horizontal band), the code can instead steer at the selected pit service X and the race's approach Y. `player+$26.w == $000D` blocks the normal Route C selection in this part of the routine; `$AA1C` handles this value in the race-finish/lap-status logic. It must not be conflated with per-car difficulty.

This is not re-investigation of the already documented pickup rectangle, speed limit, pit exit or Route C topology. The NEW integration point is: when the `$AEBA` A/B preference has been swapped, later pit selection to C **must not destroy the two stored A/B candidates**. After service/release, route admission can again draw from the current `$2EE`, which may no longer equal its initial polarity. A host rule that resets A/B from the initial race polarity on each pit exit could erase genuine AI decisions.

### 6. Practical standalone / retail parity boundary for subsequent passes

The current P58 engine uses genuine `$A3A2/$A4FE/$B0C0` CPU direction/target code and the extracted `$A43E` post-steering section, but these **do not yet imply full native original car scheduling**:

| Seam | Original | Pass 58 host / risk |
|---|---|---|
| A/B conflict | `$A48E → $AEBA` swaps 2 candidate pointers | Host counter only; no swap |
| Conflict gate | `$A23C` initialises `+$2D8=$00C8` | Not seeded by P58's bounded `$A1FC` constructor slice |
| CPU-vs-input branch | `$A382` dispatch, input branch goes directly `$A492` | Manual red unconditionally calls extracted `$A43E` too |
| Preference versus live route | `+$2EE/+$2F6` candidates, `+$2F2` active | Diagnostics can confuse candidate change with full retarget |
| Retarget phase | `$A4FE` nearest node gated by `($18EC & 3)==+$278` | Host advances `$18EC` per four-task live tick; exact retail timebase parity not established |
| Three opponent links | `+$304/+$308/+$30C` must reference valid tasks and target pointers | Four contexts allocated and linked, but test for actual shared-address waypoint conflict before concluding the path runs |
| Turbo cadence | `$A4E8` distinct timers, `$A43E` signed marker | Extracted; must account for host input adaptation / boost stock to interpret performance |
| Route C during pit | bit7 service state and `player+$26` exception | P signal currently host-injected for yellow; genuine automatic demand and full pit departure still incomplete |

**No change to collision physics, car speed or editor route graph is required** to prepare these operations. Extract the original opcode routines and preserve the existing field/state contract.

### 7. Later focused test contract (no Amiga needed now)

See the embedded **AI_ROUTE_TEST_MATRIX.csv** table below for executable-pass *requirements*, not synthetic 'expected gameplay' predictions. The next actual runtime candidate should first seed the original `+$2D8`, restore the exact `$AEBA` instructions and separately record `+$2EE`, `+$2F6`, `+$2F2`, `+$2FC`, `+$300`, `+$2D8`, `+$312` and the caller's relevant opponent pointers. Use deliberately source-valid graph aliases to make equality deterministically reachable rather than waiting indefinitely for a natural car overlap. The native routine must be called only from the existing `$A48E` gate; **no random A/B coin flip**.

Suggested acceptance ladder:

1. **Bounded preflight:** with two distinct original descriptor pointers, invoke `$AEBA` and prove an exact reciprocal swap, no other car-field changes; then demonstrate `$A43E` no-swap when `+$2D8>0` and swap for equal next-waypoint pointer when `+$2D8==0`.
2. **Four-car live race:** native conflict event, then observe candidate change and independently later *active descriptor/next waypoint* re-acquisition; compare across all four car indices and both starting polarities.
3. **CPU pace parity:** same route graph, upgrades, turbo inventory, driver-mode flag and initial conditions; verify `$312` intervals and boost event requests for indices 0..3. Do not compare lap wins as an isolated test of a timer.
4. **Pit interruption:** ensure C route while requested, original release, prior A/B preference retained, and full subsequent nearest-node targeting. A/B descriptor snapshot before and after pit is essential.
5. **Manual parity:** verify original input branch does not secretly acquire the CPU-only A43E path through a host extra call. Optional legacy comparison under a separate diagnostic variant.

**Unresolved:** whether other original formulas make yellow harder (e.g. dynamic upgrades, decision latency, input mode, speed) and whether the tested four-car original schedule matches retail timebase. Keep these on the sole `Further Investigation` page, not duplicate backlogs.


### Stage 3B - CPU Throttle, Turbo Availability and Yellow Pace - Research 2

**Research:** 13 October 2026. **Mode:** reference/source preparation only; **no new executable or Amiga result**. Pass 58 was subsequently accepted on Amiga with RC=0. New facts were checked against the original main-game executable decrunched from `Disk.1`, the *existing* Pass 58 complete source and original Illinois fixture. Addresses are original retail CPU/runtime addresses (`main-image offset + $1000`). Exact source excerpts are in `evidence/`, with a hash/address manifest.

**Prior work not repeated:** six-byte waypoint encoding, route-record aliasing, original CPU direction table, `A/B` preference swap at `$AEBA`, `$2D8` opening delay, distinct `$A4E8` Turbo cadence per car, and general race/vehicle structure are settled on `[[Waypoint, AI and Car Behaviour]]`, `[[Live Race Memory and Vehicle Contexts]]` and the preceding `Stage 3B - CPU Route Preference and Opponent Pace Source Analysis` research pass. This page answers new questions: how a generated CPU vehicle behaves differently at bends; whether Pass 58 actually carries its boost requests; whether the original yellow car and the standalone demo initially see the same routes; and what the original player initialiser **actually** writes to upgrade descriptors.

### 1. New: original CPU cars tolerate 50% more heading error before suppressing acceleration

Retail `$A854–$A87D` reads the **current Tyres amount** at `player+$A0.w`, calculates an A5 per-car steering threshold, and writes it to `car+$248.w`:

```text
baseThreshold = $0280 + 40 * player[+$A0].w
if car[+$2DE] bit 0 is set:
    threshold = floor(3 * baseThreshold / 2)   ; positive values, 68000 word arithmetic
else:
    threshold = baseThreshold
car[+$248].w = threshold
```

The actual opcodes are `ASL.W #3`, `ASL.W #2`, `ADD.W`, `ADDI.W #$0280`, `BTST #0,$2DE`, and in the special mode `D1=D0; ADD.W D0,D0; ADD.W D1,D0; LSR.W #1`. This is an **original CPU-mode handling difference**, not a host-made difficulty knob. General signed 16-bit overflow semantics should be retained for any extreme injected upgrade values; the decimal examples below are for small positive values, without overflow.

| Current Tyres amount | Bit 0 clear: ordinary/sampled mode | Bit 0 set: internally generated mode |
|---:|---:|---:|
| 0 | `$0280` = 640 | `$03C0` = 960 |
| 1 | `$02A8` = 680 | `$03FC` = 1020 |
| 5 | `$0348` = 840 | `$04EC` = 1260 |

At `$A412–$A43D`, the original generated-driver steering routine forms a signed difference between target heading and `car+$272`, records relative turn bits 1 or 3 in the **low byte** `car+$2E1`, takes absolute error, shifts right twice and compares with `car+$248`. If the scaled error **exceeds** the threshold, it clears bit 7 of `car+$2E1` — the positive-drive demand. The ordinary `$A8A0` control profile then provides `+$0005` acceleration when bit 7 is set and a negative brake/coast command when it is not. The computed threshold therefore controls **how sharply the generated CPU can turn while maintaining acceleration**; it does not directly change tyre grip, top speed or geometric steering angle by itself.

The bit-0 distinction originates in the original constructor near `$A1E8`: when the associated player `+$5F.b` is zero, retail `BSET #0,car+$2DE` selects the internally generated CPU state. It is not valid to claim that only the yellow car can ever benefit: another car in true CPU mode can take the same branch. The yellow `CPU` player is special as an original named/fixed record, but this threshold is **mode-dependent, not hard-coded to car index 2**.

**Pass 58 integration gap:** `HostAdmitOneLiveRoute` runs `clr.b $2DE(a5)` for every live car. Its separate host dispatch still runs generated CPU navigation for all cars; however, `$A854` sees bit 0 **clear**, thus using the smaller sampled-input threshold even for those host-generated opponents. A successful Pass 58 AI navigation test cannot establish faithful native generated-CPU turn-speed behaviour. Restoring this bit must be coordinated with the original `$A382/$A87E` control branches and pit bits, not blindly setting it in every context.

### 2. New: why Pass 58 cannot yet demonstrate yellow's Turbo advantage

The preceding research established the original Turbo marker in waypoint `+2.b` bit 7 and the car-index cooldown table: red 400, white 380, **yellow 340**, blue 360 ticks/updates *of the corresponding routine*. This round follows that intent to its ultimate boost consumer.

**Retail original chain:**

1. `$A43E–$A45D`: when `car+$312` expires at an appropriate high-bit-marked waypoint, `BSET #0,car+$2E1` requests Turbo and reseeds `$312` through the `$A4E8` per-car table.
2. On a big-endian 68000, `car+$2E1` is the **low byte of `car+$2E0.w`**, the current input word read by the `$A8A0` profile. No invented mailbox translation is required by the retail generated state.
3. `$A8A0`: requires positive `player+$34.w` stock, bit 7 drive, **rising edge of bit 0** compared with `car+$2E2.w` previous input, and the running-state gate; then calls original `$A99E`.
4. `$A99E–$A9D1` (newly isolated for this pass) initiates an original visual/audio event, sets `car+$314.w=$000A`, `car+$24C.w=$0190` (400, temporary boost speed ceiling), `car+$310.w=$002D` (45, boost timer), then **subtracts one from `player+$34.w`**. This proves a finite Turbo stock separate from the Turbo purchase descriptor `player+$74`.
5. `$A98C` and its original downstream path subsequently manage the active timer and acceleration command. The precise resumed timer/render/audio interleaving is **not** established merely by extracting `$A99E`.

**Pass 58 has two separate seams, both blocking real boosted racing:**

- The generated-CPU host adapter performs `move.b $2E1(a5),d0; andi.w #$008A,d0; move.w d0,(a0)` to populate its input mailbox. `$008A` keeps bits 7/3/1 but **discards bit 0**. Therefore even when the original high-bit waypoint marker generates a Turbo request, the host-sampled current input no longer contains that request.
- The original `$A8A0/$A916` Turbo-call destination `$A99E`, and `$A98C` live boost maintenance, are not integrated. They currently call `UnsupportedGameService` in the diagnostic harness. Even preserving bit 0 would not give retail Turbo without restoring their effects.

**Consequence:** the yellow 340 cooldown is a genuine retail potential advantage, but **it has no corresponding real Turbo performance advantage in the current Pass 58 live race**. Previous statements comparing standalone yellow pace with retail cannot use the cooldown as an explanation until this seam is restored. Likewise, do not force an AI Turbo event merely because a marker is present: the stock, rising-edge and other input gates matter.

### 3. New: original Illinois main-route Turbo-marker exposure is quite different on A versus B

Using the **existing** source-verified `Illinois_routes_stored.bin` (828 bytes; NOT re-extracted route encodings), traverse each route from its first decoded record following its original signed relative link until the first repeated pointer. Do not count physically appended branch records merely because they occupy a contiguous range. Results for the **main cycle**:

| Illinois route | Main cycle linked records | Bit-7 Turbo markers on main cycle |
|---|---:|---:|
| Route A | 34 | **24** |
| Route B | 34 | **14** |
| Route C | 37 unique before entering a downstream loop | **10** on that unique walk |

The complete visited record order, progress values and markers are embedded below as a Wiki table, so no temporary fixture directory is required. For A and B the graph returns to the first record after 34 links. This is a **track-data/opportunity** difference, not a race result. Marker count does not equal number of Turbo uses: boost requires the `$312` timer, current stock, input rising edge, sufficiently frequent visits and eligibility at the moment the timer expires. Route C is not a normal alternative lane and its 10 should not be treated as an ordinary lap comparison.

### 4. New: original CPU/yellow starts on B on Illinois; Pass 58 demonstration starts it on A

Retail constructor `$A1B6–$A1DF` chooses preferred A/B by comparing the **sign of `player+$6C.l XOR race+$6C.l`**. The original Illinois race record stores `$FFFFFFFF` at `race+$6C.l` (negative polarity). Source-verified original player setup writes:

| Retail player record | Original setup | Initial `player+$6C.l` | Illinois first A/B preference |
|---|---:|---:|---|
| HAM — red | `$9E56` | `$FFFDE000` (negative) | A |
| NOZ — blue | `$9EB8` | `$00022000` (positive) | B |
| LIZ — white | `$9F1A` | `$FFFDE000` (negative) | A |
| CPU — yellow | `$9F58` | `$00022000` (positive) | **B** |

Source offsets are from the known original retail player initialiser, *not* an inference from screen colour alone. The default named/player identity is already mapped in the Wiki.

**Pass 58 does something different on purpose for its visual test:** `HostInitialiseLiveRouteAdmittance` places yellow at world Y `$FFE30000` (negative) and `HostAdmitOneLiveRoute` then copies that Y into `player+$6C` *before* running the genuine `$A1B6` A/B chooser. Against the negative Illinois polarity this puts yellow on **A** instead of its original default **B**. Its subsequent initial target, route marker exposure and relative performance are therefore not the original yellow/CPU starting scenario. This is a documented host test-fixture adaptation, not a game bug. It should be neutralised only in a separate input-parity test, preserving the accepted visual harness in the meantime.

This is a caution against treating yellow's shorter Turbo timer as the entire explanation for stronger retail lap pace. In the stock Illinois start its preferred B main cycle has **fewer** Turbo markers than A, while its native generated-control threshold can be larger. All these independent factors need simultaneous parity before ranking difficulty.

### 5. Correction: original descriptor increment is **not** the initial upgrade amount

The original `$9FF0–$A013` player initialiser includes:

```asm
MOVE.W #$000A,player+$78   ; +4 of Turbos descriptor $74: increment 10
MOVEQ   #1,D0
MOVE.W  D0,player+$8E      ; +4 of Brakes descriptor $8A
MOVE.W  D0,player+$A4      ; +4 of Tyres  descriptor $A0
MOVE.W  D0,player+$BA      ; +4 of Crew   descriptor $B6
MOVE.W  D0,player+$D0      ; +4 of MPG    descriptor $CC
MOVE.W  D0,player+$E6      ; +4 of Engine descriptor $E2
```

The authoritative `[[Player, Driver and Car Data Structures]]` record layout already distinguishes `+0.w` **current upgrade amount** from `+4.w` **per-purchase increment**. This research **corrects** the previous preparation claim that these original instructions set Brakes/Tyres/Crew/MPG/Engine starting *amounts* to one. **They set their purchase increments to one.** The initial current amount at `player+$8A/$A0/$B6/$CC/$E2` must be established independently from the complete player reset and race-start state; these instructions **alone do not establish a current upgrade amount of zero or one**. Therefore previous simple examples treating `(Engine amount=1)` as assured retail starting speed are conditional, not source-proven.

This prevents a false positive when diagnosing the user's observation that standalone starting vehicles feel overly quick. Record both `descriptor+0` and `descriptor+4` and the actual `$A262` engine-derived ceiling, together with the true scheduling rate. No artificial speed adjustment is recommended.

### 6. Result: no single source-proven 'yellow difficulty number' in these paths

The confirmed mechanisms are **separate**:

- **AI mode-dependent corner-throttle threshold:** `$A854`/`$A412`, ~1.5× tolerance when car status bit 0 is set (not unique to yellow).
- **Car-index Turbo cooldown:** `$A4E8`, shortest on index 2/yellow; depends on marker exposure, stock and executable Turbo-use path.
- **Starting route:** `$A1B6`, player grid Y relative to race polarity; not a hardcoded yellow advantage, and the current host changes it.
- **Physical route-marker opportunities:** original author-defined route data; A/B can be asymmetrical even on the same circuit.
- **Later upgrades/CPU shop:** previously documented weighting system for following events, not a newly identified direct AI skill scalar.

Nothing in this bounded routine set proves a separate global difficulty setting, a yellow-only straight-line top-speed multiplier, or a fixed steering precision modifier by car index. It would be incorrect to infer one from the timer alone. Other systems can still contribute; leave that as **one focused** unresolved item in `[[Further Investigation]]`, not a new parallel backlog.

### 7. Preparation for bounded future candidate passes (no tests required now)

1. **Input parity baseline:** snapshot per-car `player+$5F`, `car+$2DE` bit 0, Tyres `player+$A0`, actual `+$248`, current/previous controls `+$2E0/+$2E2`, and generated byte `+$2E1`. Keep original generated-vs-sampled branching and do not set bit 0 indiscriminately for human players.
2. **Turbo request closure:** follow `$A43E -> $2E1 bit0 -> $A8A0 current/previous word -> $A99E` in a bounded test with known Turbo inventory and mark one case of no stock, no rising edge and a genuine successful request. Integrate original duration/cap and explicit visual-event boundary separately. Never report complete Turbo from a standalone diagnostic counter alone.
3. **A/B conflict continuation:** the preceding pass already identified `$AEBA` and missing `$2D8` seed; preserve that finding. When enabled, inspect candidate `$2EE/$2F6`, active `$2F2`, nearest target `$300` **separately** and maintain retail timing gates.
4. **Route equivalence:** with original Illinois and original four player Y seeds, confirm yellow starts B; compare independent P58 visual test where yellow starts A. Do not change the owner-accepted visual positions without a separate target test.
5. **Upgrade/current amount and pace:** capture default descriptor **amount** and **increment** separately before and after retail initialization; check real `$24A/$24C` ceiling and total physics calls per elapsed retail-style tick. No subjective lap comparison until these inputs align.
6. **Quantitative AI performance, later:** measure heading-error suppression of bit7, stock-limited successful Turbo uses and route preference/retarget changes per car; compare like-for-like tyres, Turbo inventory, race clock and route path.

**Research confidence:** instruction/offset relationships and the host mask/flag mismatches are directly source-verified; marker counts and original-vs-host starting route are deterministic analyses of the original Illinois fixture. A hypothesis that these combine to make yellow consistently strongest remains **unproven** without retail-equivalent runtime inputs and actual Amiga execution. Do not build a difficulty slider or host AI substitute from this document.


### Stage 3B - CPU Steering Authority and Difficulty Interpretation - Research 3

**13 October 2026.** Source-only follow-up. This page **corrects and extends** `Stage 3B - CPU Throttle, Turbo Availability and Yellow Pace - Research 2`; it is not a new 68000 gameplay implementation. Pass 58 was subsequently accepted by the owner on 13 October 2026 with `RC=0`. It does not re-identify Turbo markers, frame banks, route A/B swaps or player records.

### 1. Significant correction: `car+$248` is BOTH turn-error tolerance and actual steering increment

The previous page source-proved the CPU multiplier at `$A854..$A87D` and connected it to the generated-control acceleration decision at `$A412..$A43D`. It inaccurately implied that this multiplier does **not** directly change steering angle. The complete original consumer at `$A8A0..$A915` shows that it **does**:

```asm
; from original $A8A0 control profile, after drive/coast processing
TST.B   $42A4(A6)          ; global steering-enabled gate
BEQ.S   done
MOVE.W  $0248(A5),D1      ; actual per-update signed turn step
BTST    #1,D0
BEQ.S   nextTurn
ADD.W   D1,$0272(A5)      ; positive direction command
nextTurn:
BTST    #3,D0
BEQ.S   done
SUB.W   D1,$0272(A5)      ; negative direction command
```

The **same** field `+$248.w`, produced from the Tyres upgrade and original mode flag, also controls the generated AI's decision to maintain positive drive on a bend. `$A412` scales the absolute target-versus-heading error right by two and compares it with `+$248` before potentially clearing generated throttle bit 7. Thus the CPU modifier has **two directly established consequences**:

1. The generated opponent can **continue accelerating through greater heading error** before the command clears positive throttle.
2. When steering commands are applied through original relative-control profile `$A8A0`, its **heading changes more per update** (higher turning authority).

Both follow **retail code**, not an invented difficulty algorithm. Neither directly changes the original engine-derived speed cap `car+$24C` or implies a different collision coefficient. Perceived agility and lap pace can nevertheless change substantially.

### 2. Source-checked magnitudes; don't mix step, error threshold, speed and wall-clock

The unchanged formula from `$A854` is `base = ($0280 + 40 × Tyres_current_amount) mod 65536`. When CPU-generated-mode bit 0 of `car+$2DE` is set, the original word operations form `(3×base) >> 1` (without a general unlimited-integer guarantee at extreme injected values).

The heading is a 16-bit wraparound angular accumulator. Original `$A412` forms a target from an 8-bit bearing `<<8`; `$A8A0` adds/subtracts `+$248` to `car+$272.w`. A full revolution therefore corresponds to `$10000` units. For typical low Tyres values without signed overflow:

| Tyres amount | Sampled-mode step (word units) | Generated-CPU step | Sampled per-update angular turn | CPU per-update angular turn | Approx. positive-throttle error limit |
|---:|---:|---:|---:|---:|---|
| 0 | 640 | 960 | 3.52° | 5.27° | sampled ≈14.1°, CPU ≈21.1° |
| 1 | 680 | 1020 | 3.74° | 5.60° | sampled ≈14.9°, CPU ≈22.4° |
| 5 | 840 | 1260 | 4.61° | 6.92° | sampled ≈18.5°, CPU ≈27.7° |

Angles use `360 × step / 65536`. Error limits are illustrative `(4 × +$248) × 360 / 65536` because `$A412` tests `(abs(error_word) >> 2)` and permits equality. Word quantisation makes these approximate thresholds. The table represents **per invocation of the original input/steering routine**, **not degrees per real-time video frame**: standalone host and retail schedules have not been proven to execute at identical cadence.

The original `$A8A0` global `$42A4` gate still applies. Its positive- and negative-turn bits are independently tested; if both are simultaneously set, the pair of word adds/subtracts cancels the net turn in that invocation. This should be observed, not 'fixed' by creating a new priority rule.

### 3. Why this matters to the yellow-car comparison

The earlier research established a **car-index-specific** Turbo opportunity timer (yellow car 2 has 340 vs red car 0's 400), and a **driver-mode-specific** 50% steering multiplier (not yellow-only). These are *different mechanisms*. The original yellow `CPU` record normally uses generated control; other cars in an eligible CPU mode can receive the same steering advantage. Therefore, yellow's observed retail pace does not establish a standalone yellow-only agility multiplier.

The latest Pass 58 source still forcibly clears every car's `+$2DE` mode byte before feeding generated controls, then sends those controls through an adapted mailbox and `$A8A0`. This means its generated opponents use the **smaller steering increment** in addition to the smaller cornering-throttle tolerance. It also drops the AI Turbo request bit in the adapter, and does not yet run the original `$A99E` boost closure. **Both missing steering authority and missing boost are genuine sources of behavioural divergence**. Do not tune host acceleration to conceal them.

Important separation for future tests:

| Parameter | Source | Mode/car identity | Effect |
|---|---|---|---|
| Engine speed ceiling | `$A260` → `$24A/$24C` | player Engine descriptor | ceiling, not unique yellow skill |
| Turn step & corner drive | `$A854` → `$248`; `$A412`; `$A8A0` | **control mode** bit 0 | angular turn and throttle gating |
| AI Turbo request spacing | `$A4E8` timer table → `$312` | **car index** 0–3 | minimum repeat interval at marked points |
| Turbo success | `$A8A0` rising-edge/stock → `$A99E` | player `$34` Turbo stock + running state | boost may actually start |
| Selected lap path | `$A1B6/$A3A2/$A4FE` | player start polarity, race graph, rival conflict | waypoint and marker exposure |
| Actual speed loss/recovery | existing impact/fuel/Surface routines | current live state and upgrades | other separate causes |

This table is an **inventory**, not a formula for one 'difficulty number'. There is no proof of a single original 0..N global difficulty scalar in these bounded routines.

### 4. Concrete later Amiga parity test without guessed physics

**Controlled 4-car input test:** Set the same Tyres amount, same speed, same Engine amount, same waypoint bearings and same input command for two otherwise equivalent car contexts. Flip **only** `car+$2DE` bit 0 and run the original `$A854` preparation followed by original `$A8A0` steering with `$42A4` enabled. Observe heading deltas: 640 vs 960 for Tyres=0, *provided the same single turn bit is set*, and record the generated `$A412` throttle decision for a controlled heading error. Repeat with `$42A4=0`: no heading step in either case. Keep the vehicle contexts independent; do not change stock car configurations or suppress original collision code in the main race.

**Why mode alone cannot be blindly toggled in the live harness:** `$A382` and `$A87E` branch on it, and the sampled-input path may skip the CPU-only `$A43E` progression. A safe live correction needs to restore the **full original generated-versus-sampled branch and control-word ownership** together. For source-level comparison, the bounded standalone test may feed a predetermined original-format `+$2E0` control word, with the host seam explicitly labelled.

**Success criteria:** distinct original `$248` values, distinct angular increments, same Engine ceiling, and the right generated-control throttle cut; then observe actual route and Turbo differences only in a later live pass. `RC=0` from a synthetic test alone cannot establish retail difficulty parity.

### 5. Research limits and update hygiene

This research does not prove how many original car updates occur per Amiga display frame; how several player-upgrade histories diverge over a championship; or whether any additional adaptive difficulty exists elsewhere. Retain those as *one bounded open item* in `[[Further Investigation]]`. Amend the previous Round 2 page's inaccurate claim about steering increments rather than presenting both statements as simultaneously true. The supplied merge-ready fragments explicitly identify the wording to replace.

**Evidence:** `Original_A854_A87E.bin` (mode-dependent coefficient), `Original_A412_A43E.bin` (generated throttle), `Original_A87E_A98C.bin` (direct relative-heading consumer) and corresponding manifest. They were retained from retail-verified previous passes. The research verifier checks exact opcode subsequences and the example arithmetic. No Amiga runtime test was run.


### Stage 3B - Nearest Waypoint Search and Route Reacquisition - Research 3

**13 October 2026.** Source/documentation preparation, **not a Pass 59 build**. The newest owner-tested executable remains Pass 57 (PASS lines, numerical RC not reported); Pass 58 still needs Amiga execution. No game code, editor, GitHub or Dropbox file was changed in this research. Original runtime addresses in this page use decrunched main-game image address = image offset + `$1000`.

**Research boundary:** The Wiki already settles six-byte waypoint format, relative link topology, three route descriptors, boundary-point semantics, A/B opponent-preference swapping (`$AEBA`) and `$2D8` swap cooldown. This round does **not** rederive those. It resolves the **nearest-target scan count and priority**, **search failure representation**, and **timing of active route vs steering-target rebinding**, for later integrations. Evidence comprises the existing original slices `$B0C0–$B105` and `$A4FE–$A53D`, and the accepted Pass 58 owner-source baseline; SHA256 manifests and deterministic source-model checks are included.

### 1. Correction to the previous nearest-search description: the boundary record is NOT examined

The source comment in Pass 58 says `$B0C0` scans ordinary records **plus** an explicit boundary. This is incorrect. The exact original scan order is:

```asm
; $B0C0 original: A0 -> active route descriptor, D0.w = X, D1.w = Y
MOVE.W   $0008(A0),D7      ; descriptor's ordinary-record count
MOVEA.L  (A0),A1           ; first ordinary record
MOVEQ    #-1,D2            ; best squared-distance word, $FFFF
MOVEA.W  #6,A2             ; six-byte stride
LEA      $0030.W,A4        ; numeric bound 48 (NOT dereferenced memory)
BRA.S    advance           ; jumps to DBRA BEFORE first check
check:  ; evaluate current ordinary record; update A0 if closest
        ; ...
        ADDA.W A2,A1
advance:
DBRA     D7,check
RTS
```

Because `DBRA` **decrements first**, a descriptor `+$08.w = 46` produces **46 candidate checks**, for records indices 0–45. It does **not** produce 47 checks. The descriptor's appended boundary record at index 46 is excluded from this scan, even though a waypoint's **signed relative link** can legitimately target a boundary elsewhere in the route logic. That is an essential distinction between *nearest candidate selection* and *link graph traversal*.

The real Illinois `$82` record and route fixture demonstrate the correspondence:

| Route | Pointer interval | Stored `+$08.w` | Physical scan indices in 138-record test fixture | Boundary index NOT scanned |
|---|---|---:|---|---:|
| A | `$1F96..$20AA` | 46 | 0..45 | 46 (also B's first ordinary record) |
| B | `$20AA..$21BE` | 46 | 46..91 | 92 (also C's first ordinary record) |
| C | `$21BE..$22CC` | 45 | 92..136 | 137 (separate final boundary) |

This isn't a claim that the boundary can never be an *active current target*: the candidate chosen by `$B0C0` is later advanced by a **signed link word**, and that link may point to a valid boundary. It is specifically a rule for selecting the *nearest record*.

**Future code requirement:** reproduce the exact `DBRA` entry placement. Do not convert the descriptor count into an inclusive `0..count` loop; do not automatically include the explicit boundary among nearest candidates. The test script includes a two-ordinary-plus-one-boundary sentinel case to prevent this regression.

### 2. Actual closeness ranking is spatial, with a separate absolute cutoff

The original `$B0C0..$B105` routine scans ordinary records **in contiguous memory order** at a six-byte stride. It is **not following waypoint relative links to perform this nearest search**. This is different from car progression after a target has been selected.

For each candidate the code (word arithmetic) calculates:

```text
dx = abs(car world-X word − waypoint signed-X word)
dy = abs(car world-Y word − sign_extend(waypoint Y byte))
pre-filter: dx + dy <= $0030 (48); otherwise skip candidate
score:      dx*dx + dy*dy
select if:  score is STRICTLY LESS than current best score
```

Relevant original instructions: `SUB.W`, `BPL/NEG`, `EXT.W`, `ADD.W`, `CMP.W A4,D3; BHI` to reject Manhattan distance >48, `MULU.W` twice, `ADD.W`, `CMP.W D2,D5; BCC` to reject equal or larger squared distances. For ordinary in-range game positions, the bound also limits the squared score to at most 2304, so it cannot overflow the 16-bit comparison. Extreme injected out-of-range operands would have native word-wrap semantics and should not be silently replaced with unlimited host integers.

**Tie handling:** equal scores retain the **first physically stored ordinary waypoint**. Hence editing the physical order of records while preserving all relative links can still change reacquisition on geometrically ambiguous sections. Prefer preserving physical ordering unless route tests establish equivalence. This is a data-sensitive behaviour, not evidence for a random CPU 'difficulty' factor.

**Exact boundary:** a candidate with Manhattan distance 48 is eligible (`BHI` rejects >48). Distance 49 is ineligible. These tests are independent of the separate Pit Pickup X threshold (do not conflate them).

### 3. Important failure contract: no in-radius candidate is NOT returned as NULL

On entry, `A0` contains the **descriptor pointer**. The scan only replaces `A0` when a candidate beats the current best. There is no separate 'not found' sentinel, no fallback to the nearest outside 48, and no error return in this leaf. If **all** ordinary points fail the cutoff, the routine returns with `A0` still pointing to the route descriptor.

At `$A4FE`, a nearest-acquisition phase then stores this pointer in `car+$2FC` and reads `+$04(A0)` as though it were a selected waypoint's signed link. In the no-candidate case that word belongs to the **descriptor's address fields**, not to a waypoint. The source shows the risk of a bad next-target pointer; a later crash or broken navigation is **possible**, but no such failure has been demonstrated on the owner's Amiga in this research. This is particularly important for sparse/custom waypoint authoring and for the initial grid location.

Future admission tests should instrument `A0` *before* storing `+$2FC` and compare it with the selected route's ordinary-record interval. Such an observer can be purely diagnostic; do not add a host-made fallback target to an extraction whose purpose is preserving retail behaviour. A failure case should be an explicit setup-data problem to investigate rather than silently coerced.

### 4. Separate three temporal states (the source says they can differ)

Original `$A4FE..$A53D` does the following:

```text
always:   car+$2F2.l = selected route descriptor pointer (A0)
phase:    if (A6+$18EC.w & 3) == car+$278.w:
            D0.w = car+$250.w  (world X high word)
            D1.w = car+$258.w  (world Y high word)
            A0    = $B0C0 nearest ordinary record on selected descriptor
            car+$2FC.l = A0                    (nearest/current node)
            car+$300.l = A0 + SIGNED_WORD(A0+4) (linked next node)
always:   read car+$2FC node +$02 progress into associated player+$63.b
          return car+$300.l as A0, for next steering-target calculation
```

The phase gate is **equality**, not a request to process all four cars. It depends on the retail epoch/phase value `A6+$18EC` and the original car index `+$278`, 0..3. Under a proper four-phase cadence, each car has a turn to do the nearest search; outside its phase, the routine can update the *active descriptor* without updating nearest/next pointers. The test harness may produce a different wall-clock spacing if its phase advance differs from retail. An immediate A/B preference change therefore does **not** imply an immediate steering-target change.

The following must be logged separately when next implementing `$AEBA` or pit exit:

| Field | Meaning | Who writes / how |
|---|---|---|
| `+$2EE.l`, `+$2F6.l` | A/B preference candidates | initial `$A1B6`, reciprocal swap `$AEBA` |
| `+$2F2.l` | active selected route descriptor | `$A4FE` (every call) |
| `+$2FC.l` | current closest node | `$A4FE` only at matching 2-bit phase |
| `+$300.l` | linked next target node | `$A4FE` only at matching 2-bit phase |
| `+$278.w` | per-car phase/index | construction |
| `A6+$18EC.w` | shared scheduler epoch/phase | host input in standalone; original timing not yet fully reproduced |

These fields are distinct. Do not count a swap diagnostic as successful lane change unless the later active descriptor and target record are checked.

### 5. Three bounded later tests (not implemented by this documentation pass)

1. **Static nearest-search proof:** an isolated route with two ordinary records and one boundary: position nearest only to the boundary must *not* select it; equal-distance ordinary records must prefer physical first; cutoff at 48 inclusive and 49 excluded. The included Python the temporary offline verifier **verify_route_admission.py** (non-canonical and not required by this Wiki) reproduces these *instruction-established* rules on test data and validates the source bytes. This is an independent model/fixture test, **not a 68000 execution test**.
2. **Four-car active-route/target trace:** restore the genuine A/B conflict swap and `$2D8` initial gate already researched. Record per task `+$2EE/+$2F6/+$2F2/+$2FC/+$300/+$278`, global `+$18EC`, and `B0C0` return inclusion. Intentionally position two cars on the same waypoint pointer to force a conflict, and verify target reacquisition only when the car's phase matches. Do not alter existing contact physics or speed.
3. **Custom route safety:** feed circuits with short/long gaps, very close double points, appended branch runs, and separate boundary records. Assert the original nearest routine sees every **ordinary physical** point and no boundary; make graph-following tests separately for the link cursor. A future *editor validation rule* can warn about out-of-range start/recovery positions, but a source-extraction pass should not rewrite game selection logic.

#### Status and source parity

the embedded original-source excerpt **Original_B0C0_B106.bin** below and the embedded original-source excerpt **Original_A4FE_A53E.bin** below are bytes retained from the previously extracted and source-verified Pass 58 suite; their SHA256 fingerprints appear in the manifest. The research verifier checks distinctive native opcodes and the exact Illinois descriptor/route counts, plus the synthetic exclusions/ties/radius/fallback tests. No execution time, route-switch frequency or actual AI opponent victory probability can be inferred from static source alone.

## Canonical integration cautions

The original A/B route **preference pointers**, active **route descriptor** and **steering target** are separate observable states and are not updated simultaneously. `$AEBA` is a real pointer swap, not a placeholder. `$A4FE/$B0C0` operate on original spatial route candidates with phase-gated reacquisition, and terminal boundary records are not ordinary nearest candidates. CPU handling uses a 50%-larger `car+$248` steering magnitude and corner threshold than a sampled-input car with equivalent Tyres, while yellow has a shorter route-marker Turbo cooldown. **No universal yellow-only difficulty or speed multiplier has been proved.** Pass58 host input masking/mode setup prevents reliable opponent parity testing until restored.

For original waypoint file format, graph topology, lap guard and custom-route history, retain [[Waypoint, AI and Car Behaviour]] until its complete replacement is made.

## Embedded research fixtures — no temporary folder dependency


The following research-only CSVs were formerly placed under disposable `tests/`, `analysis/` or `host-audit/` directories. Their complete source-derived values are now embedded in this full Wiki page. They are **static predictions and source audits**, not claims of user Amiga acceptance.


<details><summary><strong>AI ROUTE TEST MATRIX.csv</strong> — 14 data records</summary>


| case | original_entry | setup | expected_native_fields | acceptance_boundary |
| --- | --- | --- | --- | --- |
| swap_direct | AEBA | candidateA != candidateB | 2EE becomes old 2F6 and 2F6 old 2EE; no physics writes | source-exact bounded test |
| conflict_timed_out | A43E | 2D8 positive; successor equals opponent 300 | 2D8 decremented and no swap | do not force helper |
| conflict_equal | A43E | 2D8=0; own successor pointer equals other 300 | AEBA swap occurs | only when native gate met |
| conflict_non_equal | A43E | 2D8=0; nonmatching opponent pointers | no swap | pointer not coordinate equality |
| opponent_links | A43E | all 304/308/30C point to distinct valid car contexts | compare all three opponent 300 pointers | four-task ownership prerequisite |
| retarget_after_swap | A3A2_A4FE | 2EE/2F6 already swapped; phase 18EC low2 != car278 | 2F2 selected changed but 2FC/300 not necessarily refreshed | do not invent immediate nearest rebind |
| retarget_phase_match | A4FE | 18EC low2 == car278 | 2FC/300 native nearest-node refreshed | requires original position/route candidate |
| pit_interruption | A3A2 | bit7 requested + not finish sentinel; candidate pointers already swapped | C selected without corrupting 2EE/2F6 | finish state and service flags must be genuine |
| turbo_idx0 | A4E8 | car278=0 | 312=0x0190 (400) | fixed source table |
| turbo_idx1 | A4E8 | car278=1 | 312=0x017C (380) | fixed source table |
| turbo_idx2_yellow | A4E8 | car278=2 | 312=0x0154 (340) | not a speed or difficulty scalar |
| turbo_idx3 | A4E8 | car278=3 | 312=0x0168 (360) | fixed source table |
| marker_turbo_request | A43E | 312 expiry and current waypoint progress has bit7 | generated control bit0 set and 312 reseeded | compare with same turbo stock |
| manual_branch | A382 | input mode bit0 clear | sample player+20 and branch to A492 without A43E | host extra red call must be isolated |


</details>


<details><summary><strong>P58 AI NATIVE SEAMS.csv</strong> — 7 data records</summary>


| component | retail_address | retail_behaviour | P58_current_behaviour | action_for_future_pass |
| --- | --- | --- | --- | --- |
| route_conflict | AEBA | swap preferred A/B descriptor pointers 2EE and 2F6 | Host_AEBA_OpponentBoundary only increments counter | restore exact 16 original bytes called solely on native equality |
| conflict_start_gate | A23C | seed car+2D8 to 0x00C8 | HostAdmitOneLiveRoute uses bounded A1FC seed and omits A23C | include original constructor six-byte seed before enabling swapping |
| conflict_gate_check | A45C-A490 | when timer zero compare linked next waypoint with opponent+300 | original A43E executes this exact section and invokes host no-op | retain original trigger |
| cpu_turbo | A4E8 | per-car index table 400/380/340/360 | exact extraction already present | validate timer and turbo request on each car |
| human_cpu_dispatch | A382-A3A2 | sampled-input branch skips A43E and enters A492 | manual red host calls A43E explicitly | remove or isolate host extra branch only after acceptance test |
| route_retarget_phase | A4FE | retarget nearest node only on 18EC phase matching car278 | host increments 18EC per live four-car loop; retail tick parity unverified | measure not force |
| pit_route_selection | A3A2 | C conditional on bit7 and player status; A/B candidates remain | pit request for yellow is host-injected and service exit incomplete | exercise genuine pit branch separately |


</details>


<details><summary><strong>Illinois MainRoute TurboMarkers.csv</strong> — 105 data records</summary>


| route | ordinal | route_record_index | progress | turbo_bit7 | x | y | link_delta | next_route_record_index |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| A | 0 | 0 | 0 | 0 | -63 | -29 | 6 | 1 |
| A | 1 | 1 | 1 | 1 | -55 | -29 | 6 | 2 |
| A | 2 | 2 | 2 | 1 | -47 | -29 | 6 | 3 |
| A | 3 | 3 | 3 | 1 | -41 | -28 | 6 | 4 |
| A | 4 | 4 | 4 | 1 | -34 | -26 | 6 | 5 |
| A | 5 | 5 | 5 | 1 | -26 | -22 | 6 | 6 |
| A | 6 | 6 | 6 | 0 | -19 | -15 | 6 | 7 |
| A | 7 | 7 | 7 | 0 | -17 | -1 | 6 | 8 |
| A | 8 | 8 | 8 | 0 | -19 | 13 | 6 | 9 |
| A | 9 | 9 | 9 | 1 | -26 | 23 | 6 | 10 |
| A | 10 | 10 | 10 | 1 | -34 | 33 | 6 | 11 |
| A | 11 | 11 | 11 | 1 | -42 | 43 | 6 | 12 |
| A | 12 | 12 | 12 | 1 | -50 | 53 | 6 | 13 |
| A | 13 | 13 | 13 | 1 | -59 | 64 | 6 | 14 |
| A | 14 | 14 | 14 | 1 | -68 | 76 | 6 | 15 |
| A | 15 | 15 | 15 | 1 | -79 | 91 | 6 | 16 |
| A | 16 | 16 | 16 | 0 | -92 | 101 | 6 | 17 |
| A | 17 | 17 | 17 | 0 | -108 | 97 | 6 | 18 |
| A | 18 | 18 | 18 | 1 | -116 | 81 | 6 | 19 |
| A | 19 | 19 | 19 | 1 | -121 | 62 | 6 | 20 |
| A | 20 | 20 | 20 | 1 | -125 | 48 | 6 | 21 |
| A | 21 | 21 | 21 | 1 | -127 | 36 | 6 | 22 |
| A | 22 | 22 | 22 | 1 | -131 | 27 | 6 | 23 |
| A | 23 | 23 | 23 | 1 | -134 | 19 | 6 | 24 |
| A | 24 | 24 | 24 | 1 | -137 | 11 | 6 | 25 |
| A | 25 | 25 | 25 | 0 | -138 | 3 | 6 | 26 |
| A | 26 | 26 | 26 | 0 | -136 | -6 | 6 | 27 |
| A | 27 | 27 | 27 | 0 | -130 | -17 | 6 | 28 |
| A | 28 | 28 | 28 | 0 | -121 | -24 | 6 | 29 |
| A | 29 | 29 | 29 | 1 | -108 | -28 | 6 | 30 |
| A | 30 | 30 | 30 | 1 | -96 | -29 | 6 | 31 |
| A | 31 | 31 | 31 | 1 | -86 | -29 | 6 | 32 |
| A | 32 | 32 | 32 | 1 | -75 | -29 | 6 | 33 |
| A | 33 | 33 | 33 | 1 | -69 | -29 | -198 | 0 |
| B | 0 | 0 | 1 | 0 | -57 | -25 | 6 | 1 |
| B | 1 | 1 | 2 | 0 | -52 | -25 | 6 | 2 |
| B | 2 | 2 | 3 | 0 | -47 | -25 | 6 | 3 |
| B | 3 | 3 | 4 | 0 | -42 | -23 | 6 | 4 |
| B | 4 | 4 | 5 | 0 | -36 | -21 | 6 | 5 |
| B | 5 | 5 | 6 | 0 | -29 | -16 | 6 | 6 |
| B | 6 | 6 | 7 | 0 | -25 | -8 | 6 | 7 |
| B | 7 | 7 | 8 | 1 | -26 | 2 | 6 | 8 |
| B | 8 | 8 | 9 | 1 | -31 | 10 | 6 | 9 |
| B | 9 | 9 | 10 | 1 | -37 | 18 | 6 | 10 |
| B | 10 | 10 | 11 | 1 | -43 | 25 | 6 | 11 |
| B | 11 | 11 | 12 | 1 | -50 | 34 | 6 | 12 |
| B | 12 | 12 | 13 | 0 | -58 | 45 | 6 | 13 |
| B | 13 | 13 | 14 | 0 | -66 | 57 | 6 | 14 |
| B | 14 | 14 | 15 | 0 | -74 | 67 | 6 | 15 |
| B | 15 | 15 | 16 | 0 | -82 | 75 | 6 | 16 |
| B | 16 | 16 | 17 | 0 | -92 | 79 | 6 | 17 |
| B | 17 | 17 | 18 | 0 | -100 | 75 | 6 | 18 |
| B | 18 | 18 | 19 | 1 | -106 | 65 | 6 | 19 |
| B | 19 | 19 | 20 | 1 | -110 | 55 | 6 | 20 |
| B | 20 | 20 | 21 | 1 | -114 | 45 | 6 | 21 |
| B | 21 | 21 | 22 | 1 | -116 | 35 | 6 | 22 |
| B | 22 | 22 | 23 | 0 | -120 | 26 | 6 | 23 |
| B | 23 | 23 | 24 | 0 | -124 | 18 | 6 | 24 |
| B | 24 | 24 | 25 | 0 | -127 | 9 | 6 | 25 |
| B | 25 | 25 | 26 | 0 | -129 | 3 | 6 | 26 |
| B | 26 | 26 | 27 | 0 | -128 | -6 | 6 | 27 |
| B | 27 | 27 | 28 | 0 | -125 | -12 | 6 | 28 |
| B | 28 | 28 | 29 | 1 | -114 | -21 | 6 | 29 |
| B | 29 | 29 | 30 | 1 | -104 | -23 | 6 | 30 |
| B | 30 | 30 | 31 | 1 | -93 | -25 | 6 | 31 |
| B | 31 | 31 | 32 | 1 | -85 | -25 | 6 | 32 |
| B | 32 | 32 | 33 | 1 | -73 | -25 | 6 | 33 |
| B | 33 | 33 | 0 | 0 | -63 | -25 | -198 | 0 |
| C | 0 | 0 | 0 | 0 | -63 | -25 | 6 | 1 |
| C | 1 | 1 | 1 | 0 | -55 | -25 | 6 | 2 |
| C | 2 | 2 | 2 | 0 | -47 | -25 | 6 | 3 |
| C | 3 | 3 | 3 | 0 | -41 | -23 | 6 | 4 |
| C | 4 | 4 | 4 | 0 | -35 | -21 | 6 | 5 |
| C | 5 | 5 | 5 | 0 | -27 | -16 | 6 | 6 |
| C | 6 | 6 | 6 | 0 | -23 | -8 | 6 | 7 |
| C | 7 | 7 | 7 | 1 | -23 | 2 | 6 | 8 |
| C | 8 | 8 | 8 | 1 | -27 | 12 | 6 | 9 |
| C | 9 | 9 | 9 | 1 | -34 | 21 | 6 | 10 |
| C | 10 | 10 | 10 | 1 | -41 | 31 | 6 | 11 |
| C | 11 | 11 | 11 | 1 | -47 | 39 | 6 | 12 |
| C | 12 | 12 | 12 | 0 | -54 | 50 | 6 | 13 |
| C | 13 | 13 | 13 | 0 | -62 | 60 | 6 | 14 |
| C | 14 | 14 | 14 | 0 | -72 | 72 | 6 | 15 |
| C | 15 | 15 | 15 | 0 | -81 | 82 | 6 | 16 |
| C | 16 | 16 | 16 | 0 | -92 | 89 | 6 | 17 |
| C | 17 | 17 | 17 | 1 | -104 | 83 | 6 | 18 |
| C | 18 | 18 | 18 | 1 | -110 | 70 | 6 | 19 |
| C | 19 | 19 | 19 | 1 | -114 | 59 | 6 | 20 |
| C | 20 | 20 | 20 | 1 | -118 | 47 | 6 | 21 |
| C | 21 | 21 | 21 | 1 | -121 | 35 | 6 | 22 |
| C | 22 | 22 | 22 | 0 | -124 | 28 | 6 | 23 |
| C | 23 | 23 | 23 | 0 | -127 | 19 | 6 | 24 |
| C | 24 | 24 | 24 | 0 | -130 | 12 | 6 | 25 |
| C | 25 | 25 | 25 | 0 | -131 | 3 | 6 | 26 |
| C | 26 | 26 | 26 | 0 | -125 | -7 | 6 | 27 |
| C | 27 | 27 | 27 | 0 | -120 | -10 | 6 | 28 |
| C | 28 | 28 | 28 | 0 | -112 | -11 | 6 | 29 |
| C | 29 | 29 | 29 | 0 | -104 | -10 | 54 | 38 |
| C | 30 | 38 | 30 | 0 | -97 | -11 | 6 | 39 |
| C | 31 | 39 | 31 | 0 | -90 | -11 | 6 | 40 |
| C | 32 | 40 | 31 | 0 | -83 | -11 | 6 | 41 |
| C | 33 | 41 | 32 | 0 | -76 | -11 | 6 | 42 |
| C | 34 | 42 | 33 | 0 | -70 | -11 | 6 | 43 |
| C | 35 | 43 | 0 | 0 | -64 | -11 | 6 | 44 |
| C | 36 | 44 | 1 | 0 | -56 | -11 | 0 | 44 |


</details>


<details><summary><strong>P58 AI PACE SEAMS.csv</strong> — 7 data records</summary>


| component | retail source | P58 owner implementation | consequence | future verification |
| --- | --- | --- | --- | --- |
| CPU control-word bit 0 | $A43E sets bit0 in car+$2E1; $A8A0 tests edge in car+$2E0.w | move.b $2E1,d0 / ANDI.W #$008A,d0 / MOVE.W d0,(mailbox) | Bit0 dropped, so AI marker Turbo cannot reach A99E | Send identical route marker/test stock; compare mailbox $2E0, old $2E2 and A99E calls |
| Turbo-use leaf | $A99E–$A9D1 event, cap=$0190, timer=$002D, player+$34 decremented | A8A0/B profile routes A99E through UnsupportedGameService | Actual boost is not implemented; P58 race cannot demonstrate yellow Turbo advantage | Bounded stock>0 rising-edge event/cleanup without inventing rendering |
| CPU native mode bit | $A1E8/$A1EE: player+$5F==0 sets bit0 of car+$2DE | $2DE cleared in HostAdmitOneLiveRoute (all live cars) | A854 uses sampled-input tyre threshold, not original CPU 1.5 multiplier | Read-only per-car flag/threshold trace and compare with original constructor branch |
| Default yellow A/B start | $A1B6 uses sign of player+$6C XOR race+$6C; CPU initial Y positive | $258 yellow assigned negative; then copied to player+$6C in HostAdmitOneLiveRoute | Yellow on Illinois A in P58, initial original CPU would prefer B | Snapshot $2EE,$2F6,$2F2 before/after start |
| Original upgrade increment vs current amount | $9FF0–$A013 writes #1 to $8E/$A4/$BA/$D0/$E6 = descriptor +4 increment | Host/player initial field amount and increments not reconciled with retail constructor | Do not assume initial upgrade amount=1 from these writes | Record descriptor +0 current amount and +4 increment separately |
| Turn-based coast | $A412 clears generated throttle bit7 when \|headingError\|/4 exceeds $248; $A854 raises $248 in CPU mode | Original turn logic present, but live bit0 forced zero | Cars slow for turns, but CPU tolerance scaling is disabled | Controlled tyre amount vs threshold vs throttle-intent test |
| AI A/B branch | $AEBA swaps preference pointers after exact target-address conflict, gated by +$2D8 timer | Original $AEBA replaced by diagnostic-only helper | No retail opponent-triggered A/B preference switch | Restore exact entry and timer together in later candidate |


</details>


<details><summary><strong>NEAREST TEST CASES.csv</strong> — 9 data records</summary>


| test_id | setup | source-predicted result | target-runtime observation required |
| --- | --- | --- | --- |
| N1 | two ordinary points; one boundary placed exactly at car position; all ordinary >48 Manhattan | boundary not admitted; B0C0 returns descriptor pointer | log A0 in source-level preflight; avoid deref invalid target in diagnostic |
| N2 | one ordinary point; car position exactly 48 horizontal units away | ordinary record accepted | log A0 selected address equals ordinary |
| N3 | one ordinary point; car position 49 horizontal units away | descriptor pointer remains unchanged | log no-candidate rather than asserting safe route |
| N4 | two ordinary points tied for least squared distance in radius | earlier physical record wins | log selected physical index |
| N5 | valid A/B descriptors, swap preferred route on non-matching scheduler phase | +$2F2 can change, +$2FC/+$300 remain old | snapshot five car route pointers and global phase |
| N6 | same input on matching phase | B0C0 called; +$2FC nearest and +$300 next linked | snapshot physical-node membership and link destination |
| S1 | Tyres0, bit0 CPU vs ordinary; same bit1 steering control, $42A4 nonzero | heading delta +960 vs +640 word units | log +$248 and pre/post +$272; no acceleration/speed adjustment |
| S2 | same as S1 but $42A4 zero | zero heading step in either mode | log unchanged +$272 |
| S3 | heading error near 15–20 degrees, otherwise same tyres/input | CPU continues generated throttle but ordinary may clear it | log +$2E1 bit7 before +$A8A0; compare original phase |


</details>


## Embedded original 68000 reference slices (hex; research only)

These are the exact bytes provided in the previous short-lived research ZIPs, **retained in the Wiki itself**. The main original source remains `whdload/data/Disk.1`; source relocation, register/flag ownership and accepted engine code take priority over labels in temporary extraction filenames. Every file was hashed here; this does not substitute for an Amiga runtime test. Hex is grouped in 16-byte rows, with no additional file dependency.


<details><summary><strong>Original_9E56_9E5E_RedY.bin</strong> — 8 bytes; SHA256 c1461275decd39f4eb283f3091e3f5faf8227938b808fde6e62b93581a513be2</summary>

```text
0000: 29 7C FF FD E0 00 00 6C
```

</details>

<details><summary><strong>Original_9EB8_9EC0_BlueY.bin</strong> — 8 bytes; SHA256 cc795e5ea0856be099cc38bcf9129851d553a2599446365d2492defd47720ab6</summary>

```text
0000: 29 7C 00 02 20 00 00 6C
```

</details>

<details><summary><strong>Original_9F1A_9F22_WhiteY.bin</strong> — 8 bytes; SHA256 c1461275decd39f4eb283f3091e3f5faf8227938b808fde6e62b93581a513be2</summary>

```text
0000: 29 7C FF FD E0 00 00 6C
```

</details>

<details><summary><strong>Original_9F58_9F60_YellowY.bin</strong> — 8 bytes; SHA256 cc795e5ea0856be099cc38bcf9129851d553a2599446365d2492defd47720ab6</summary>

```text
0000: 29 7C 00 02 20 00 00 6C
```

</details>

<details><summary><strong>Original_9FF0_A014.bin</strong> — 36 bytes; SHA256 05c94d90585b18ac93bbf839262dc208c6e33d3836d54f8f1f0c806b4f69c5b7</summary>

```text
0000: 39 7C 00 0A 00 78 70 01 39 40 00 8E 39 40 00 A4
0010: 39 40 00 BA 39 40 00 D0 39 40 00 E6 39 40 00 FC
0020: 39 40 01 12
```

</details>

<details><summary><strong>Original_A1B6_A1E0.bin</strong> — 42 bytes; SHA256 3ada9b1faa90caeb3990cbe1fd6c0b13a13854498665ad963aba204be7d07d63</summary>

```text
0000: 24 6E 3D D6 41 D2 43 EA 00 0C 20 2C 00 6C 22 2A
0010: 00 6C B1 81 6A 02 C1 49 2B 48 02 EE 2B 49 02 F6
0020: 20 51 2B 48 03 00 2B 48 02 FC
```

</details>

<details><summary><strong>Original_A1E0_A1F4.bin</strong> — 20 bytes; SHA256 afeb56ca0b55ab98c4b955e1cf39ff884f7d8c2f98851d6fa5b533e9928deeaa</summary>

```text
0000: 51 ED 02 DE 51 ED 02 DF 4A 2C 00 5F 66 06 08 ED
0010: 00 00 02 DE
```

</details>

<details><summary><strong>Original_A23C_A242.bin</strong> — 6 bytes; SHA256 1102580339eff94a914c57b03ab21aa631643451155aa0e51a16eaa39c3f6858</summary>

```text
0000: 3B 7C 00 C8 02 D8
```

</details>

<details><summary><strong>Original_A382_A3A2.bin</strong> — 32 bytes; SHA256 c207957c758598b70c232aa25849bb03eec7f06bdde4a4703f21cd3f5fe35500</summary>

```text
0000: 08 2D 00 00 02 DE 66 18 28 6D 02 E6 20 6C 00 20
0010: 3B 50 02 E0 20 6D 02 EE 61 00 01 62 60 00 00 F2
```

</details>

<details><summary><strong>Original_A3A2_A3DE.bin</strong> — 60 bytes; SHA256 4356f0a796855a7b2a1e4ebeeb46a3ddde1b40f83f88164c6c71a6f9044114d3</summary>

```text
0000: 08 ED 00 07 02 E1 08 2D 00 07 02 DE 67 2A 08 2D
0010: 00 01 02 DE 67 22 20 6E 3D D6 30 2D 02 16 90 68
0020: 00 2C 6A 02 44 40 B0 68 00 30 6E 0C 22 6D 02 EA
0030: 30 11 32 28 00 60 60 2C 20 6D 02 EE
```

</details>

<details><summary><strong>Original_A3A2_A412.bin</strong> — 112 bytes; SHA256 7d1094a4332df3cd454d5bd56d8c35cd3c77fccdaa8c3ed65939dee3d0388707</summary>

```text
0000: 08 ED 00 07 02 E1 08 2D 00 07 02 DE 67 2A 08 2D
0010: 00 01 02 DE 67 22 20 6E 3D D6 30 2D 02 16 90 68
0020: 00 2C 6A 02 44 40 B0 68 00 30 6E 0C 22 6D 02 EA
0030: 30 11 32 28 00 60 60 2C 20 6D 02 EE 08 2D 00 07
0040: 02 DE 67 14 28 6D 02 E6 0C 6C 00 0D 00 26 67 08
0050: 20 6E 3D D6 41 E8 00 18 61 00 01 02 30 10 12 28
0060: 00 03 48 81 34 2D 02 50 36 2D 02 58 61 00 24 68
```

</details>

<details><summary><strong>Original_A412_A43E.bin</strong> — 44 bytes; SHA256 65125dc1158d0cd28702ceb74ba1d677a5f4a5e8f1a04f1f95645f9c7c633c9e</summary>

```text
0000: E1 40 90 6D 02 72 67 10 6B 08 08 ED 00 01 02 E1
0010: 60 06 08 ED 00 03 02 E1 4A 40 6A 02 44 40 E4 48
0020: B0 6D 02 48 6F 06 08 AD 00 07 02 E1
```

</details>

<details><summary><strong>Original_A43E_A492.bin</strong> — 84 bytes; SHA256 11c73be965fa03416cb241f95550ea4ccb6fb9b3542d531d3d4f48ee3b6f2f03</summary>

```text
0000: 53 6D 03 12 6A 18 42 6D 03 12 20 6D 02 FC 4A 28
0010: 00 02 6A 0A 08 ED 00 00 02 E1 61 00 00 8E 4A 6D
0020: 02 D8 67 06 53 6D 02 D8 60 2A 22 6D 03 00 D2 E9
0030: 00 04 20 6D 03 04 B3 E8 03 00 67 14 20 6D 03 08
0040: B3 E8 03 00 67 0A 20 6D 03 0C B3 E8 03 00 66 04
0050: 61 00 0A 2A
```

</details>

<details><summary><strong>Original_A4E8_A4FE.bin</strong> — 22 bytes; SHA256 51ddc6eed0d4fbc279e24790ce57d7287d8f196166c57a0a8a8e0b1087fcc8c1</summary>

```text
0000: 30 2D 02 78 D0 40 3B 7B 00 06 03 12 4E 75 01 90
0010: 01 7C 01 54 01 68
```

</details>

<details><summary><strong>Original_A4FE_A53E.bin</strong> — 64 bytes; SHA256 4c77c41664aedbcde0eea745b6a33adedb11f1cc5d418b268f687694ace8e6f0</summary>

```text
0000: 2B 48 02 F2 70 03 C0 6E 18 EC B0 6D 02 78 66 18
0010: 30 2D 02 50 32 2D 02 58 61 00 0B A8 2B 48 02 FC
0020: D0 E8 00 04 2B 48 03 00 20 6D 02 FC 28 6D 02 E6
0030: 70 7F C0 28 00 02 19 40 00 63 20 6D 03 00 4E 75
```

</details>

<details><summary><strong>Original_A854_A87E.bin</strong> — 42 bytes; SHA256 30aa60e9eb53b03c236918a199726fd5c08da8f4969bc00ed3ad9c49af284adc</summary>

```text
0000: 28 6D 02 E6 30 2C 00 A0 E7 40 32 00 E5 40 D0 41
0010: 06 40 02 80 08 2D 00 00 02 DE 67 08 32 00 D0 40
0020: D0 41 E2 48 3B 40 02 48 4E 75
```

</details>

<details><summary><strong>Original_A87E_A98C.bin</strong> — 270 bytes; SHA256 d9974ced0b145f9feffd08523e9671cc805e21c9cfbe8befa6dd6a2673d1507e</summary>

```text
0000: 08 2D 00 00 02 DE 66 10 28 6D 02 E6 4A 2C 00 65
0010: 67 06 61 00 00 84 60 02 61 08 3B 6D 02 E0 02 E2
0020: 4E 75 30 2D 02 E0 34 2D 02 E2 28 6D 02 E6 4A 2E
0030: 45 BD 66 34 4A 6C 00 34 6F 16 08 00 00 07 67 10
0040: 08 00 00 00 67 0A 08 02 00 00 66 04 61 00 00 D2
0050: 4A 6D 03 10 67 06 61 00 00 B6 60 1C 28 6D 02 E6
0060: 72 05 08 00 00 07 66 0C 61 00 03 F0 32 2C 00 8A
0070: 50 41 44 41 3B 41 02 44 4A 2E 42 A4 67 18 32 2D
0080: 02 48 08 00 00 01 67 04 D3 6D 02 72 08 00 00 03
0090: 67 04 93 6D 02 72 4E 75 30 2D 02 E0 34 2D 02 E2
00A0: 28 6D 02 E6 4A 2E 45 BD 66 28 4A 6C 00 34 6F 10
00B0: 08 00 00 07 67 0A 08 02 00 07 66 04 61 00 00 62
00C0: 4A 6D 03 10 67 06 61 00 00 46 60 30 02 40 00 0F
00D0: 66 0A 32 2C 00 8A 50 41 44 41 60 08 1B 7B 00 20
00E0: 02 74 72 05 3B 41 02 44 32 2D 02 48 34 2D 02 72
00F0: 94 6D 02 74 6B 02 44 41 D3 6D 02 72 4E 75 00 40
0100: 80 60 C0 00 A0 00 00 20 00 00 E0 00 00 00
```

</details>

<details><summary><strong>Original_A99E_A9BC.bin</strong> — 30 bytes; SHA256 909381b153382dd0b6cae157ed9fdd5c949bc558beb82448260d1f823abafeaf</summary>

```text
0000: 3F 00 41 FA 0B 7E 61 00 1D DA 21 4D 02 32 41 FA
0010: 27 8A 61 00 02 AA 3B 7C 00 0A 03 14 30 1F
```

</details>

<details><summary><strong>Original_A99E_A9D2.bin</strong> — 52 bytes; SHA256 0c4d97105f2903480295315d2ba264cc669b11553c00e05f4fa010d9ddb9085a</summary>

```text
0000: 3F 00 41 FA 0B 7E 61 00 1D DA 21 4D 02 32 41 FA
0010: 27 8A 61 00 02 AA 3B 7C 00 0A 03 14 30 1F 3B 7C
0020: 01 90 02 4C 3B 7C 00 2D 03 10 28 6D 02 E6 53 6C
0030: 00 34 4E 75
```

</details>

<details><summary><strong>Original_AEBA_AECA.bin</strong> — 16 bytes; SHA256 d1d7b31dcf8be761b3bdb638f39f1f73e5c3709a1a1e80163dec7e8b2a55826e</summary>

```text
0000: 20 2D 02 EE 2B 6D 02 F6 02 EE 2B 40 02 F6 4E 75
```

</details>

<details><summary><strong>Original_B0C0_B106.bin</strong> — 70 bytes; SHA256 43d3f35a28c413c7e606e60af2e763db19053043a8f9a7232c13453f9e9ad47c</summary>

```text
0000: 3E 28 00 08 22 50 74 FF 34 7C 00 06 49 F8 00 30
0010: 60 2E 3A 00 3C 01 9A 51 6A 02 44 45 18 29 00 03
0020: 48 84 9C 44 6A 02 44 46 36 05 D6 46 B6 4C 62 0E
0030: CA C5 CC C6 DA 46 BA 42 64 04 34 05 20 49 D2 CA
0040: 51 CF FF D0 4E 75
```

</details>
