# Stage 3B Pass 52 — Original two-wheel contact cadence

**Status:** Amiga candidate; owner acceptance outstanding. **Baseline:** Pass 51 user accepted 12 October 2026 (`RC=0`), confirming original `ABB0` heading/speed response and `ACA8` kick executed. Wall collisions were improved but still visually distinct from retail.

## Proven divergence in the accepted Pass 51 implementation

The retail call path at `$AB68..$ABAF` distinguishes **four wheel geometries** from **two surface contact responses**. In Passes 50–51, the host ran an original `$AF1E` routine for both of the remaining wheel geometries, so the same original speed-loss or class-1 position shift could happen two extra times per car update. These were *host scheduling substitutions*, not proven retail behaviour.

| Original address | Original action | Pass 52 |
|---|---|---|
| `$AB68..$AB91` | `$AEF0` wheel geometry, `$27A`, `$290`, `$2A6`, `$2BC` | Retained in `Original_AB68_FirstWheelStage` |
| `$AB92` | `BSR.W $AD0E`: original opponent-list collision walk | Still deferred; no fabricated substitute or unsafe list walk |
| `$AB96..$AB9F` | State bit-2 gate; skip wheel contacts when disabled | Restored in `Original_AB96_RetailContactDispatch` (branch target adapted to synthetic return) |
| `$ABA0/$ABA4` | `LEA $27A(A5),A4` / `BSR.W $AF1E` | Relocated original first contact call |
| `$ABA8/$ABAC` | `LEA $290(A5),A4` / `BSR.W $AF1E` | Relocated original second contact call |
| `$ABB0..$AC32` | Native class-1 flags, Recovery heading turn, speed penalty, and impact handling | Preserved from Amiga-accepted Pass 51 |
| `$ACA8..$ACD6` | Original impact cooldown and conditional vertical kick | Preserved from Pass 51 with event service seam documented |

**New source evidence:** `tests/fixtures/Stage3B_Original_AB96_ABB0.bin` contains precisely the 26 original bytes at `$AB96..$ABAF` from the principal decrunched retail executable (runtime address = main-image offset + `$1000`). Original bytes:

```
082D 0002 02DE 6600 00B8 49ED 027A 6100 0378
49ED 0290 6100 0370
```

The native source preserves the bit test and LEAs, while shortening the original `BNE.W` to the local bounded return and relocating the BSR offsets. The original `BSR.W $AD0E` just before this block remains deliberately absent until its linked-list ownership and side effects are integrated. Its absence is a known limitation and must not be represented as full retail contact closure.

## Effects and constraints

- **Removed:** two supplementary calls to `$AF1E` on wheel records `$2A6` and `$2BC`. This can change actual wall position and rough-surface velocity loss, not merely diagnostics.
- **Retained:** four `$AEF0` geometry calls for the distinct original wheel records; first-two-wheel native contact checks and already-accepted Pass 51 heading/speed/vertical impact logic; source-derived 40-byte Surface row stride and Recovery lookup; all existing route, pit, manual input and lap handling.
- **No invented physics:** no new bounce coefficient, speed multiplier, waypoint algorithm or Recovery vector computation.
- **No completed collision claim:** original `$AD0E` opponents, `$AD6A..$AEBA` car-to-car impulses, original event callbacks `$AC5C`/`$C784` and `$AFA6`, and the host-only screen guard are still integration tasks.
- **No separate engine-speed fix:** the owner's question about first-track engine power/cadence remains valid; this pass removes a provable over-application of contact routines but does not claim other runtime parity.

## Static verification and acceptance test

`build_pass52.py` retains the inherited static original-code byte checks and requires exactly two live `$AF1E` call sites, checks the original `$AB96` gate and both original wheel LEAs against the new fixture, and verifies the inherited rebound, surface, Recovery and input patterns. A mechanically encoded Amiga HUNK test candidate is included. No Amiga or BarFly runtime claim is made before the owner's test.

On Amiga, steer red manually (`T`, Left Shift, Left/Right) into a wall at an oblique angle. Compare bounce/recovery and speed loss with Pass 51 and the retail game. Drive on grass/rough cells to verify slowdown remains. Report all P52 console lines and `Echo $RC`; yellow pit test remains optional. A `P52 WALL`/`REBOUND`/`IMPULSE` line indicates only the stated branches or state writes, **not** full retail collision equivalence.
