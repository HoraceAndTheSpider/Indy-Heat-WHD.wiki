# Indy Heat — Stage 3B Pass 68: Retail Car Update Dispatch & Pit Speed Gate

**Candidate date:** 14 October 2026. **Amiga result:** **ACCEPTED 14 October 2026, `RC=0`.** **Baseline when built:** Pass 67 (`RC=0`, original `$AE0E..$AEB8` collision continuation and first positive native A/B switch observed). The distinct `PREF` conflict-swap status remained unobserved. The owner reports improved impact response but occasional car overlap and non-retail human pit motion.

## Delivery and source authority

The package includes full `tests/Stage_3b_Pass68.s`, a native Amiga HUNK executable, `tests/build_pass68.py`, the complete required `tests/fixtures/` original game data and source slices, `tests/resource_39.bin`, and `tests/decode_disk.py`. Source authority is original `Disk.1` supplied by the owner; original extracted main programme **73,834 bytes**, SHA-256 `f17172dab27fa5b33fc61ee26a8efe9a0628ca5fab8806c38b0a27e967c09e1c`. The Amiga runner and source are **not** a claim of complete retail equivalence. The user remains responsible for runtime acceptance.

## Original source instructions newly connected

| Retail range | Bytes | Scope and status |
|---|---:|---|
| `$A6FE..$A73D` | **64** | **RELOCATED / LIVE**. Original main car-update dispatcher called once per road-going car task. Original `$45B0` and `$45BB` gates, ten `BSR.W` service calls and `$314` countdown. Ten displacement **words** relocated to pre-existing original 68000 services; all unaffected opcode bytes verified against `Disk.1`. |
| `$A73E..$A75B` | **30** | **ORIGINAL / LIVE**, already present since earlier passes. Original object-root queue append now called from the retail-ordered dispatcher, after original collision traversal. Not counted as newly extracted bytes. |
| `$A75C..$A76B` | **16** | **ORIGINAL / LIVE, NEW**. Exact original status exports from current car to its associated player: `car+$2E4` to `player+$32`, `car+$246` to `player+$54`. These follow the original queue append directly. |
| `$A9D2..$AA1B` | **74** | **ORIGINAL / LIVE, PREVIOUSLY EXTRACTED**, now invoked in the original `$A6FE` call order. Unchanged formula; three new isolated 68000 acceptance vectors do not increase extracted source count. |

**Distinct newly executing original-address source:** **80 bytes** (64 + 16), not hundreds of bytes. **More significant is the controller change:** all ten previously extracted gameplay stages are now invoked by the relocated original `$A6FE` instructions rather than by ten separately scheduled host calls. No extra original gameplay bytes are claimed for moving existing routines under this dispatcher. The original four-wheel and two-contact collision stages remain joined by a documented local return adapter; no synthetic impact force is introduced.

The underlying source at `$A6FE..$A73D` is compared after masking **only 20 relocated bytes** (ten outward 16-bit `BSR.W` displacements); its other 44 bytes must agree exactly. The whole emitted `$A73E..$A76B` range must match `Disk.1` **byte-for-byte**. The builder explicitly asserts both. This is an original **control-flow transplant**, not a new physics algorithm.

## Native dispatch versus accepted comparison path

During the live graphical demo, the new **native retail-ordered update is ON by default**. The host still supplies externally controlled input and the original-generated CPU control mailbox, as it did in Pass 67. The original ten-stage route then runs, including tyre handling `$A854`, input `$A87E`, speed `$AA5A`, movement `$AAB0`, running player counters `$A82A`, fuel/condition `$A7D2`, projection `$AB56`, car-frame choice `$AB22`, pit commitment `$A9D2`, and terrain/opponent collision `$AB68` and `$AB96`; the original object list and player exports follow. Manual red viewport protection and the existing refuel/pit-service seam are explicitly **TEMPORARY** and not retail physics.

**Press G** to switch to the accepted P67 split-update runner; **press G again** for the original P68 dispatch. This is a *temporary test comparison* only. The toggle does not alter original physics coefficients, preferred routes, upgrades, or pit data. **T** still toggles manually controlling Red, Left Shift accelerates, Left/Right steer, Space/Up requests Turbo, **P** requests the optional yellow pit test and **F** toggles non-retail all-car refuelling. Right mouse exits.

## Original human pit pickup: runnable boundary checks

The executable runs `VerifyP68HumanPitSpeedGate` on an **isolated, $31A-byte test car** before opening the graphics window. It calls the genuine existing `$A9D2` 68000 instructions three times, with valid pit service coordinates and Y pickup bit 1. All three must pass for the demo to open:

| Input mode | Speed `car+$246` | Expected committed bit 2 | Source reason |
|---|---:|---|---|
| Human / externally supplied, bit 0 clear | `$0101` | **clear** | Retail `CMPI.W #$0100 / BGT` rejects speed > threshold. |
| Human, bit 0 clear | `$0100` | **set** | Equality is accepted by retail. |
| CPU-generated, bit 0 set | `$0101` | **set** | Retail CPU branch skips the speed check. |

This verifies original decision semantics only. It does **not** establish that the independent graphical host has completed the full retail human pit-entry flow, which still contains temporary service timing, display/crew scheduling and release orchestration. No artificial low-speed rule has been added to CPU drivers.

## Validation, owner observations and remaining boundaries

The owner accepted P67 (`RC=0`) with improved collision effects and a positive native A/B switch; still reports occasional pass-through and visibly fast pit-box movement. Pass 68 reorganises **when** original collision traversal and pit commitment run, making it possible to compare the original dispatch with the accepted previous call splitting. The original collision impulse `$AD6A..$AEB8` is unchanged. Visible collision and pit differences are **not established until the owner tests Pass 68**.

The original event/graphics cooperatively scheduled coroutines `$B1A8..$B54F` remain staged, not running. The original service coroutine `$A640..$A6A7` is still scheduled through a temporary tick bridge; the existing native `$A53E/$A5A8/$A5F4` movement slices are genuine but their retail per-frame timing is incomplete. This page records test-specific constraints; genuinely open work is maintained on the existing canonical `[[Further Investigation]]` page. `AGENTS.md` continues to require phasing out every temporary host gameplay controller as original scheduler and rendering services are extracted.

The new exit diagnostic reads either `Stage 3B P68 CORE: retail update order executed` or `Stage 3B P68 CORE: legacy-only comparison run`. The former confirms at least one full main dispatcher invocation, **not guaranteed retail behaviour**. The earlier P68 `PIT`, `COLL`, `PAIR`, `AB`, `FUEL`, `TURBO` and other reports remain for comparison. Report exact diagnostics plus `Echo $RC`.

## Owner acceptance — 14 October 2026 (supersedes candidate-only test status)

The owner tested P68 on real Amiga hardware and reported `RC=0` with `P68 CORE: retail update order executed`, a native A/B switch, an original fuel-RNG advancement, and the first reported red boundary stop. Other source-original signals for contact, speed loss, wheel rebound, vertical impulse, opponent impact and damage, pit refuelling/exit, warning, Turbo and child-context admission were present. `P68 PREF: no conflict swap observed` remained a separate, unexercised branch. The owner **still passed through a car** and suspects it might have been pitting. The native human pit process remains visually unlike retail.

This accepted result becomes the baseline for Pass 69. The following source investigation identified the concrete cause of at least one possible pass-through case: in `TaskRound`, committed pit cars were unlinked at tick start but bypassed the normal original collision-object append (`A73E`) on the way to yield. Their object node also missed the normal `AAB0` X/Y/height synchronisation. See [[Stage 3B Pass 69 - Pit Car Collision Object Reintegration]]. The P69 candidate corrects the missing pit-list participation, **not** the original scheduler or all collisions.
