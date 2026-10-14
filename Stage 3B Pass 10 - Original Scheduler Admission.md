# Stage 3B Pass 10 — Original Scheduler Admission

Updated: 10 October 2026. **Status: NATIVE AMIGA CANDIDATE — awaiting owner's hardware/FS-UAE acceptance.**

This page records the *new* bounded Pass 10 seam and is intended to be linked from the existing [[Standalone 68000 Race Engine Extraction Manifest]], rather than replacing that established research page. The owner has confirmed that Stage 3B Passes 4–9 passed with AmigaDOS `$RC=0`; some October 9 Wiki paragraphs still describe Pass 9 as pending and should be updated when merged. The failed mechanically encoded Pass 7 image does not invalidate the BarFly-assembled, Amiga-accepted Pass 7 source.

## Precise original call chain and entry boundaries

The retail `$C776` request prefix supplies `D0=0` (task scheduling priority), `D1.l=$31A` (context request) and retains the caller's `A0` entry pointer. Its branch at `$C77E` enters `$C7C6`.

The **original** `$C7C6` wrapper disables a custom-chip interrupt source (`$DFF09A`), polls `$DFF01D`, increments the A6 critical-section nesting word `+$18C2`, and then tests the current A5 epoch using a `BSR.W` at `$C7E0` into **`$CCD2`** (not `$CCD4`; Motorola branch-word displacement is relative to the extension word). The continuation at `$C7EA` calls **`$CDC6`**, where `LEA $18DC(A6),A2` chooses the second scheduler root; `$CDC8` is the *displacement word* of this LEA, not a standalone routine entry. The subsequent `$CDCA` saves registers and `$CDD2` calls `$B8A8` for heap allocation. The builder previously used `$CDC8` as a descriptive range name; retain it as a file name only.

`$B8A8` selects the A6 `+$18AE` free-list root, enters its own unsafe custom-chip critical section and rounds the request to an eight-byte allocation. A host working under AmigaDOS must not call this unmodified path. The original entry `$B8A2` selects the alternate `+$18B6` root.

After the allocator returns, `$CDD6` moves its allocated A0 result to A1 and `$CDD8` restores caller values, particularly D0, D1 and original A0 code-entry pointer. The scheduler insertion core, **`$CDF4..$CE33`**, is non-hardware and used unchanged in Pass 10. It receives the host-selected `A1` block and scheduler-root pointer `A2` and performs:

1. A2-root sentinel priority `$212.w := $8000`, linked-list position search using scheduler priority D0 and `+$212`.
2. Doubly linked insertion using `A1+$00` next and `+$04` previous.
3. `A1+$212.w := D0`, `+$214.w := D1` (the requested length, **not** rounded size).
4. `A1+$20C.l` initially points to `A1+$210`; code entry A0 is pushed at `A1+$208`; `A1+$08.l := A1+$208` seeds the new saved A7.
5. `ADDQ.W #1,A6+$18E8`, the original active-task count.

The subsequent original `$C7FC..$C807` writer deliberately changes the context epoch pointer `+$20C` to `A6+$18C4` and takes the current generation snapshot in `+$210.w`. The initial coroutine return address at `+$208` remains valid. Exact `$CD0C..$CD17` then saves A7 at `A5+$08`, follows `A5+$00` and switches to the next context's A7 before RTS.

## Pass 10 implementation boundary

The complete Motorola assembly source is `tests/standalone68k/Stage3B_Pass10_OriginalSchedulerSeamSmoke.s`. **Byte-exact original execution** covers `$C776..$C77D` request prefix, `$CDF4..$CE33` scheduler construction core, `$C7FC..$C807` epoch writer and `$CD0C..$CD17` stack switching. The host has not replaced any of these four slices with a behavioural approximation.

**New host-owned material:** a private 68000-readable `$4ADA`-byte A6 workspace, a runtime-eight-byte-aligned arena with four physical `$320`-byte chunks, its bounded sequential admission cursor, protected-section bypass, physical allocator return in A1, car-identity/pointer-slot installation and host-only retirement/reset after the four tasks have returned to the root. No custom-chip writes, interrupt masking or DOS/Exec call is performed from an original A5 task stack.

The source seeds the root at `A6+$18DC`, retains the documented creation order **2,1,3,0**, stores resulting contexts in A6 `+$45CA/+$45C6/+$45C2/+$45BE`, checks four linked entries with reciprocal previous pointers, and checks `+$08`, `+$20C`, `+$210`, `+$212`, `+$214`, `+$278`, `A6+$18C4` and `+$18E8`. The four tasks each enter through the original scheduler twice, yielding from separate original stack frames. The second admission cycle reuses the arena after host detachment and increments the epoch.

A PASS on the Amiga will therefore accept **original scheduler insertion + original coroutine activation and native host arena boundary**. It will **not** prove the original `$B8A8` heap/free implementation, `$C7C6` interrupt critical-section semantics, genuine `$CD18` task retirement, hardware IRQ dual-root timing, circuit loading, AI, collisions, pits or a playable race.

## Native executable and build provenance

Deliverable name: `IndyHeat_Standalone_Stage3B_Pass10_Original_Scheduler_Admission_Candidate.zip`.

- `Stage3B_Pass10_OriginalSchedulerSeamSmoke.s` — complete BarFly-compatible Motorola source; **preferred assembly path**.
- `Stage3B_Pass10_OriginalSchedulerSeamSmoke` — structurally checked *mechanically encoded HUNK candidate*, not accepted hardware output.
- `build_pass10.py` — optional host-side generator; *not* required on the user's Amiga.
- Four original source-data binary slices from the GitHub retail Disk.1, sector 22, decompressed main image at runtime `$1000` (using the existing `app/indyheat.js` File Imploder logic); the independently retained scheduler slice is `$CDF4..$CE33`.

The HUNK generator uses correct `JSR d16(A6)` = `$4EAE`, not `$4EB5`, and calculates *word* PC-relative displacement from the extension-word address, rather than from the following word. These two details are especially relevant when comparing an original Motorola/BarFly assembly against previous mechanically produced Pass 7 files. Treat them as static encoding evidence, not proof of what caused the previous failed image until the two binaries are compared.

## Owner acceptance procedure

Prefer assembling the full `.s` with BarFly as done for the accepted Pass 7. Run `Stage3B_Pass10_OriginalSchedulerSeamSmoke` in AmigaDOS Shell, then `echo $RC`. Capture the displayed PASS/FAIL and return code. If trying the supplied HUNK first, state whether the test was the mechanically encoded executable or the BarFly build. **Do not amend this page to accepted until the owner reports PASS and `$RC=0`.**

## Precise remaining seam

The next tightly bounded task after acceptance is to inspect `$B8A8`'s free-list representation and `$CD18 -> $B900` reuse under a private host-owned arena, with the original critical sections replaced only after its full effect is understood. Keep A6+$18AE/+$18B6 and +$18C2 semantics separate from the now-executed scheduler insertion core. Record the unresolved follow-up on the existing `Further Investigation.md`; do not create a second unresolved-work page.
