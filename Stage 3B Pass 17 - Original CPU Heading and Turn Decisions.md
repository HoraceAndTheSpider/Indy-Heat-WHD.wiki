# Stage 3B Pass 17 — Original CPU Heading and Turn Decisions

Updated: 10 October 2026. **ACCEPTED on native Amiga — owner confirmed `Stage 3B P17 PASS: Illinois native CPU waypoint direction` and `$RC=0`.** Owner confirms Pass 16 ``Stage 3B P16 PASS: Illinois original waypoint acquisition`` and ``$RC=0``. Earlier Passes 4–15 are accepted.

## Bounded original routine extraction

The original CPU-directed relative heading calculator at runtime `$C878..$C8D1` is a 90-byte arithmetic routine with no nested calls, followed by the exact `$400`-byte `32 × 32` retail directional table at `$C8D2..$CCD1`. The instruction at `$C8B8` is `MOVE.B ($18,PC,D2.W),D0`: relative to the extension word at `$C8BA`, this points to `$C8D2+D2.w`. **The entire original table is required.** This path is independent of the original `$E310` vector/movement table, which remains unmodified in Pass 17.

The source-proven caller around `$A3FA..$A412` places the acquired linked waypoint X/Y into `D0.w/D1.w`, the car's signed integer world X/Y into `D2.w/D3.w`, calls `$C878`, then enters `$A412` to compare the target heading against `A5+$272.w`. The original `$A412..$A43D` 44-byte instruction span shifts the heading, chooses **bit 1 or bit 3 of `A5+$2E1.b`** for relative turning, and clears the drive-enabled bit 7 if the turn error is larger than the original `A5+$248.w` handling threshold. The harness enters exactly that bounded span and uses a synthetic RTS before `$A43E` because the remaining countdown/route-arrival/control code is not yet integrated.

## Test and pointer ownership

The native test preserves every Pass 16 task, input, steering, movement, lap and waypoint-acquisition check. After `$A4FE` and `$B0C0` acquire original Illinois nodes, Pass 17 reads their *actual* linked targets from each car's `+$300.l` and integer positions from `+$250/+$258`. It runs the exact original `$C878` direction code and `$A412` turn comparison on the independently allocated per-car `A5` context. Four sign/quadrant scenarios are checked, twice across the host-owned arena's two allocation generations. The CPU heading is not produced by a JS approximation or host steering heuristic. The test doesn't call arbitrary original hardware addresses or touch the retail allocator.

The host currently supplies the entry to the pure CPU heading leaf, seeds original bit 7 and supplies the existing `+$248` handling rate. This is *not* proof that the full original `$A3A2` AI state machine, its `$C878` call order, dynamic waypoint-arrival detection, `$A53E` controls or per-frame CPU inputs have been integrated. The full dispatcher and its branches are the next extraction target. Original `$AA1C` finish, collision, `$B8A8` allocation and original task retirement remain separately deferred.

## Exact byte fixtures and build

- `Stage3B_Original_C878_C8D2.bin` — 90 bytes of retail code.
- `Stage3B_Original_C8D2_CCD2_Table.bin` — original 1024-byte CPU-direction table (all 32×32 entries).
- `Stage3B_Original_A412_A43E.bin` — 44 bytes of original steering-decision instructions.
- `.s` is authoritative for BarFly, HUNK is mechanically encoded and statically checked. Native runtime PASS/$RC=0 confirmed by owner on 10 October 2026.

Build from `tests/standalone68k` and run `Stage3B_Pass17_IllinoisNativeCpuDirectionSmoke`, then `echo $RC`. Expected `Stage 3B P17 PASS: Illinois native CPU waypoint direction` and `0`.

Add Pass 17 acceptance to the existing extraction manifest only after the owner's Amiga observation. Keep outstanding AI-dispatcher and collision investigation on **the one** `Further Investigation.md` page.
