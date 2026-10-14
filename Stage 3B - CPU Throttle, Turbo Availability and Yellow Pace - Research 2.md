# Stage 3B — CPU throttle, Turbo availability and yellow-car pace: research round 2

**Research:** 13 October 2026. **Mode:** reference/source preparation only; **no new executable or Amiga result**. Pass 58 remains awaiting Amiga testing. New facts were checked against the original main-game executable decrunched from `Disk.1`, the *existing* Pass 58 complete source and original Illinois fixture. Addresses are original retail CPU/runtime addresses (`main-image offset + $1000`). Exact source excerpts are in `evidence/`, with a hash/address manifest.

**Prior work not repeated:** six-byte waypoint encoding, route-record aliasing, original CPU direction table, `A/B` preference swap at `$AEBA`, `$2D8` opening delay, distinct `$A4E8` Turbo cadence per car, and general race/vehicle structure are settled on `[[Waypoint, AI and Car Behaviour]]`, `[[Live Race Memory and Vehicle Contexts]]` and the preceding `Stage 3B - CPU Route Preference and Opponent Pace Source Analysis` research pass. This page answers new questions: how a generated CPU vehicle behaves differently at bends; whether Pass 58 actually carries its boost requests; whether the original yellow car and the standalone demo initially see the same routes; and what the original player initialiser **actually** writes to upgrade descriptors.

## 1. New: original CPU cars tolerate 50% more heading error before suppressing acceleration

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

## 2. New: why Pass 58 cannot yet demonstrate yellow's Turbo advantage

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

## 3. New: original Illinois main-route Turbo-marker exposure is quite different on A versus B

Using the **existing** source-verified `Illinois_routes_stored.bin` (828 bytes; NOT re-extracted route encodings), traverse each route from its first decoded record following its original signed relative link until the first repeated pointer. Do not count physically appended branch records merely because they occupy a contiguous range. Results for the **main cycle**:

| Illinois route | Main cycle linked records | Bit-7 Turbo markers on main cycle |
|---|---:|---:|
| Route A | 34 | **24** |
| Route B | 34 | **14** |
| Route C | 37 unique before entering a downstream loop | **10** on that unique walk |

The complete visited record order, progress values and marked points are in `tests/Illinois_MainRoute_TurboMarkers.csv`; the verifier recomputes counts from the original fixture. For A and B the graph returns to the first record after 34 links. This is a **track-data/opportunity** difference, not a race result. Marker count does not equal number of Turbo uses: boost requires the `$312` timer, current stock, input rising edge, sufficiently frequent visits and eligibility at the moment the timer expires. Route C is not a normal alternative lane and its 10 should not be treated as an ordinary lap comparison.

## 4. New: original CPU/yellow starts on B on Illinois; Pass 58 demonstration starts it on A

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

## 5. Correction: original descriptor increment is **not** the initial upgrade amount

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

## 6. Result: no single source-proven 'yellow difficulty number' in these paths

The confirmed mechanisms are **separate**:

- **AI mode-dependent corner-throttle threshold:** `$A854`/`$A412`, ~1.5× tolerance when car status bit 0 is set (not unique to yellow).
- **Car-index Turbo cooldown:** `$A4E8`, shortest on index 2/yellow; depends on marker exposure, stock and executable Turbo-use path.
- **Starting route:** `$A1B6`, player grid Y relative to race polarity; not a hardcoded yellow advantage, and the current host changes it.
- **Physical route-marker opportunities:** original author-defined route data; A/B can be asymmetrical even on the same circuit.
- **Later upgrades/CPU shop:** previously documented weighting system for following events, not a newly identified direct AI skill scalar.

Nothing in this bounded routine set proves a separate global difficulty setting, a yellow-only straight-line top-speed multiplier, or a fixed steering precision modifier by car index. It would be incorrect to infer one from the timer alone. Other systems can still contribute; leave that as **one focused** unresolved item in `[[Further Investigation]]`, not a new parallel backlog.

## 7. Preparation for bounded future candidate passes (no tests required now)

1. **Input parity baseline:** snapshot per-car `player+$5F`, `car+$2DE` bit 0, Tyres `player+$A0`, actual `+$248`, current/previous controls `+$2E0/+$2E2`, and generated byte `+$2E1`. Keep original generated-vs-sampled branching and do not set bit 0 indiscriminately for human players.
2. **Turbo request closure:** follow `$A43E -> $2E1 bit0 -> $A8A0 current/previous word -> $A99E` in a bounded test with known Turbo inventory and mark one case of no stock, no rising edge and a genuine successful request. Integrate original duration/cap and explicit visual-event boundary separately. Never report complete Turbo from a standalone diagnostic counter alone.
3. **A/B conflict continuation:** the preceding pass already identified `$AEBA` and missing `$2D8` seed; preserve that finding. When enabled, inspect candidate `$2EE/$2F6`, active `$2F2`, nearest target `$300` **separately** and maintain retail timing gates.
4. **Route equivalence:** with original Illinois and original four player Y seeds, confirm yellow starts B; compare independent P58 visual test where yellow starts A. Do not change the owner-accepted visual positions without a separate target test.
5. **Upgrade/current amount and pace:** capture default descriptor **amount** and **increment** separately before and after retail initialization; check real `$24A/$24C` ceiling and total physics calls per elapsed retail-style tick. No subjective lap comparison until these inputs align.
6. **Quantitative AI performance, later:** measure heading-error suppression of bit7, stock-limited successful Turbo uses and route preference/retarget changes per car; compare like-for-like tyres, Turbo inventory, race clock and route path.

**Research confidence:** instruction/offset relationships and the host mask/flag mismatches are directly source-verified; marker counts and original-vs-host starting route are deterministic analyses of the original Illinois fixture. A hypothesis that these combine to make yellow consistently strongest remains **unproven** without retail-equivalent runtime inputs and actual Amiga execution. Do not build a difficulty slider or host AI substitute from this document.
