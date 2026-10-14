# Stage 3B Pass 12 — Illinois Motion Integration

Updated: 10 October 2026. **Status: native Motorola 68000 candidate, not yet accepted on Amiga.**

## Accepted input and scope

Owner reports **Stage 3B Pass 11 passed on the Amiga with `echo $RC = 0`**. Pass 11 had already installed the original `$82` Illinois race record, route A/B/C pointers, four `$16` pit records, raw `$1180` Surface and `$0460` Recovery maps, and four original `$CDF4..$CE33` scheduler-admitted A5 coroutines. It also repeated construction safely using a host-owned arena. This pass inherits that established foundation; the entire headless circuit setup is retained, not replaced by a PC simulation.

**Pass 12 question:** can the four retail-format A5 contexts created by the original scheduler run original, relocated integer speed and displacement routines repeatedly, while reading the bound Illinois route/pit context, using the accepted `$CD0C` scheduler and host-owned safe allocation/reuse?

No assertion of a complete race, AI, pit servicing, lap progression, collision, graphics, interrupt timing or original retail heap has been made.

## Exact source boundaries and relocation

The test uses **unmodified original Motorola 68000 instruction bytes** for each bounded core, apart from explicitly identified relocation displacements:

| Retail runtime range | Byte count | Execution and relocation policy |
|---|---:|---|
| `$AA5A..$AA83` | `$2A` / 42 | Exact forward-speed arithmetic. An explicit *synthetic RTS after the original bytes* skips the separate `$AA84+` conditional effects tail. This is the same boundary previously **Amiga-accepted in Pass 6**; it is **not** the whole original `$AA5A` routine. |
| `$AAB0..$AB21` | `$72` / 114 | Complete original movement/displacement integrator; one original `BSR.W $B042` branch retargeted to the relocated `$B042` body, no other opcode or branch modified. |
| `$B042..$B065` | `$24` / 36 | Original vector calculation; one `LEA $E310(PC),A0` displacement retargeted to the relocated exact table. |
| `$E310..$E58F` | `$280` / 640 | Exact immutable original signed integer lookup table; no approximated sine/cosine values. |
| `$CDF4..$CE33`, `$C7FC..$C807`, `$CD0C..$CD17` | as Pass 11 | Previously accepted scheduler admission, epoch metadata and cooperative A5/A7 switch, unchanged. |

Original reference slices and the exact table are supplied in `fixtures/` alongside the Illinois original-data files. All routines run on the Amiga Motorola CPU, not JavaScript. Source is standard BarFly-compatible Motorola assembly. A mechanical HUNK is supplied for convenience and receives structural checks, not claimed hardware acceptance.

## Native test setup

**Host-controlled, deliberately fixed movement inputs** (same values previously used by accepted Pass 6):

| Car | Original A6 car slot | Acceleration `+$244.w` | Cap `+$24C.w` | Initial speed `+$246.w` | Direction `+$272.b` | Selected route |
|---|---|---:|---:|---:|---:|---|
| 0 | `+$45BE` | `$0040` | `$0100` | `$0000` | `$00` (+X) | A |
| 1 | `+$45C6` | `$0060` | `$0100` | `$0000` | `$40` (+Y) | B |
| 2 | `+$45CA` | `$0080` | `$00C0` | `$0000` | `$80` (−X) | A |
| 3 | `+$45C2` | `$FFE0` | `$0100` | `$0080` | `$C0` (−Y) | B |

All four car locations `A5+$250/+258.l` are **seeded from the actual Illinois race record `race+$62/+66.l`**: `X=$FFC10000` (−63), `Y=$FFE70000` (−25). This proves an actual live circuit pointer is consumed for the initial movement values, but it does **not** reproduce the full original grid placement or car-to-car grid spacing. `A5+$2E6` points to each established A6 player record, `+$2EA` to the matching original pit record, `+$2F2` to the A/B route descriptor and `+$2FC` to its first decoded waypoint. The A/B selection is an explicit fixture, **not a claim that retail `$A194` chose that route**; the retail `$6C` polarity and per-car constructor choices are still future integration work.

Before motion each task checks its `+$2F2/+2FC` route/waypoint link, original `+4.w=6` link delta, pit pointer and active race data. Each task then loops through original speed arithmetic, original vector/position integration and original `$CD0C`, yielding to the AmigaDOS host after every update. The host deliberately supplies exactly four pulses across the four contexts; it does not install or call the retail custom-chip level-3 IRQ. A5's `+$2DA` is used as a **test-only update counter**, not as an authoritative game field; it is explicitly reset in each new arena cycle.

## Deterministic original integer-law acceptance values

After **four scheduler pulses** per car, positions/speeds must be exactly:

| Car | Final speed `A5+$246.w` | X `A5+$250.l` | Y `A5+$258.l` | Position change (16.16) |
|---|---:|---:|---:|---|
| 0 | `$0100` | `$FFC38000` | `$FFE70000` | X +2.5 |
| 1 | `$0100` | `$FFC10000` | `$FFEA2000` | Y +3.125 |
| 2 | `$00C0` | `$FFBE4000` | `$FFE70000` | X −2.75 |
| 3 | `$0000` | `$FFC10000` | `$FFE64000` | Y −0.75 |

These numeric movements are consistent with the independently Amiga-accepted synthetic Pass 6 speed/movement results, but now execute through four **original scheduler-admitted** A5 contexts with the original Illinois source data bound. The test compares each final signed 16.16 register field exactly, checks `A6+$18E8=4`, verifies four entry counts and nonzero original route/pit pointers, then repeats the entire movement scenario after an epoch increment and host-safe arena recycle. After the host has regained its own A7 and all tasks are paused, only the host resets the private arena; **no original `$CD18` or `$B900` release is entered**.

## Output and acceptance

Primary BarFly source: `tests/standalone68k/Stage3B_Pass12_IllinoisMotionSmoke.s`; native HUNK candidate: same name without `.s`. All six Illinois fixtures, exact `$E310` table, three original instruction reference slices, no-Node fixture regeneration script, focused optional mechanical builder, and this Wiki page are inside the ZIP.

From AmigaDOS Shell:

```text
Stage3B_Pass12_IllinoisMotionSmoke
echo $RC
```

**Expected, but not yet observed:** `Stage 3B P12 PASS: Illinois circuit + original motion`, followed by `0`. Failures with a working DOS library should print a FAIL message and return `20`. Prefer the BarFly-assembled source because previous mechanically encoded Pass 7 was not reliable. Record which binary was tested if the results differ.

## Next bounded original-code seam

After owner acceptance, consider an isolated original `$AFCA` packed Surface / `$B026` Recovery lookup invocation **against the same original Illinois maps**, while retaining the already accepted four-context scheduler and movement. Only once the needed input/register contracts are proven should their output be introduced into the broader `$AB68` contact/collision processing. Alternatively isolate the original `$A194` per-car startup behind verified headless adapters. The original `$B8A8` heap/free-list and `$CD18` cooperative teardown remain separate, unresolved safety tasks; record them only in the existing [[Further Investigation]] page. **Do not relabel this pass as full original steering, waypoints, collision or race lifecycle.**
