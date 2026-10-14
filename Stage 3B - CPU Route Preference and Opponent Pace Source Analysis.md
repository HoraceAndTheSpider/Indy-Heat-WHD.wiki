# Stage 3B — CPU route preference, opponent conflict avoidance and pace asymmetry

**Research date:** 13 October 2026. **Status:** original 68000 source investigation and host-gap audit; NO new Amiga executable. Pass 58 remains **unaccepted pending on-Amiga testing**. The previous confirmed target result is Pass 57's on-screen PASS report; do not infer an unreported numeric RC.

## Scope, authority and not-researched-again items

Read the current `Waypoint, AI and Car Behaviour`, `Live Race Memory and Vehicle Contexts`, `Race, Car and Pit Runtime Structures`, `Player, Driver and Car Data Structures` and Stage 3B Pass 58 assembly. The six-byte complemented waypoint format, three route descriptors, 16.16 motion, tyre/engine upgrade laws, per-car heap contexts, original starting A/B XOR polarity, route-C pit relevance and ordinary A4FE/B0C0 nearest-node finder were **already established**. This pass does not redo those findings, decode another disc resource, change the editor or invent an AI algorithm.

Original address convention: retail image decompressed from `whdload/data/Disk.1`; retail runtime address = image offset + `$1000`. All new exact byte extracts and their SHA256 hashes are in `evidence/`; source is the actual original main image. The latest available standalone comparison is `Stage_3b_Pass58_RetailFuelAndRandomReturn/tests/Stage_3b_Pass58.s`, NOT a presumed full retail runtime. Existing wiki references are used as the starting point, not proof that every original call is in the standalone build.

## 1. NEW: original opponent route-conflict response is an A/B candidate swap

### Exact original `$AEBA–$AEC9`, 16 bytes

```asm
; Entry at original $AEBA.  A5 = active original car task.
MOVE.L  $02EE(A5),D0
MOVE.L  $02F6(A5),$02EE(A5)
MOVE.L  D0,$02F6(A5)
RTS
```

Machine bytes: `20 2D 02 EE 2B 6D 02 F6 02 EE 2B 40 02 F6 4E 75`. Both fields contain *route descriptor pointers* (the initial A and B candidates), not a waypoint byte, a numerical steering force, a new third route, or a random choice. Original `$A1B6–$A1DF` had already established their initial candidates via `player+$6C` XOR `race+$6C`. `$AEBA` **reverses preference after start**, without changing the circuit's actual route data.

### Original caller `$A43E–$A491`: precisely what triggers the swap

The CPU post-steering section checks (source bytes in `evidence/Original_A43E_A492.bin`):

1. It decrements `car+$312` and, at expiry, checks the high bit of `car+$2FC` waypoint `+2.b`. If that original AI Turbo marker is set, it sets `car+$2E1` bit 0 and calls `$A4E8` to reseed the cooldown. This is NOT a free-standing difficulty variable.
2. It checks `car+$2D8.w`. **When nonzero it decrements that timer and skips the opponent-conflict branch.** When zero it proceeds to the comparison.
3. It calculates `A1 = car+$300.l + (signed word at waypoint+$4)`, i.e. the **linked successor of this car's next waypoint**. It compares this **pointer address**, not waypoint X/Y or distance, with each other car's target pointer `opponent+$300.l`, from the three opponent links `car+$304/+$308/+$30C`.
4. If any of those pointers is equal, `$A48E BSR.W $AEBA` swaps `car+$2EE` and `car+$2F6`. The branch then continues to the already-established `$A492` progress/lap update.

**Precision matters:** this is *not* a general proximity algorithm and not a car-to-car collision response; it is a waypoint-graph conflict test. It can operate at a shared/rejoining address on A/B tracks if pointer identity matches. Distinct-but-coincident coordinate records do not pass the pointer comparison. The `+$2D8` gate means that even an identical target conflict should not swap on every tick.

### Route switch versus waypoint retarget

Original `$A3A2` takes the preferred A/B descriptor from `car+$2EE` except when original pit-request state selects C. `$A4FE` immediately stores the selected descriptor to `car+$2F2`, but **only reacquires nearest `car+$2FC` and `car+$300` when `(A6+$18EC & 3) == car+$278`**. A freshly swapped preference can therefore be followed by a delayed waypoint retarget; reporting only `car+$2F2` changes is insufficient proof of completed rerouting. Do not force an extra host retarget on the swap frame to hide this original phase relationship.

**Current Pass 58 gap:** its `Original_A43E_PostSteeringProgression` calls `Host_AEBA_OpponentBoundary` instead of `$AEBA`; that host function **only increments** `visualOpponentBoundaryHits` and returns. Consequently a successful P58 CPU/route diagnostic does NOT demonstrate this retail A/B conflict-avoidance behaviour. The real 16-byte routine requires no invented maths or effect backend and is a strong small later integration candidate.

## 2. NEW: per-car AI Turbo cooldowns are unequal, yellow receives the shortest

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

## 3. NEW host discrepancy: original non-generated input bypasses the CPU-specific post-steering branch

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

## 4. NEW missing setup: original `+$2D8` start gate prevents instant conflict flips

Retail original car construction at `$A23C–$A241` includes:

```asm
MOVE.W  #$00C8,$02D8(A5)       ; 200 initial task-local ticks
```

Pass 58 host live initialisation calls only original `$A1FC–$A21F` state seed, which stops **before** `$A23C`. The host live routine doesn't independently seed `+$2D8`, and it begins with zero-cleared task buffers. A direct current-P58 search finds only the **later reader/decrementer** of `+$2D8` in `Original_A43E_PostSteeringProgression`; no original constructor write. Thus adding `$AEBA` alone to today's build risks introducing conflict switching *immediately* where retail deliberately waits out the initial 200-count guard. Extract that six-byte retail seed (or the surrounding exact constructor slice) before enabling native swapping.

A timer is not 'AI difficulty' merely because it affects AI behaviour. The initial gate and later cooldowns belong to distinct fields: `+$2D8` gates opponent conflict checks; `+$312` is the car-indexed Turbo opportunity timer.

## 5. Original pit and finish exceptions, revisited only where they constrain A/B switching

At `$A3A2–$A411`, pit-demand bit 7 of `car+$2DE` can select Route C (`race+$18`) rather than the preferred `+$2EE` A/B candidate. During pickup (bit 1 plus horizontal band), the code can instead steer at the selected pit service X and the race's approach Y. `player+$26.w == $000D` blocks the normal Route C selection in this part of the routine; `$AA1C` handles this value in the race-finish/lap-status logic. It must not be conflated with per-car difficulty.

This is not re-investigation of the already documented pickup rectangle, speed limit, pit exit or Route C topology. The NEW integration point is: when the `$AEBA` A/B preference has been swapped, later pit selection to C **must not destroy the two stored A/B candidates**. After service/release, route admission can again draw from the current `$2EE`, which may no longer equal its initial polarity. A host rule that resets A/B from the initial race polarity on each pit exit could erase genuine AI decisions.

## 6. Practical standalone / retail parity boundary for subsequent passes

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

## 7. Later focused test contract (no Amiga needed now)

See `tests/AI_ROUTE_TEST_MATRIX.csv` for executable-pass *requirements*, not synthetic 'expected gameplay' predictions. The next actual runtime candidate should first seed the original `+$2D8`, restore the exact `$AEBA` instructions and separately record `+$2EE`, `+$2F6`, `+$2F2`, `+$2FC`, `+$300`, `+$2D8`, `+$312` and the caller's relevant opponent pointers. Use deliberately source-valid graph aliases to make equality deterministically reachable rather than waiting indefinitely for a natural car overlap. The native routine must be called only from the existing `$A48E` gate; **no random A/B coin flip**.

Suggested acceptance ladder:

1. **Bounded preflight:** with two distinct original descriptor pointers, invoke `$AEBA` and prove an exact reciprocal swap, no other car-field changes; then demonstrate `$A43E` no-swap when `+$2D8>0` and swap for equal next-waypoint pointer when `+$2D8==0`.
2. **Four-car live race:** native conflict event, then observe candidate change and independently later *active descriptor/next waypoint* re-acquisition; compare across all four car indices and both starting polarities.
3. **CPU pace parity:** same route graph, upgrades, turbo inventory, driver-mode flag and initial conditions; verify `$312` intervals and boost event requests for indices 0..3. Do not compare lap wins as an isolated test of a timer.
4. **Pit interruption:** ensure C route while requested, original release, prior A/B preference retained, and full subsequent nearest-node targeting. A/B descriptor snapshot before and after pit is essential.
5. **Manual parity:** verify original input branch does not secretly acquire the CPU-only A43E path through a host extra call. Optional legacy comparison under a separate diagnostic variant.

**Unresolved:** whether other original formulas make yellow harder (e.g. dynamic upgrades, decision latency, input mode, speed) and whether the tested four-car original schedule matches retail timebase. Keep these on the sole `Further Investigation` page, not duplicate backlogs.
