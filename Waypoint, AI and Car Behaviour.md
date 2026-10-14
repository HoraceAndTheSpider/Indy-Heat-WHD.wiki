# Waypoint, AI and Car Behaviour

Updated: 26 September 2026

This page is the canonical route/waypoint data reference. The six-byte encoding, explicit link topology and progress/sequence behaviour are settled findings and should not be re-researched without contradictory runtime or source evidence.

## Six-byte waypoint record

Stored bytes are complemented:

```text
runtime byte = stored byte XOR $FF
```

Decoded runtime record:

```text
+0.w  signed X
+2.b  low 7 bits = progress/sequence
      high bit   = separate proved AI Turbo marker
+3.b  signed Y
+4.w  signed Link Delta
```

Equivalent encoding view:

```text
runtime: [ Xhi  Xlo  progress  Y  linkHi  linkLo ]
stored:  [~Xhi ~Xlo ~progress ~Y ~linkHi ~linkLo]
```

or by field:

```text
X        NOT.W
progress NOT.B
Y        NOT.B
link     NOT.W
```

The Link Delta is the explicit signed displacement from the current record's runtime address to the next node:

```text
nextRuntimeAddress = currentRuntimeAddress + linkDelta
```

Physical `+6` succession is therefore **not** equivalent to the route link. Branches and backward links are genuine topology.

## Route descriptors and boundary records

Each race has three route descriptors. The descriptor start/end arithmetic defines the ordinary six-byte records plus an explicit boundary record at the descriptor end.

The parsed structure is therefore represented as:

```text
points[]       ordinary editable records
boundaryPoint  explicit record at descriptor end
```

The boundary record is not silently treated as another ordinary point. Retail descriptor ends can alias the next descriptor start, so ordinary records take address-resolution precedence where those addresses overlap.

Test-34 custom routes do **not** require the retail A/B or B/C shared-boundary alias: each authored route retains its own point 0 and explicit boundary in the custom route arena.

## The three route sets are not three simple standalone lanes

Older project shorthand described:

- Route A as the principal AI route;
- Route B as an alternate normal AI route;
- Route C as the service/pit route.

That wording is too simple and should not be used as a structural rule.

Retail inspection now confirms that **all three route sets contain ordinary lap-chain records plus appended branch/rejoin records**. These appended records can carry repeated sequence values and non-linear/backward links. Pit-related topology is therefore represented through the waypoint graph/branches rather than by treating Route C as one complete standalone pitlane.

Route A/B/C remain useful identities because the game has three descriptors and route-local data, and Route C has clear service/pit relevance. However:

```text
Route C != "all pitlane points"
Route A/B != "main circuit only"
```

When diagnosing pit entry, lap progression or route switching, inspect the actual link graph and progress values within the active route set rather than assuming physical record order or route letter alone defines the lane.

Stock route-count fingerprints remain:

| Circuit | A | B | C |
|---|---:|---:|---:|
| Illinois | 46 | 46 | 45 |
| New Jersey | 55 | 61 | 49 |
| West Canada | 56 | 67 | 47 |
| South California | 63 | 67 | 66 |
| East Canada | 76 | 77 | 53 |
| Indianapolis | 68 | 70 | 54 |
| Michigan | 71 | 77 | 71 |
| Colorado | 77 | 73 | 71 |
| North California | 49 | 46 | 42 |
| Kentucky | 82 | 80 | 77 |

These fingerprints remain useful historical/reference data only. WHDLoad test 50 no longer uses route counts to infer a retail template for `circuit_10+`, and current editor packages no longer export `template.bin`.

## Progress/sequence values

The low seven bits of `+2.b` are gameplay progress/sequence data, not display-only point numbers.

Retail routes contain:

- duplicated sequence values;
- route-local gaps;
- appended branch/rejoin runs;
- values that align approximately across A/B/C rather than simply matching physical record indices.

Consequently, “cleaning” route data must not blindly renumber every physical point.

The retail data shows that sequence gaps can be meaningful across routes: a sequence ordinal should not be assumed redundant merely because one route does not use it. Independent per-route compaction remains a runtime-test item on [[Further Investigation]].

## AI Turbo marker

The high bit of `+2.b` is a separate proved **AI Turbo** marker used by the AI path. It is route-specific data.

## Native AI route acquisition, target ownership and A/B switching (13 October 2026)

These are original 68000 instruction findings, distinct from the circuit-authoring waypoint byte format established above. The complete opcode transcriptions and original source extracts are retained on [[Stage 3B - CPU Route Steering and Difficulty]]; the original-car context contract is on [[Live Race Memory and Vehicle Contexts]]. **Pass 58 is owner-accepted on Amiga with `RC=0`; the following missing integrations are not thereby proven.**

### Nearest waypoint admission is a physical record scan, not route-link traversal

The original `$B0C0..$B105` scans **ordinary physical six-byte entries** from the selected route descriptor's base pointer; `descriptor+$08.w` is the ordinary-record count. The boundary record is **not** separately considered as a nearest candidate, although it remains a legitimate destination of a signed `waypoint+$04.w` link. Illinois has physical ordinary candidates A indices 0–45, B 46–91 and C 92–136; their respective boundaries at 46, 92 and 137 must not be included in the nearest scan. The source uses `DBRA` and six-byte stepping, not traversal of linked successor order.

Selection first admits candidates with `abs(dx)+abs(dy) <= 48`, then keeps the smallest squared distance `dx²+dy²`. At equal squared distance the first **physically stored** candidate wins. Where no ordinary point falls inside the limit, the retail routine can leave `A0` referring to the descriptor; it does **not** promise a null pointer or a safe synthetic fallback. `$A4FE` currently does not test a separate not-found flag before dereferencing `+$04.w`. Custom circuits must provide sensible ordinary waypoint coverage; neither a disconnected boundary record nor a nearest-candidate failure justifies rewriting a retail pointer as a host-chosen target.

`$A4FE..$A53D` always sets the selected active route descriptor `car+$2F2.l`, but only replaces `car+$2FC.l` (nearest acquired record) and `car+$300.l` (that record's linked next steering target) when `(A6+$18EC.w & 3) == car+$278.w`. These **three different temporal states** must be sampled separately on original cadence; do not force four-car simultaneous retargeting.

### Opponent-triggered A/B preferred-route pointer swap

The source at `$A43E..$A491` follows `car+$300.l`'s signed successor link and compares **pointer identity**, not X/Y proximity, with the other three cars' `+$300` steering target pointers, obtained using `car+$304/+$308/+$30C`. When the original `car+$2D8.w` gate has expired, equal pointers reach `$A48E BSR.W $AEBA`. The original constructor `$A23C` seeds `car+$2D8.w=$00C8`, so an immediate start-frame swap is not equivalent to retail operation.

The **complete original** `$AEBA..$AEC9` 16-byte preference swap is:

```asm
MOVE.L  $02EE(A5),D0
MOVE.L  $02F6(A5),$02EE(A5)
MOVE.L  D0,$02F6(A5)
RTS
```

It swaps the original A/B preferred descriptor pointers `car+$2EE.l / +$2F6.l`. It does **not** immediately rewrite `+$2F2`, `+$2FC`, `+$300`, route C or any authored route link. `$A3A2` subsequently chooses the preferred route unless a genuine pit condition selects C; `$A4FE` stores the selected descriptor and retargets according to the phased reacquisition gate. Pass 58 currently redirects this retail call to `Host_AEBA_OpponentBoundary`, a **counter-only stub**, so this exact behaviour is a bounded subsequent native extraction task.

### Original CPU-mode Tyres calculation, corner drive and Turbo requests

The original `$A854` writes `car+$248.w` from `player+$A0.w` Tyres with base `$0280 + 40 × amount`, then increases the result by **50%** (with the original word arithmetic) when generated/CPU mode `car+$2DE` bit 0 is set. This is **both** the steering turn increment used by `$A8A0` for opposing input bits 1 and 3 (subject to `A6+$42A4` steering enable) and the heading-error tolerance used in `$A412` to suppress acceleration on demanding corners. It is not a universal yellow-only difficulty factor. Original `$A1E0/$A1E8` classifies CPU mode using `player+$5F`; Pass 58's live host clears `car+$2DE` and therefore does not retain native CPU-mode steering authority yet.

`$A4E8` seeds per-car AI Turbo cooldowns in order 400, 380, **340 (car index 2 / yellow)** and 360. At an eligible marker (high bit at the original waypoint's `+$02.b`), `$A43E` requests Turbo on generated input `car+$2E1` bit 0. Actual activation is stock-limited (`player+$34`), obeys current/previous input-edge rules in `$A8A0/$A916`, and depends on native `$A99E/$A98C` countdown/effect handling. Pass 58's generated-control host adapter masks `$2E1` with `$008A` and therefore discards this request; don't infer that Turbo opportunities or yellow's actual pace have been accepted. For Illinois main-cycle ordinary records, Route A has **24** Turbo-marked nodes and Route B **14** (34 linked main-cycle nodes apiece); initial original Illinois CPU/Y-side choices and the P58 demonstration are not identical, so comparisons must control route as well as upgrade stock and cadence.

The P58 red manual-controller adapter also invokes `$A43E` after route acquisition, whereas the original `$A382` sampled-input dispatch bypasses that CPU post-steering branch to `$A492`. Restore/test the original human/CPU dispatch independently; do not change lap or pit behaviour while correcting CPU-mode classification.

### Source-first nearest/admission and route acceptance matrix

The following are **test requirements, not claimed Amiga results**. No special host fallback or artificial A/B switches may be substituted for the retail opcodes.

```csv
test_id,setup,source-predicted result,target-runtime observation required
N1,two ordinary points; one boundary placed exactly at car position; all ordinary >48 Manhattan,boundary not admitted; B0C0 returns descriptor pointer,log A0 in source-level preflight; avoid deref invalid target in diagnostic
N2,one ordinary point; car position exactly 48 horizontal units away,ordinary record accepted,log A0 selected address equals ordinary
N3,one ordinary point; car position 49 horizontal units away,descriptor pointer remains unchanged,log no-candidate rather than asserting safe route
N4,two ordinary points tied for least squared distance in radius,earlier physical record wins,log selected physical index
N5,"valid A/B descriptors, swap preferred route on non-matching scheduler phase","+$2F2 can change, +$2FC/+$300 remain old",snapshot five car route pointers and global phase
N6,same input on matching phase,B0C0 called; +$2FC nearest and +$300 next linked,snapshot physical-node membership and link destination
S1,"Tyres0, bit0 CPU vs ordinary; same bit1 steering control, $42A4 nonzero",heading delta +960 vs +640 word units,log +$248 and pre/post +$272; no acceleration/speed adjustment
S2,same as S1 but $42A4 zero,zero heading step in either mode,log unchanged +$272
S3,"heading error near 15–20 degrees, otherwise same tyres/input",CPU continues generated throttle but ordinary may clear it,log +$2E1 bit7 before +$A8A0; compare original phase
```

```csv
case,original_entry,setup,expected_native_fields,acceptance_boundary
swap_direct,AEBA,candidateA != candidateB,2EE becomes old 2F6 and 2F6 old 2EE; no physics writes,source-exact bounded test
conflict_timed_out,A43E,2D8 positive; successor equals opponent 300,2D8 decremented and no swap,do not force helper
conflict_equal,A43E,2D8=0; own successor pointer equals other 300,AEBA swap occurs,only when native gate met
conflict_non_equal,A43E,2D8=0; nonmatching opponent pointers,no swap,pointer not coordinate equality
opponent_links,A43E,all 304/308/30C point to distinct valid car contexts,compare all three opponent 300 pointers,four-task ownership prerequisite
retarget_after_swap,A3A2_A4FE,2EE/2F6 already swapped; phase 18EC low2 != car278,2F2 selected changed but 2FC/300 not necessarily refreshed,do not invent immediate nearest rebind
retarget_phase_match,A4FE,18EC low2 == car278,2FC/300 native nearest-node refreshed,requires original position/route candidate
pit_interruption,A3A2,bit7 requested + not finish sentinel; candidate pointers already swapped,C selected without corrupting 2EE/2F6,finish state and service flags must be genuine
turbo_idx0,A4E8,car278=0,312=0x0190 (400),fixed source table
turbo_idx1,A4E8,car278=1,312=0x017C (380),fixed source table
turbo_idx2_yellow,A4E8,car278=2,312=0x0154 (340),not a speed or difficulty scalar
turbo_idx3,A4E8,car278=3,312=0x0168 (360),fixed source table
marker_turbo_request,A43E,312 expiry and current waypoint progress has bit7,generated control bit0 set and 312 reseeded,compare with same turbo stock
manual_branch,A382,input mode bit0 clear,sample player+20 and branch to A492 without A43E,host extra red call must be isolated
```

Original Illinois fixtures previously staged for these comparisons: `Illinois_race.bin` 130 bytes, SHA256 `f3f1e713535e519207060c7973447ca649b32e735244ad9289a8dc457f786c9c`; `Illinois_routes_stored.bin` 828 bytes, SHA256 `5c810c2b2d146534421641f96ffe0557008504fdd0d7590c64d65f86a0ee8735`. The underlying retained source is the original `Disk.1` and the accepted fixture set, not the temporary `research/evidence` directory.

## Human lap validation

Human lap counting is waypoint/progress based. It is not triggered by crossing the displayed flag position, the start-grid origin or the newly discovered pit-pickup rectangle.

The core runtime path around `$A494..$A4C8` does the following:

```text
car+$2FC.l -> current waypoint record
current progress = waypoint+$2.b & $7F
previous progress = car+$316.b
car+$316.b = current progress
```

The helper around `$A4CC..$A4E6` treats a new progress value in the low wrap range as a possible lap transition:

```text
new progress < 4
```

It then applies a route-specific safety setting before accepting the forward wrap. `car+$2F2` is the currently active `$0C`-byte race route descriptor, so its `+$0A.b` is exactly:

```text
Route A = race+$0A.b
Route B = race+$16.b
Route C = race+$22.b
```

The game arithmetic-shifts that byte right once and compares the previous sequence against the result. In plain terms the setting means:

> Only count a return to sequence 0–3 as a lap if the car had previously reached at least this sequence.

For example, with a minimum previous sequence of `30`:

```text
12 -> 2   not a lap
35 -> 2   can be a lap
```

All 33 retail route descriptors store zero, so the stock game normally accepts the low-range transition without an additional late-sequence minimum. The stored descriptor byte is twice the displayed setting; a human-facing value of `30` is stored as `$3C`. The useful authored range is `0..63`.

Sequence `0` is not uniquely required. The lap helper recognises any new sequence `0`, `1`, `2` or `3`. A route with no `0..3` value at all will therefore not generate a normal lap wrap, and the minimum-previous-sequence setting cannot substitute for that missing low-range value.

A valid forward wrap increments:

```text
car+$318.w
```

The same helper is then used with the old/new values exchanged so a valid reverse wrap can reject/decrement progress rather than granting a lap.

Therefore a working start/finish topology must provide a coherent **late-sequence -> 0/1/2/3** transition through every branch the human car can actually follow.

This is especially important around pit branches. A branch can physically cross the same area as the main circuit yet behave differently for lap counting if its sequence history reaches the low values through a different link/progress path.

Editor v0.113 exposes this per route as **Minimum previous sequence for lap**. `0` preserves retail behaviour. The editor persists the three values explicitly in `route_settings.bin`. WHDLoad `1.3 test 50` applies that sidecar for `circuit_10+`; the three descriptor guard bytes are explicit custom data.

### Pit-pickup region is separate

A rectangular positional test does now exist in the race code, but it is for pit pickup:

```text
race+$2C/+2E/+30
```

It must not be confused with a start/finish checkpoint. See [[Race, Car and Pit Runtime Structures]].

## Custom circuit 14 relevance

The current `circuit_14` retains Illinois route shape and many sequence/link semantics but has moved physical waypoint coordinates.

Its earlier development packages used Illinois-derived Pitlane values, and that pickup rectangle overlapped several appended Route-A/B/C records near the low/high sequence transition. This made two previously confusing symptoms compatible rather than contradictory:

1. the main road could activate genuine pit behaviour because it lay inside that race-level pit region;
2. lap counting could differ between the normal-road and pit branch because the human lap state follows the actual waypoint link/progress sequence traversed.

Current `$74` package exports carry the Pitlane values explicitly and test 50 consumes them; this is therefore historical evidence about the geometry/value choice, not a current runtime inheritance requirement.

The successful CPU lap count does not prove the human branch is correct: AI route/state selection can follow a different graph path from the human car.

## Relocation history: tests 16, 17 and the test-34 resolution

This history is retained because it explains why earlier conclusions must not be reapplied out of context.

### Test 16 — failed private relocation

The user's edited `circuit_12` retained Illinois topology `46/46/45`. Modest coordinate edits around sequence 10–20 were structurally valid.

Test 16 relocated waypoint/pit structures into slave-local storage. Cars immediately drove incorrectly and laps could not validate.

That experiment proved that simply copying records to arbitrary private storage without reproducing the game's full descriptor/link/runtime contract was unsafe.

### Test 17 — original-address proof

Test 17 wrote the package's stored/complemented records into the **original Illinois waypoint addresses**. Runtime behaviour then worked correctly.

This proved the package stored-byte encoding was valid and isolated the test-16 relocation implementation as the fault.

### Test 34 — current custom route arena

The current architecture no longer depends on patching every custom route back into the original retail spans.

Test 34:

```text
loads IHWP at $94000
validates and decodes complemented records
compacts/rebuilds the route runtime layout
rebuilds relative links
repoints the three active route descriptors
retains each route's own point 0 and boundary
applies the three authored lap guards from mandatory `route_settings.bin` for `circuit_10+`
clears the adjacent currently unconsumed descriptor-tail bytes rather than inheriting them
```

This is the current custom-route model. Therefore the old statement “arbitrary waypoint relocation is impossible” is too broad; the actual lesson is that relocation must reproduce the complete runtime descriptor/link semantics.

`race+$6C.l`, the Route A/B Y-sign polarity selector, is not part of the three route descriptors themselves. Its meaning is settled on [[Race, Car and Pit Runtime Structures#Route A/B Y-sign polarity selector]]. The current editor stores it explicitly at `race_setup.bin +$70`, and WHDLoad test 50 applies it to the clean custom `$82` record. The user has runtime-tested both polarity states on a custom circuit.

## Normal driving direction versus Recovery direction

The `+3` track resource is a 40×28 recovery/collision heading field. It is **not** the normal `$38` racing-car rotation source.

Normal car presentation uses the vehicle/driving heading, quantised through the established 32-step `$38` formula, with perspective selected from projected screen Y. See [[Race Presentation and Graphics Resources]].
