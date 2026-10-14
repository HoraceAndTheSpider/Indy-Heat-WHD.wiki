# Stage 3B — Nearest waypoint search and route reacquisition (research round 3)

**13 October 2026.** Source/documentation preparation, **not a Pass 59 build**. The newest owner-tested executable remains Pass 57 (PASS lines, numerical RC not reported); Pass 58 still needs Amiga execution. No game code, editor, GitHub or Dropbox file was changed in this research. Original runtime addresses in this page use decrunched main-game image address = image offset + `$1000`.

**Research boundary:** The Wiki already settles six-byte waypoint format, relative link topology, three route descriptors, boundary-point semantics, A/B opponent-preference swapping (`$AEBA`) and `$2D8` swap cooldown. This round does **not** rederive those. It resolves the **nearest-target scan count and priority**, **search failure representation**, and **timing of active route vs steering-target rebinding**, for later integrations. Evidence comprises the existing original slices `$B0C0–$B105` and `$A4FE–$A53D`, and the accepted Pass 58 owner-source baseline; SHA256 manifests and deterministic source-model checks are included.

## 1. Correction to the previous nearest-search description: the boundary record is NOT examined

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

## 2. Actual closeness ranking is spatial, with a separate absolute cutoff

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

## 3. Important failure contract: no in-radius candidate is NOT returned as NULL

On entry, `A0` contains the **descriptor pointer**. The scan only replaces `A0` when a candidate beats the current best. There is no separate 'not found' sentinel, no fallback to the nearest outside 48, and no error return in this leaf. If **all** ordinary points fail the cutoff, the routine returns with `A0` still pointing to the route descriptor.

At `$A4FE`, a nearest-acquisition phase then stores this pointer in `car+$2FC` and reads `+$04(A0)` as though it were a selected waypoint's signed link. In the no-candidate case that word belongs to the **descriptor's address fields**, not to a waypoint. The source shows the risk of a bad next-target pointer; a later crash or broken navigation is **possible**, but no such failure has been demonstrated on the owner's Amiga in this research. This is particularly important for sparse/custom waypoint authoring and for the initial grid location.

Future admission tests should instrument `A0` *before* storing `+$2FC` and compare it with the selected route's ordinary-record interval. Such an observer can be purely diagnostic; do not add a host-made fallback target to an extraction whose purpose is preserving retail behaviour. A failure case should be an explicit setup-data problem to investigate rather than silently coerced.

## 4. Separate three temporal states (the source says they can differ)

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

## 5. Three bounded later tests (not implemented by this documentation pass)

1. **Static nearest-search proof:** an isolated route with two ordinary records and one boundary: position nearest only to the boundary must *not* select it; equal-distance ordinary records must prefer physical first; cutoff at 48 inclusive and 49 excluded. The included Python `tests/verify_route_admission.py` reproduces these *instruction-established* rules on test data and validates the source bytes. This is an independent model/fixture test, **not a 68000 execution test**.
2. **Four-car active-route/target trace:** restore the genuine A/B conflict swap and `$2D8` initial gate already researched. Record per task `+$2EE/+$2F6/+$2F2/+$2FC/+$300/+$278`, global `+$18EC`, and `B0C0` return inclusion. Intentionally position two cars on the same waypoint pointer to force a conflict, and verify target reacquisition only when the car's phase matches. Do not alter existing contact physics or speed.
3. **Custom route safety:** feed circuits with short/long gaps, very close double points, appended branch runs, and separate boundary records. Assert the original nearest routine sees every **ordinary physical** point and no boundary; make graph-following tests separately for the link cursor. A future *editor validation rule* can warn about out-of-range start/recovery positions, but a source-extraction pass should not rewrite game selection logic.

### Status and source parity

`evidence/Original_B0C0_B106.bin` and `evidence/Original_A4FE_A53E.bin` are bytes retained from the previously extracted and source-verified Pass 58 suite; their SHA256 fingerprints appear in the manifest. The research verifier checks distinctive native opcodes and the exact Illinois descriptor/route counts, plus the synthetic exclusions/ties/radius/fallback tests. No execution time, route-switch frequency or actual AI opponent victory probability can be inferred from static source alone.
