# Indy Heat WHDLoad Slave – Deferred Memory/Size Optimisation Brief

## Purpose

This document records a **future cleanup/optimisation milestone** for the Indy Heat WHDLoad slave.

It is **not an instruction to optimise the current source now**.

The editor still has final features to complete and there are outstanding reverse-engineering investigations which may change:

- package/runtime file sizes;
- scratch-buffer requirements;
- active-arena layout;
- playlist/runtime metadata;
- pit/race data requirements;
- presentation/resource sidecars;
- diagnostic requirements.

The optimisation pass must therefore be carried out **only after those items are substantially complete**. All sizes and addresses in this document are provisional unless explicitly described as established runtime addresses.

## Current accepted runtime position

WHDLoad **1.3 test 43** is the current runtime acceptance point for the championship work.

User runtime testing confirmed that test 43 works with:

- retail circuits selected in a custom playlist;
- custom circuits;
- mixtures of retail and custom circuits;
- changed lap totals;
- short championships;
- long championships.

The principal test-35–43 retail-selection issue is therefore considered resolved for the current architecture.

The remaining lap-authoring policy is:

- supported authored race length: **2–20 laps**;
- one-lap races are deliberately unsupported;
- the editor should prevent authoring values below 2;
- imported lap values below 2 should be normalised to 2.

Do not reopen the test-35–43 retail-selection investigation during the memory cleanup unless new runtime evidence contradicts test 43.

## Why the Slave is larger than the original 1.21 Slave

The modern slave contains substantially more code than the original 1.21 slave, but a notable part of the file-size increase is also caused by **zero-filled working buffers reserved inside the assembled Slave image**.

The current 1.3 source contains several `ds.b`, `ds.w` and `ds.l` reservations which did not exist in the original 1.21 source.

Examples currently include:

- race setup scratch space;
- preview resource-ID storage;
- circuit path buffer;
- presentation scratch buffer;
- waypoint scratch buffer;
- inferred route counts;
- custom playlist filename buffer;
- playlist file buffer;
- per-event template map;
- per-event circuit map;
- active route start/end/count data;
- captured retail race-template buffer;
- regional-map selector.

The large custom track payloads themselves are already handled differently: addresses such as `$80000`, `$8D000`, `$90000`, `$92000`, `$93000`, `$94000` and `$95000+` are runtime Chip-RAM addresses defined with `EQU`. Those definitions do **not** themselves enlarge the Slave file.

By contrast, `ds.*` reservations inside the source are emitted as storage in the Slave image and appear as long runs of zero bytes in the compiled file.

### Current reference measurement

From the currently checked-in repository build at the time this note was written:

- `IndyHeat.Slave` size: **11,172 bytes**;
- total zero bytes: approximately **4,996 bytes**;
- approximately **44.7%** of the file is zero-valued;
- largest contiguous zero runs observed were approximately:
  - **2,136 bytes**;
  - **1,338 bytes**.

These figures are a **reference only**. They are not acceptance criteria and must not be assumed to describe the final test-43-or-later build.

The current source also contains large reservations broadly consistent with those runs, including:

- waypoint scratch: about `$800` bytes;
- ten captured retail race records: `10 × $82 = $514` bytes;
- playlist/event maps and selectors;
- smaller path/name/setup/presentation buffers.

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
$95000  pits/setup/presentation/name/template/meta
$95F00  diagnostics
$96000  current minimum end of active custom arena
```

Default custom-mode BaseMem extends to `$C0000`.

This leaves a substantial currently unused region above the active arena. That makes it reasonable to consider moving **CUSTOM2-only scratch/workspace data** out of the physical Slave image and into high Chip RAM during the later optimisation pass.

Do **not** assign a final workspace base or fixed sub-layout yet. Remaining editor/runtime investigations may change the required sizes.

## Intended future optimisation

The later cleanup should aim to distinguish three categories of data.

### 1. Large CUSTOM2-only temporary/workspace buffers

These are prime candidates to move out of the Slave image and into the unused high-Chip area.

Likely candidates include, subject to the final source audit:

- captured retail race-template buffer;
- variable-length playlist buffer;
- playlist template-by-event map;
- custom circuit-by-event map;
- regional selector;
- waypoint/IHWP scratch buffer;
- circuit path scratch buffer;
- presentation/setup/name scratch areas;
- other temporary package-validation or load buffers introduced by final editor/runtime work.

The preferred implementation is for these to become **fixed high-memory addresses or a deliberately designed workspace block**, rather than `ds.*` blocks embedded in the Slave.

### 2. Small persistent slave state

Small state values do not need to be moved merely to save a few bytes.

Examples may include:

- active event index;
- active circuit/template identifiers;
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

## Mandatory prerequisites before implementation

Do not begin the memory relocation until the following are true:

1. The final planned editor features affecting runtime/package data are substantially complete.
2. The remaining relevant reverse-engineering investigations are complete enough that no obvious new runtime buffers or sidecars are expected.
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

A possible shape is:

```text
CUSTOM_WORKSPACE_BASE
    captured retail templates
    playlist buffer
    event maps
    region selector
    scratch buffers
CUSTOM_WORKSPACE_END
```

The actual base and offsets must be chosen from the **final measured arena**, not copied from this example.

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

Large obvious candidates such as waypoint scratch and captured retail templates should normally be considered before tiny counters or flags.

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

Test 43's successful retail/custom/short/long championship behaviour is the baseline that must not regress.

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
