# Stage 3B Pass 67 — Original Two-Car Collision Continuation

**14 October 2026.** Current accepted baseline: owner-tested Stage 3B Pass 66 (`RC=0`). Pass 67 is **not Amiga-accepted** until owner testing. This is a pass-specific integration record. Continue to consult [[Live Race Memory and Vehicle Contexts]], [[Race, Car and Pit Runtime Structures]], [[Waypoint, AI and Car Behaviour]], [[Stage 3B - Original Race Effects and Event Tasks]] and [[Further Investigation]] for canonical behaviour and unclosed tasks.

## Why this pass matters

The previous native `Original_AD6A_OpponentImpulse` executed the original opponent broad-phase `$AD0E`, four native wheel-separation calls `$AECA`, vector calculation `$B066`, and `$AD6A..$AE0C` initial collision speed/heading change. **It then returned to its host caller at the location corresponding to `$AE0E`, omitting retail `$AE0E..$AEB7` entirely.** Thus a runtime report of `COLL` and `DMG` did **not** mean the entire two-vehicle impact response had run. The owner repeatedly observed deceleration without convincing car-to-car positional bumps.

## Original source restored

| Range | Size | Classification | Effect |
| --- | ---: | --- | --- |
| `$AE0E..$AEB7` | **170 bytes** | `ORIGINAL / LIVE-CALLABLE` | Genuine retail second-car interaction continuation. Previously omitted, now directly in live `$AD6A` path. |
| `$AEB8..$AEB9` | 2 bytes | `ORIGINAL / already-present local return` | Retail `RTS` at the end of restored contiguous collision path; not counted as newly extracted bytes. |
| `$AD0E..$AE0D` | existing | `RELOCATED / LIVE` | Previously executing original opponent scan, separation, speed/heading change, retail owner callbacks with external audio/effect seam. |

`tests/fixtures/Stage3B_Original_AE0E_AEB8.bin` has 170 source bytes, SHA-256 **`1a3e8e94de9dfb7ac71c8b27850989ea198b78afb39ba95d471ccdbbee969ff0`**. `tests/build_pass67.py` independently compares that file with bytes `$AE0E..$AEB7` of the verified 73,834-byte original main programme unpacked from `Disk.1`, then checks the actual produced HUNK CODE stream contains those source-exact 170 bytes immediately followed by the retail `RTS`.

After the existing `$AD6A` speed/impact response, this segment implements **source-proven opponent-state handling**. It distinguishes original CPU/human context via `car+$2DE` bit 0; manipulates the two-car A/B candidate pointers (`+$2EE/+$2F6`) in a conditional branch; alters both vehicles' relevant relative motion/position fields (`+$264/+$26C` and related coordinates), writes original impact/status bits (`+$2DF`) and other collision flags/field values according to the original 68000 branches. These are **not new host-computed bounce equations**. Branches are retained byte-for-byte, including signed and flag-dependent conditions, and the original `AEB8 RTS` is retained.

One **host observation only**, `visualP67OpponentTailCalls`, increments immediately before the original restored `BTST`; it does not alter a car or player field and the original `BTST` establishes the relevant subsequent condition codes. The P67 `PAIR` diagnostic distinguishes actual traversal into the new block from merely linking it. A positive result **does not prove** every interior conditional, car displacement, or collision animation has been observed. The existing `COLL` diagnostic continues to mean the original owner-speed/heading collision branch executed.

## Why pit entry remains an open issue

P66's fast CPU pit entry is not by itself proof that the original low-speed rule was bypassed incorrectly: the actual original `$A9D2..$AA1B` commits **CPU generated-control** cars (`car+$2DE` bit 0 set) without testing `$246` speed; the `<= $0100` speed check is for externally supplied/human input. The **standalone defect remains** that after bit-2 commitment, `HostAdvanceCommittedPitBox` schedules original `$A53E` movement, `$A6A8` refuelling/repair and release with **host-owned service admission timing**, instead of completing the original `$A336->$A53E->$A640->$A6D6` coroutine progression. Red manual intake, movable pit occupancy, crew injury and pit-facing corrections need source-driven completion. Do **not** impose an invented CPU speed cap in the name of retail parity.

## Testing

Copy `tests/Stage_3b_Pass67` and `tests/resource_39.bin` into one Amiga directory, run executable, wait for car-to-car contact, then right-click to exit and run `Echo $RC`. Expected normal marker: `Stage 3B P67 PASS: native target progression`, expected exit return `$RC=0` **if no regression**. New conditional marker:

- `Stage 3B P67 PAIR: original collision tail used` — genuine entry into the restored `$AE0E` block.
- `Stage 3B P67 PAIR: no two-car hit observed` — no such entry sampled; not an automatic failure.

The six P66 movement/lift diagnostic strings were adjusted to 47 printable bytes + newline for the existing fixed-48-byte DOS Write interface, so their output no longer runs together. All public pass labels have been advanced to P67; no car physics or source behaviour is changed for reporting.

## Known outstanding code, classified honestly

- **A/B switching:** `AEBA` candidate swapping and additional post-collision candidate changes are now both available, but original `PREF` event triggering and in-race A↔B manifestation still require genuine Amiga observation. A route-C pit transition is not an A/B swap.
- **Collision graphics:** original debris, fire, smoke and pit crew task **admission** is not equivalent to running their cooperative animation coroutines. The original event renderer/scheduler remains a separate missing subsystem.
- **Pit pickup/service:** genuine `$A9D2` gate is already called; host service scheduling remains temporary and does not yet establish a retail pit lifecycle. Avoid inferred low-speed behaviour for CPU mode; use source-proven branch rules.
- **Source scope:** **170 newly integrated ORIGINAL gameplay bytes**, dynamically reachable from the existing four-car collision path; no newly staged-only code is counted as completed extraction. The previously accepted original physics, Turbo, fuel and service leaves are retained unchanged.

## Provenance and reproducibility

Authoritative original `Disk.1` unpacked main image: **73,834 bytes**; SHA-256 **`f17172dab27fa5b33fc61ee26a8efe9a0628ca5fab8806c38b0a27e967c09e1c`**. Input: accepted `Stage_3b_Pass66.s`/HUNK/fixtures. Build `cd tests && python3 build_pass67.py`. All inherited opcode checks plus Pass 67 exact CODE parity and fixed diagnostic lengths must pass. The owner’s physical Amiga test is the final runtime acceptance authority.
