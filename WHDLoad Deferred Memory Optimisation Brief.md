# Indy Heat WHDLoad Slave – Deferred Memory/Size Optimisation Brief

## Purpose

This document originally recorded a **future cleanup/optimisation milestone** for the Indy Heat WHDLoad slave. The largest planned relocation has now been implemented in **1.3 test 47**.

It is retained as the rationale/audit record for that change and for any smaller cleanup which remains. The custom-track no-inheritance pass is now complete through test 50. This document is **not** an instruction to repeat the completed buffer-relocation work.

The editor is now at **v0.172** and the runtime-facing circuit/package fields are substantially settled. The remaining procedural Special Functions are expected to generate existing authored layers rather than require new WHDLoad sidecars, so they do not by themselves justify delaying a fresh Slave audit.

Outstanding work which can still affect the final cleanup includes:

- any custom-package metadata consolidation decision;
- final diagnostic requirements;
- final measured scratch/workspace use;
- the release low-memory/regression results.

The next optimisation pass should therefore start with **fresh measurements of the current accepted source**, not with assumptions from this historical brief. All sizes and addresses in this document are provisional unless explicitly described as established runtime addresses.

## Current runtime position

Current user-tested source is **WHDLoad 1.3 test 50**. Test 43 remains the broad mixed-championship runtime acceptance point; test 46 fixed repeat-championship restart state, test 47 added CPU Choices and the high-memory workspace relocation, and tests 48–50 removed the remaining custom-record/resource/template inheritance and duplicate loading work.

The authored race-length policy remains **2–20 laps** and one-lap races remain deliberately unsupported.

Do not reopen the test-35–43 retail-selection investigation during later size cleanup unless new runtime evidence contradicts the accepted behaviour.

## Why the Slave is larger than the original 1.21 Slave

The modern slave contains substantially more code than the original 1.21 slave. Before test 47, a notable additional part of the file-size increase came from **zero-filled working buffers reserved inside the assembled Slave image**.

The pre-test-47 source had large `ds.b`, `ds.w` and `ds.l` reservations for waypoint scratch, playlist/name data, template/circuit maps, region selectors, path/presentation scratch and captured retail race records. Test 47 moved the major CUSTOM2-only members of that set into the fixed `$96000..$97FFF` workspace; test 50 subsequently removed the obsolete structural-template map/inference path.

Small slave-local state and a few small buffers remain where clarity/lifetime make that appropriate; the old list must not be treated as a current relocation backlog.

The large custom track payloads themselves are already handled differently: addresses such as `$80000`, `$8D000`, `$90000`, `$92000`, `$93000`, `$94000` and `$95000+` are runtime Chip-RAM addresses defined with `EQU`. Those definitions do **not** themselves enlarge the Slave file.

By contrast, `ds.*` reservations inside the source are emitted as storage in the Slave image and appear as long runs of zero bytes in the compiled file.

### Test-47 reference measurement

The checked-in `whdload/IndyHeat.Slave` at current master after the workspace move measures:

- file size: **8,344 bytes**;
- zero bytes: **1,474 bytes**;
- zero proportion: **17.7%**;
- largest contiguous zero run: **114 bytes**.

This supersedes the earlier 11,172-byte / 44.7%-zero reference. The previous multi-kilobyte zero runs are no longer present.

Test 47 moved the principal CUSTOM2-only work buffers into fixed high Chip RAM, including playlist storage, event mapping, region selector, waypoint scratch, path/presentation/CPU scratch and ten captured retail race-record snapshots. Test 50 removed the obsolete structural-template map. Remaining Slave size is therefore predominantly code/small state rather than accidentally embedded multi-kilobyte workspace.

## Existing high-Chip runtime arena

The custom-track architecture already uses extra Chip RAM above the original game's `$00000..$7FFFF` area.

Established current custom-mode layout includes approximately:

```text
$80000  background
$8D000  foreground
$90000  surface
$92000  recovery
$93000  preview
$94000  route/IHWP arena
$95000  pits/setup/presentation/name/private resource metadata
$95F00  diagnostics
$96000..$97FFF  test-47 CUSTOM2 workspace
$98000  current minimum end of custom arena/workspace
```

Default custom-mode BaseMem extends to `$C0000`. The major workspace move and no-inheritance cleanup have already been carried out; future architecture work should reuse/repack this documented area only where a concrete package/runtime simplification requires it.

## Completed relocation and remaining optimisation scope

Test 47 already applied the category/lifetime distinction below to the largest CUSTOM2-only buffers. Retain these rules for any remaining package/runtime cleanup.

### 1. Large CUSTOM2-only temporary/workspace buffers

This category was the main target of test 47 and is now substantially complete. Playlist data, event mapping, region selector, waypoint/path/presentation/CPU scratch and captured retail race-record snapshots use named fixed addresses in `$96000..$97FFF` rather than large `ds.*` blocks embedded in the Slave.

Test 50 removed the structural-template map/inference path. If later package consolidation changes scratch requirements, repack or delete affected high-memory slots deliberately; do not move the same data back into the Slave image.

### 2. Small persistent slave state

Small state values do not need to be moved merely to save a few bytes.

Examples may include:

- active event index;
- active circuit/event identifiers;
- a few pointers;
- flags;
- counters;
- diagnostic words.

Keep these in the Slave if doing so makes the code clearer and safer.

Do not trade clarity or runtime reliability for negligible file-size savings.

### 3. Data needed in retail/low-memory mode

`MemConfig=1` retains the original `$80000` BaseMem retail-only footprint.

Any workspace required when CUSTOM2 is **not** active must not be moved unconditionally above `$80000`.

The final audit must explicitly classify every proposed moved buffer as:

- CUSTOM2-only;
- retail/common;
- boot-only;
- event-local;
- persistent.

Only CUSTOM2-only data can safely assume the extended BaseMem area without further design work.

## Mandatory prerequisites before any further relocation

The original “wait for the editor” prerequisite is now largely satisfied. Before any additional workspace relocation or repacking, confirm the following against the current accepted source:

1. Planned editor features which could change runtime/package data are substantially complete. Procedural drawing functions which only generate existing layer payloads do not block this.
2. Remaining reverse-engineering work is narrow enough that no obvious new runtime buffers or sidecars are expected.
3. The current accepted WHDLoad source has been identified explicitly by test number.
4. The accepted source has been compiled and runtime-tested before cleanup.
5. A fresh measurement of the compiled Slave has been made.
6. A fresh inventory of every `ds.b`, `ds.w` and `ds.l` reservation has been produced from that accepted source.
7. Current high-memory fixed slots and their actual maximum payload sizes have been recalculated.
8. The free high-memory range below `$C0000` has been confirmed from the final architecture.

The optimisation must be based on those fresh measurements, **not on the provisional sizes recorded in this document**.

## Required pre-change audit

Before editing the source, produce a compact table with at least:

| Item | Current size | Lifetime | Mode | Current location | Proposed location | Notes |
|---|---:|---|---|---|---|---|
| Example: playlist buffer | final measured size | boot/runtime | CUSTOM2 | Slave `ds.b` | high workspace | size depends on final IHPL contract |

For every `ds.*` reservation determine:

- exact final size;
- alignment requirement;
- whether it must be zero-initialised;
- when it is first written;
- how long its contents must survive;
- whether calls to WHDLoad/resload functions can overwrite or depend on it;
- whether it is accessed PC-relatively;
- whether converting it to an absolute high-memory address changes instruction/register assumptions;
- whether low-memory retail mode can ever reach it.

Also identify any zero runs in the final compiled Slave which do **not** correspond to deliberate `ds.*` workspace, so padding/alignment is not confused with movable runtime storage.

## Workspace design rules

When the optimisation is eventually implemented:

- use one documented high-memory workspace region rather than scattered ad-hoc addresses where practical;
- define named `EQU` addresses and sizes;
- maintain explicit start/end bounds;
- include an assembly-time or clearly documented end-of-workspace calculation;
- leave deliberate headroom for small later additions;
- avoid overlap with the established custom payload arena;
- avoid overlap with diagnostics;
- preserve alignment where required by word/long access;
- do not use self-modifying placement tricks merely to save file bytes.

The implemented test-47 workspace already follows this shape at `$96000..$97FFF`. Future changes should edit the documented named `EQU` layout from current source rather than inventing a second workspace.

## Zero-initialisation

Moving a `ds.*` buffer to high memory changes its initial-state assumptions.

A `ds.*` area in a newly loaded Slave may effectively begin as zero-filled file data. A fixed high-memory region must **not** be assumed to contain zeroes unless it is explicitly cleared.

For each moved buffer:

- identify whether existing code relies on initial zero state;
- initialise/reset it explicitly at the appropriate point;
- prefer targeted clears over clearing large regions unnecessarily;
- ensure repeated events/championships do not inherit stale state.

This is a key acceptance requirement.

## PC-relative access and code changes

Many current slave-local structures are accessed with forms such as:

```asm
lea     buffer(pc),a0
move.w  value(pc),d0
```

Moving such objects to fixed high addresses will require deliberate addressing changes, for example:

```asm
lea     CUSTOM_WORKSPACE_xxx,a0
```

Do not mechanically replace labels without checking:

- register preservation;
- instruction size;
- branch displacement changes;
- CCR expectations where relevant;
- routines used before custom-mode BaseMem has been validated.

The optimisation should reduce file size without destabilising the now-working runtime paths.

## Suggested implementation sequence

When prerequisites are met, use a staged cleanup rather than moving every buffer at once.

1. Record final accepted source and compiled-Slave baseline.
2. Inventory and classify all embedded workspace.
3. Design the final high-memory workspace map.
4. Move one large, clearly CUSTOM2-only buffer first.
5. Compile and perform a focused runtime regression test.
6. Continue with the next group of related buffers.
7. Re-measure compiled Slave size after each meaningful group.
8. Only then consider smaller buffers where the saving is worthwhile.
9. Finish with a complete mixed-championship regression.

Large obvious candidates should normally be considered before tiny counters or flags. The previous waypoint/template-related candidates have already been addressed; do not recreate them merely for another relocation pass.

## Required runtime regression after cleanup

At minimum re-test:

- slave startup in normal retail mode;
- CUSTOM2 startup;
- short championship;
- long championship;
- retail first race;
- custom first race;
- retail → custom transition;
- custom → retail transition;
- repeated retail circuit;
- repeated custom circuit if supported;
- mixed lap overrides;
- inherited laps;
- 2-lap minimum;
- 20-lap race;
- Gasoline Alley circuit name/presentation;
- regional map;
- preview/minimap;
- custom background/foreground/surface/recovery;
- custom routes;
- pits;
- championship completion/results;
- average MPH calculation;
- low-memory `MemConfig=1` retail-only path.

Test 43's successful retail/custom/short/long championship behaviour remains the broad baseline; tests 48–50 add the accepted clean custom-record/resource/template-removal behaviour which must also not regress.

## Size acceptance

There is no arbitrary target file size.

Success means:

- the Slave becomes materially smaller;
- avoidable zero-filled workspace is removed;
- the runtime architecture is clearer;
- CUSTOM2 uses its allocated high Chip RAM intentionally;
- no runtime behaviour regresses.

Do not remove small embedded state simply to achieve a cosmetic size number.

After the final optimisation, record:

- pre-cleanup Slave size;
- post-cleanup Slave size;
- bytes saved;
- final embedded zero-byte count / significant zero runs;
- final high-memory workspace map;
- final minimum BaseMem requirement.

## Documentation updates after implementation

Once runtime-tested, update the relevant Wiki material to record:

- final custom arena/workspace map;
- which buffers were moved out of the Slave;
- final memory requirements;
- any explicit initialisation/reset rules;
- final compiled-size improvement;
- runtime acceptance results.

Do not update the Wiki as though this deferred design is already implemented.

## Instruction to a future implementation thread

Treat this document as a **deferred optimisation brief**, not as an exact memory map.

Start from the then-current checked-in source plus the latest runtime-accepted test. Read `AGENTS.md` and the WHDLoad runtime/custom-track Wiki page first.

Do not reuse the numerical buffer sizes in this document without checking the final source. The editor and outstanding investigations were intentionally allowed to finish first because they may change those sizes.

The goal is straightforward:

> Remove avoidable zero-filled CUSTOM2 workspace from the physical Slave image by relocating suitable final runtime scratch/state buffers into the already-allocated extended Chip RAM, while preserving the accepted championship/custom-track behaviour and the retail low-memory mode.

Make the smallest safe set of changes, test in stages, and let runtime acceptance—not file-size reduction alone—determine success.
