# Stage 3B Pass 36 — Original CPU route acquisition in the live car loop

**11 October 2026 — accepted on Amiga for route acquisition/pit functionality, NOT driving parity.**

## Accepted baseline

Owner's Pass 35 Amiga report: `PASS: A/B linked progression OK`, `PIT: A/B links advanced, stable`, `RC=0`. Both P keys worked: yellow entered its pit, then departed and rejoined a normal racing line. The direction/steering correction remained erratic. Pass 35 is preserved in its own ZIP.

## Purpose and exact source provenance

This pass specifically removes **newly invented live waypoint arrival/advance code** and gives authority over navigation targets to existing *original game instructions*. It is not yet the entire original race dispatcher.

| Source routine (retail runtime address) | Actual retained instruction range | Integration in Pass 36 |
| --- | --- | --- |
| `$A3A2` | `$A3A2..$A411`, followed by `$A412..$A43D` | Original CPU A/B/C selection, native direction and steering; called for each normal-road control update, rather than only on a host-detected route mismatch. Only external original BSR displacements relocated. |
| `$A4FE` | `$A4FE..$A53D` | Original stores active descriptor in `car+$2F2`; on matching `($18EC & 3) == car+$278`, invokes `$B0C0` and writes `car+$2FC`, `+$300`, and `player+$63`. |
| `$B0C0` | `$B0C0..$B105` | Exact original nearest-waypoint scan using retail coordinate/distance selection and signed six-byte link. Never replace with a fixed radius/threshold. |
| `$C878` | `$C878..$C8D1`, plus `$C8D2..$CCD1` LUT | Exact original direction mathematics, called by `$A3A2`. |
| `$A412` | `$A412..$A43D` | Exact original 8.8 heading/steering comparison. |
| `$A43E` | `$A43E..$A491` | Post-steering/progress and opponent checks retained; `$AEBA` remains an explicitly bounded host seam. |
| `$A492` | `$A492..$A4E7` | Exact lap/sequence processing. Retail `$AA1C` race-finish callback is host-bounded. |
| `$A4E8` | `$A4E8..$A4FD` | Original per-car tick cadence seed and data table. |
| `$A87E`, `$AA5A`, `$AAB0`, `$B042` | Exact already-proven original instructions with documented external seams | Control processor and world motion are retained, unchanged. |

All listed instruction slices were already present in the accepted Pass 35 package (fixtures accompany the source); Pass 36 **changes their call site and authority**, not the instruction bytes. The user did not supply a standalone `decrunched_main.bin`; no new undocumented binary was reconstructed.

### Removed host substitution

Pass 35 `HostAdvanceOneNativeRouteLink` used newly written `abs(carX − targetX) < 4` and `abs(carY − targetY) < 4` to decide arrival, then directly wrote `$2FC`, `$300`, player `$63`, and car `$316`. This was an approximation to the original game.

Pass 36 entirely removes that live calculation. `HostAdvanceOneNativeRouteLink` remains only for **legacy, nonvisual preflight** signed-link test coverage; live `TaskRound` skips it. Instead, in every normal road tick, `HostFeedOneRaceControl` feeds the existing P probe/input state to **original `$A3A2`**, which delegates to the original `$A4FE` with its original `$18EC` cadence and nearest-node `$B0C0` selection, and then to the original `$C878/$A412` steering. This may change visual behaviour. Native Amiga verification is required.

### Valid acceptance condition

The observer `HostObserveNativeA4FETarget` only reads `car+$300` after the original CPU routine has run. It records target-pointer changes for yellow **after** the pit release and **only while its active descriptor equals stored normal A/B**. It does not write route, position, speed, heading or waypoint target state. P36 requires four observed retail target changes, 100 sustained road-control ticks, P1→pit commitment→box→P2→release→A/B, and no switch back to C before reporting `$RC=0`.

This acceptance measures **native nearest-target updates**, not verified completion of four forward links or accurate movement. The earlier Pass 35 `visualPitABHops` counter now means retail `$300` changes, not host link hops. If the car visually loops or jitters, that remains a genuine failure regardless of return code.

## Remaining host boundaries / unresolved original extraction

- **`$A336/$A6FE` full original dispatcher** and exact task generation/yield cadence are *not* present; the host still schedules per-car calls and controls global `$18EC` advancement.
- **`$ACD8` original throttle-release/coasting** remains unextracted. `HostLiveCoastBoundary` is a no-op on live inputs (and signals error in preflight); restoring its original instruction block requires original source bytes and associated external closures, not an invented coasting formula.
- **`$AB68/$AEF0` terrain, car-to-car and car-to-wall collision** routines and genuine surface/recovery physics remain unintegrated. Illinois surface/recovery fixtures exist but are not sufficient to claim collisions work.
- The P-key service request and service-release handling are **diagnostic host adapters**, not the retail service request, fuel/repair/crew logic or actual service completion timer.
- Original controller/input producer and original graphics/compositing hardware paths remain out of scope for this pass. `$A3A2` receives valid-format test inputs supplied by the host.

Next *original extraction* target: locate and relocate the $A336 control dispatcher and $ACD8 coasting edge using original executable evidence, then build bounded tests for their dependency closures. Do not try to repair visual jitter with new steering or interpolation maths.

## Owner Pass 36 acceptance and driving regression

The owner tested P36 on Amiga and reported `Stage 3b P36: pass: native target progression`, `Stage 3b P36: pit: retail A4FE targets changes`, and `RC=0`. Pressing P to enter/leave pits worked and driving paths looked good. However, **steering-heading jitter was worse than P35**. The original route target changes are accepted; driving parity is explicitly **not** accepted. P37 isolates the original instruction-entry call graph by J toggle; no smoothing or guessed physics is introduced.
