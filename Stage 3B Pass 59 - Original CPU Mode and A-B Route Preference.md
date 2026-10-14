# Stage 3B Pass 59 — Original CPU Mode and A/B Route Preference

**14 October 2026 · Amiga candidate, not yet accepted.** Parent baseline: **Pass 58 owner-accepted RC=0**. This is a complete bounded-pass record, not a snippet for insertion elsewhere. See [[Waypoint, AI and Car Behaviour]], [[Live Race Memory and Vehicle Contexts]], [[Standalone 68000 Race Engine Extraction Manifest]] and [[Further Investigation]] for established subsystem and pending questions.

## Extracted original 68000 functionality

Pass 59 reconnects **three exact original machine-code slices** into the accepted Pass 58 standalone four-car demonstration. No replacement AI algorithm, physics or Turbo effects were created.

| Original source | Exact bytes | Independent invocation | Side effects |
| --- | ---: | --- | --- |
| `$A1E0..$A1F3` | 20 | `Original_A1E0_CPUClassification` on each new live car | Clear original `car+$2DE/+$2DF` initial bytes; classify `player+$5F==0` as CPU bit0 |
| `$A23C..$A241` | 6 | `Original_A23C_ConflictTimer` on each admitted car | Seed `car+$2D8.w=$00C8` |
| `$AEBA..$AEC9` | 16 | `Original_AEBA_PreferredABSwap`, reached via the original opponent-waypoint conflict branch at `$A48E` | Exchange preferred descriptor pointers `car+$2EE.l` and `car+$2F6.l` using original D0 |

Original source fixtures `Stage3B_Original_A1E0_A1F4.bin`, `Stage3B_Original_A23C_A242.bin`, `Stage3B_Original_AEBA_AECA.bin` are included with the executable build, and `build_pass59.py` asserts the **full embedded machine-code bytes** match each fixture. Provenance: main game image extracted from original Disk.1; research source slices supplied with the project's Stage 3B archive. File ranges are start-inclusive/end-exclusive.

### Original CPU-mode initialisation ($A1E0)

```asm
Original_A1E0_CPUClassification:
        sf      $02DE(a5)
        sf      $02DF(a5)
        tst.b   $005F(a4)
        bne.s   .notCPU
        bset    #0,$02DE(a5)
.notCPU:
        rts  ; bounded standalone leaf; retail continues to next block
```

The exact 20 retail bytes end before this standalone RTS. `A4=player`, `A5=car`. For CPU mode, unchanged retail `$A854` then derives `car+$248` from Tyres `player+$A0` with the original 1.5× word-arithmetic increase. Both original `$A412` corner throttle gating and `$A8A0` relative heading adjustment subsequently consume that word. This fixes Pass 58's live car-admission `CLR.B car+$2DE`, which discarded the native mode bit. It does **not** assert a yellow-only speed bonus.

### Original route conflict entry and pointer swap ($A23C and $AEBA)

```asm
Original_A23C_ConflictTimer:
        move.w  #$00C8,$02D8(a5)
        rts

Original_AEBA_PreferredABSwap:
        move.l  $02EE(a5),d0
        move.l  $02F6(a5),$02EE(a5)
        move.l  d0,$02F6(a5)
        rts
```

The existing **native** `$A43E..$A491` code decrements the car's original conflict gate, follows the steering target's signed waypoint link, and compares that next-target pointer against the other three cars' `+$300`. Only an original pointer-equality conflict calls the `Host_AEBA_OpponentBoundary` observer wrapper, which invokes **original** `$AEBA` then counts completed invocations. No host-created proximity test or artificial swap. This changes only preferred A/B pointers; active `+$2F2` and nearest/linked `+$2FC/+$300` continue to update under native `$A3A2/$A4FE`, with the existing staggered `A6+$18EC` cadence. Route C is not a simple pit-only lane and is not rewritten.

### External input boundary

The live presentation host's `T` key still allows one red car to use supplied controller input. For **red only**, `HostP59InputSourceClassification` updates the original player+$5F source classifier and car+$2DE bit0 **before** each original `$A854` call. It preserves the other `$2DE` flags; it does *not* rerun the full startup routine (which would erase live pit status). Other cars retain their original initial classification. This red input-source handoff is a standalone interface adapter, not a claimed retail dynamic-human-selection routine.

`$A43E` is still explicitly called by the P58 red manual host path rather than strictly following the original `$A382` sampled-input bypass. This known difference remains a separate controlled follow-up, not silently treated as solved. Original CPU Turbo request bit0 remains masked at the inherited P58 adapter until safe `$A99E/$A98C` effects are integrated.

## Candidate checks and native acceptance

The new **stage `$3539`** preflight exercises the *original* `$A1E0/$A854` instructions with Tyres=0 and both `player+$5F` classifications: CPU `car+$248=$03C0` versus supplied input `$0280`, proves exact conflict timer `$00C8`, and double-swaps `+$2EE/+$2F6` through original `$AEBA` to check pointer identities and restoration. It preserves/restores the test context and runs after all inherited Pass 58 preflights, before the native Intuition/graphics demo.

A successful local structural build produces a valid CODE+BSS Amiga HUNK and verifies all inherited P58 opcode/resource checks plus three new exact retail slices; **this is not Amiga runtime acceptance**. Owner's Amiga test (all inherited diagnostics, `Echo $RC`, P59 CPU status and P59 preference swap status) is authoritative. A preference-swap diagnostic may correctly say **not observed** if no true target conflict arose. An unexercised optional pit or fuel RNG is likewise not a failure.

The executable reports `Stage 3B P59 PASS` only after the inherited four-car visual and CLI exit criteria succeed. First-hand Amiga behaviour and `RC` remain **PENDING** for Pass 59; do not claim it has passed until reported by owner. The original Pass 58 experience of improved variable-speed behaviour is retained in source and should be checked for regression.

## Deferred source-first extraction boundaries

1. Source-equivalent sampled/manual `$A382` dispatch (remove extra `$A43E` invocation in a later dedicated parity pass).
2. Original AI Turbo bit0 forwarding, stock/edge/cooldown and `$A99E/$A98C` service/effect dependencies.
3. Native pit `$A53E/$A640/$A6D6` commitment, servicing and route departure, including human/CPU differences.
4. Original graphical event coroutine ownership/admission, sprite effects and retirement.

Continue from this candidate **only if the user's Amiga runtime results accept it**, otherwise correct the failed native boundary without reverting to a synthetic route/physics model.
