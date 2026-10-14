# Stage 3B Pass 56 — Original damage reserve depletion and speed-cap threshold

**Date:** 12 October 2026  
**Status:** Native Amiga HUNK candidate, local structural and opcode parity checks passed; awaiting owner Amiga run.  
**Baseline:** P55 owner reports original damage reserve reduced, with other native checks passing. Numerical `Echo $RC` was not included. The owner also reports little visible change in speed and confirms retail includes car shake, debris drops and eventual fire overlay; those visuals remain absent in the standalone test.

## Why a damaged car might retain its speed

This is a condition in the actual extracted game instructions, not a balancing guess. Retail `$AC1C..$AC32` checks `car+$2D2.w`. A qualifying wall contact reduces that reserve at `$AC24`. **Only if the remaining reserve is nonpositive** does the original `$AC2A` clear it and `$AC2E` write `#$0080` to `car+$24C.w`, the current speed reference. Thus `P55 DMG` proves a reserve decrease, **not** that a car had yet reached the low-speed cap. The separately extracted, byte-verified `$ACD8..$ACE1` path can restore `car+$24C` from the original engine-derived `car+$24A`. The visible result depends on which original branches run, their timing and the live car's speed. It is incorrect to claim the original game scales speed proportionally to intermediate reserve values on the evidence currently available.

The `$AC34..` continuation after the zero-reserve branch still includes unresolved original event, presentation and service dependencies. This pass does **not** replace them with host damage or presentation heuristics.

## Bounded deterministic native threshold preflight

`VerifyNativeDamageCapThreshold` is a *test-only* host adapter, not new race logic. It allocates a distinct scratch `$31A` car and seeds one qualifying wall-contact state:

- `car+$2D2 = 1` (near-depleted test reserve), `car+$246 = $0400` (positive test speed), `car+$272 = $8000` (test heading).
- Recovery heading `A6+$3DD4 = 0`, contact byte `car+$28A = $FF`, second flag at `+$2A0 = 0`, impact timer `+$2D6 = 1` (so the original `$ACA8` event path returns without event dependencies), cooldown `+$2D4 = 0`.
- Call the **unchanged** `Original_ABB0_RetailWallRebound` already used in Pass 55 live updates.
- Test the original resulting `car+$2D2 = 0`, `car+$24C = $0080` and `car+$2D4 = $0032`. Restore the prior global recovery heading and original active A5 register afterwards.

Failure returns the ordinary preflight `FAIL` and `$RC=20`. The scratch car does not enter the live four-car scheduler, collision object list, or draw list. **The original $AC34 event callback is not tested or claimed.**

The original contact routine is retained as readable 68000 mnemonics. A static builder compares the original existing retail instruction-byte signatures, unchanged original A1FC seed and previous collision/surface/AI/projection slices; it also checks the new preflight's call and conditions. This is structural verification, not Amiga runtime acceptance.

## New live instrumentation (host-owned and read-only)

The physics and initial speed are identical to Pass 55. Only counter snapshots and output messages are added in the established task host boundary:

| Message | Meaning | Important limit |
| --- | --- | --- |
| `P56 DMG` | Earlier original reserve decrement was observed. | Does not imply damage depletion. |
| `P56 CAP: original $0080 ceiling reached` | After original contact dispatch, the actual live car had reserve zero and current cap `$0080`. | May not produce a visibly slower car immediately. |
| `P56 CAP: depletion threshold not observed` | No matching state was sampled in the run. | Does not mean damage failed. |
| `P56 RESET: original speed cap restored` | For the *same car*, its previous `+$24C` was `$0080` before original input handling, but afterwards became greater than `$0080` while its reserve stayed zero. | Attributes the change to already existing input code, not uniquely to one leaf. |
| `P56 RESET: no restored cap detected` | That live same-car transition was not sampled. | Other reset timings are possible. |

**No host writes to live speed, damage reserve, collision forces, movement vectors, frame indices or upgrade levels were introduced.** The pass retains P55 collision scheduling, original two-wheel contact path, original wheel geometry, object list, recovery, elevation rendering, CPU/manual control and lap progression.

## Outstanding retail consequences

Original presentation resources are established in [[Race Presentation and Graphics Resources]]: `$06` car damage/debris effects, `$07` damaged smoke and `$0A` high-damage fire overlay. Resource `$38` also contains non-normal frame ranges, but their exact state selectors remain unproved. The owner's observed retail shake, debris and fire should be traced to **actual code consumers and event ownership** before integrating them. Do not drive those visual effects from an invented `damage < threshold` condition.

`$AC34` event continuation and the native `+$2D2` damage-to-presentation callback, original full car upgrades and game-start pace, plus precise service/repair state are outstanding. There is no speed balancing or host-drawn approximation in Pass 56.

## Amiga test

Run `Stage_3b_Pass56` with `resource_39.bin` in the same directory; exit via right mouse and report *all* P56 lines and `Echo $RC`. Repeat collision tests; note speed after sustained damage as well as wall/car impact visuals. Yellow pit interaction remains optional. A `CAP: depletion threshold not observed` line is not a test failure—the scratch preflight separately validates the underlying retail threshold.
