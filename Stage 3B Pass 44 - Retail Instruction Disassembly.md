# Stage 3B Pass 44 — Native 68000 Instruction Disassembly

## Owner objective and scope

This is an **assembly-source extraction** milestone, not new vehicle physics.
Previously, some executable code was represented as `dc.w` hexadecimal opcodes.
Those words executed the original bytes, but were **not a disassembly**.
Pass 44 converts 21 original retail instruction ranges (approximately 738 bytes)
into explicit Motorola 68000 mnemonics. No original calculation, branch,
register operation or data format was replaced.

Original game addresses are source provenance offsets; **they are not fixed
load addresses for this standalone HUNK**. The standalone test remains relocatable.

## Original code now expressed as mnemonics

| Original retail address | Extracted assembly label / use | Scope and qualification |
|---|---|---|
| `$A1B6..$A1DF` | `Original_A1B6_InitialABSelection` | Initial route A/B sign-polarity selection; preserves race+$6C. Synthetic return. |
| `$A53E..$A545` | In `HostAdvanceCommittedPitBox` | Original speed-zeroing instructions; followed by host timing seam. |
| `$A55E..$A57D` | `Original_A55E_PitBoxQuarterStep` | Full two-axis 16.16 quarter-step calculation; synthetic RTS at boundary. |
| `$A58A..$A59F` | `Original_A58A_PitBoxSnap` | Exact pit-box coordinate snap / velocity clearing; synthetic RTS. |
| `$A262..$A277` | `Original_A262_EngineSpeedCap` | Original speed-cap preparation; synthetic RTS. |
| `$A38A..$A395` | `SampleRetailControlWord` | Pointer-indirected raw player input read; test counter and RTS are host code. |
| `$A9D2..$AA1B` | `Original_A9D2_PitCommitment` | Retail timer/speed/pickup checks and commitment bit. |
| `$A854..$A87D` | `Original_A854_TyreHandling` | Original tyre/handling calculation and internal branching. |
| `$A87E..$A89F` | `Original_A87E` | Original CPU/manual input dispatcher; other callees include pending host service seams. |
| `$A412..$A43D` | `Original_A412_CPU_TurnDecision` | Original signed heading difference, steering bits, speed/turn gate. Synthetic RTS. |
| `$A492..$A4CB` | `Original_A492_WaypointProgress` | Original lap sequence update; BSR to retail finish routine `$AA1C` still host bounded. |
| `$A4CC..$A4E7` | `Original_A4CC_WrapDecision` | Original progress-wrap guard; `CMPA.L A6,A7` is a real instruction, not data. |
| `$A4E8..$A4F5` | `Original_A4E8_CarCadence` | Original per-car timing calculation and PC-indexed lookup. |
| `$A4F6..$A4FD` | `Original_A4E8_TimerTable` | Four genuine original lookup words, properly retained as `dc.w` data. |
| `$A4FE..$A53D` | `Original_A4FE_RouteAcquire` | Original selected route/target assignment; relocated BSR to `$B0C0`. |
| `$AA5A..$AA83` | `Original_AA5A_Core` | Original speed arithmetic; **artificial RTS remains** because `$AA84+` tail is not yet integrated. |
| `$AAB0..$AB21` | `Original_AAB0` | Original physics position/vector integrator, including signed state and 16.16 updates. Relocated BSR to `$B042`. |
| `$B042..$B065` | `Original_B042` | Original trig-table vector projection; relocated PC-relative LEA to original E310 lookup. |
| `$B79C..$B7AD` | `Original_B79C_QueueWrite` | Original graphics command queue writer. |
| `$C776..$C77D` | `Original_C776_Request` | Original allocator request operands; synthetic RTS instead of retail external allocator. |
| `$C7FC..$C807` | `Original_C7FC_C807` | Original scheduler epoch field setup; synthetic RTS. |
| `$CD0C..$CD17` | `Original_CD0C` | Original coroutine yield / task switch; full original RTS included. |

## Byte-for-byte parity

The packaged HUNK was assembled mechanically from the supplied P44 source.
Before renaming runtime messages, the resulting entire executable HUNK was
**identical byte for byte** to Pass 43's HUNK (45,556 bytes), including all
instruction operands, internal branch displacements, CODE/BSS sizes, BSS
relocations and original lookup fixtures. After relabelling the runtime to P44,
only 40 ASCII character bytes differ: the former P40 screen title and 39 P43
status-message labels. All executable instructions and relocation tables remain
identical. This is a static check, not a claim of user Amiga acceptance.

## Mandatory extraction discipline

- Executable 68000 instructions must be represented by **assembly mnemonics**,
  with correct operand sizes/registers/conditions and original address labels.
- Use `dc.b/dc.w/dc.l` only for genuine lookup tables, literals, object data,
  graphics or other non-instruction data once the region has been disassembled.
- Preserve original branch targets, register expectations, implicit flags and
  effects. A `BSR` into an extracted retail *block* does not prove the retail
  game originally had an independent callable routine there.
- Synthetic `RTS` and host boundary calls must be marked explicitly; they are
  not retail instructions even when adjacent instruction bytes are exact.
- Host-owned viewport guard, P/T key adapters and other diagnostic logic are
  **not** original Indy Heat gameplay code.

## Still represented as executable `dc.w` and NOT YET disassembled

Source labels remaining for later genuine mnemonic extraction include:
`Original_A3A2_CPUGeneratedControl`, `Original_A8A0`, `Original_A916`,
`Original_A94A_A98B`, `Original_B0C0_Nearest`, `Original_C878_CPU_Direction`,
`Original_A43E_PostSteeringProgression`, `Original_481C_DrawRowPrep`,
`Original_B082_WorldToScreen`, `Original_AB22_NormalFrameGuard`,
`Original_AB2A_NormalCarFrame`, `Original_CDF4_CE33` and other retained slices.
Their current `dc.w` statements **are machine-code placeholders**, not lookup
or user-data blocks. Do not describe them as fully disassembled ASM until
converted and parity-checked. Actual E310 and C8D2 lookup tables remain binary
fixture data and should not be converted into instructions.

## Still unintegrated retail functionality

Native contact/off-road physics, original car-to-car collision impulses,
retail edge control, `$ACD8` coasting and normal pit service/refuelling require
further original disassembly and caller integration. Pass 44 does **not**
implement guessed approximations for any of these. The current temporary red
boundary and read-only Surface/Recovery sampling continue unchanged.

## Acceptance test

Compile `tests/Stage_3b_Pass44.s` with BarFly, run `Stage_3b_Pass44`
from `tests/` alongside `resource_39.bin`, allow four cars to drive, optionally
press T for red manual input and optionally P for pit, then right-click to exit.
Report P44 status and `$RC`. No pit test is compulsory unless P was pressed.
