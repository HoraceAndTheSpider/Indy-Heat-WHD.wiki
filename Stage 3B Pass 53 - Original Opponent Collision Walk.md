# Stage 3B Pass 53 — Original opponent collision walk and car impact

**Date:** 12 October 2026  
**Acceptance baseline:** Pass 52, owner Amiga `RC=0`, wall contact described as more authentic; medium Surface slowdown harder to discern because the standalone cars seem considerably faster than retail starting cars.  
**Status:** candidate for owner Amiga test. No new runtime acceptance claimed.

## Intent and exact scope

Pass 53 restores the genuine retail **opponent-list collision path** previously omitted at original `$AB92` rather than introducing another host-made contact heuristic. Pass 52 had corrected P50–P51's over-application of the Surface-contact routine; its four `$AEF0` wheel geometries, **two** `$AF1E` Surface-contact calls, `$ABB0` wall rebound, Recovery and original rough Surface speed reductions remain unchanged.

The new direct live order in `TaskRound` is:

```
$A854 handling -> $A87E original controls -> $AA5A -> $AAB0 movement
  -> $AB68 four original wheel geometries
  -> $AB92 original $AD0E opponent walk ($AD6A collision closure)
  -> $AB96 retail bit-2 gate
  -> $ABA0/$ABA8 first two $AF1E Surface contact responses
  -> $ABB0 original wall heading, speed and impact response
  -> $A73E object-list insertion
```

The original object-node unlink (`$A76E`) is performed before the next update of that car in the host-service loop, preserving the **remove-before-own-contact / append-after-contact** ownership invariant. This remains an explicit standalone *scheduling adapter* until the retail `$A73E->$A76E` drawing/yield/coroutine schedule is wholly integrated. It does **not** insert additional physics routines or apply substitute forces.

## Source provenance and relocation manifest

| Original retail range | Standalone label | Treatment and dependencies |
| --- | --- | --- |
| `$C766..$C771` | `Original_C766_InitialiseObjectRoot` | **Byte-exact** self-link of the A6+`$3DB6` object-list sentinel. Live-only setup. |
| `$A73E..$A75B` | `Original_A73E_InsertCarObject` | **Byte-exact** queue append using `car+$220` (forward/back links + 8/12 positions). Synthetic callable `RTS`. |
| `$A76E..$A785` | `Original_A76E_UnlinkCarObject` | **Byte-exact** doubly linked removal. The host's `tst.l car+$220` first-tick guard and clearing links after removal are separately labelled. Synthetic `RTS`. |
| `$AB68..$AB91` | `Original_AB68_FirstWheelStage` | Existing source-original four `$AEF0` geometry calls retained. |
| `$AB92..$AB95` | call to `Original_AD0E_OpponentWalk` | Original `BSR.W $AD0E` is a **relocated absolute `JSR` with CODE-section HUNK relocation**, required because existing resource fixtures put the target outside signed 16-bit PC range. Original behaviour of call/return preserved. Instrumentation runs **after** return. |
| `$AD0E..$AD69` | `Original_AD0E_OpponentWalk` | **Full byte-exact** original object-list scan, object coordinate checks and two wheel probe calls. Original saved-register and stack operations intact. |
| `$AD6A..$AE0D` | `Original_AD6A_OpponentImpulse` | Original four-candidate narrow phase, heading vector, speed/heading impact arithmetic and original `$ACA8` call. Four `BSR.W $AECA` displacements retargeted. `AD98/ADA2` original returns through `$AEB8` become an independent-function local `RTS`. `$ADB0` BSR vector and `$ADFC` impact BSR relocated. `$ADD0 SUB.L D0,D1` uses **exact `$9280` encoding**, not the alternate register-to-EA encoding. Sound/event callback at `$AE02..$AE09` is still deferred; host diagnostic counter after the heading write is not retail code. |
| `$AECA..$AEEF` | `Original_AECA_WheelSeparation` | **Byte-exact** 38-byte original proximity candidate helper, using A6+`$429E` / `$42A0` scratch. |
| `$B066..$B081` | `Original_B066_CollisionVector` | Original vector lookup through the retail `$E310` 640-byte table, with one relocated PC-relative `LEA`. **Not** a rewritten trigonometric function. |

**Data contract:** `A5` is the active car's original `$31A` task context; its node is at `A5+$220`, car wheel records at `+$27A/+$290/+$2A6/+$2BC` and car position/speed/heading in original fields. `A6` is the original global workspace, including object sentinel `+$3DB6` and impact-candidate fields `+$429E/+$42A0`. The peer's node is converted back to its owning car context by retail `LEA -$220(A0),A0`.

**Native car-to-car effect:** the original code examines the paired car records, selects a candidate contact, computes the original vector through `$B066`, compares that with the car's movement, reduces `A5+$246` speed and adjusts the opponent `A0+$272` heading. It may invoke the original `$ACA8` impact state path. No invented coefficient, collision normal, artificial steering or fixed speed multiplier has been added.

## Explicit host/retail boundaries

- **Preserved retail computations:** `$AD0E` list traversal and object proximity, `$AD6A` impact calculation, `$AECA` candidate selection, `$B066` lookup, plus earlier Surface/Recovery, rebound and control paths. They are represented as readable **Motorola 68000 instructions**, not executable `dc.w` opcode dumps.
- **Host-provided object membership:** original games update the rendering/object list using the real `$A73E/$A76E` instructions around coroutine and graphics work. The standalone test invokes those extracted instructions at task-service boundaries, with an initial unlinked-node check. It has four real car nodes; the rest of the retail object/graphics services are not transplanted. This is a necessary, **identified scheduling/ownership adaptation**, not a claim of full retail frame parity.
- **Relocation:** two code-target HUNK relocations are used because the original `$AB92` and `$ADFC` branch span cannot reach through the standalone source's existing embedded resources. They call the genuine `AD0E` and `ACA8` mnemonics respectively. Original `AD` and `AECA` instruction bodies have explicit byte-pattern parity checks.
- **Sound / event handling:** `$AC5C` and its PC-relative sound descriptor remain unintegrated (the existing `$ACA8` event allocation is likewise bounded). The short-contact event is **omitted**, not imitated. Consequently this does not establish full collision callback parity or sound behaviour.
- **Diagnostics:** the new `P53 COLL` output distinguishes native car-contact response from no observed car contact. It counts original opponent-heading writes; it is not a full collision-system success flag. `visualOpponentPairChecks` only counts completed calls to the original walk and is not itself an impact detector.
- **No speed tune:** the apparent fully-upgraded vehicle performance in first-race Illinois is unresolved. The existing original `$A262` speed-cap/`$AA5A` and player/engine initialisation must be checked against retail data in a later pass. Surface slowdown at high speed is not a controlled like-for-like comparison with retail starting cars.

## Fixture and structural checks

`tests/fixtures/Stage3B_Original_AD0E_AEF0.bin` contains the 482 original executable bytes from retail `$AD0E..$AEEF`; the builder verifies byte-exact `$AD0E..$AD69` and `$AECA..$AEEF`. Additional small fixtures verify `$A73E`, `$A76E`, `$C766` and `$B066`; `$B066`'s relocated PC table displacement is the permitted exception. The original opcode form `$9280` at `$ADD0` has a specific check. The previous P52 input, two-contact geometry, packed 40-byte Surface stride, Recovery, route, lap, sprite and pit checks remain enabled. This pass produces a **mechanically built Amiga HUNK**, not a locally BarFly-validated or user-tested executable.

## Amiga acceptance test

Run `Stage_3b_Pass53` with `resource_39.bin` alongside. Verify existing four-car route progression, manual red steering/throttle, rough-surface deceleration and familiar wall rebound. Where practical, deliberately collide with another vehicle. Record visual changes in both vehicles, whether speed dropped and **all P53 diagnostic lines plus `Echo $RC`**. `P53 COLL: no car contact sampled` is a valid result if cars did not meet, but does **not** establish collision gameplay parity. Yellow pit testing remains optional because its code is unchanged.

## Open work

Original full coroutine/IRQ object-list timing, sound/event callbacks, safe elimination of the temporary screen guard, known starting-car versus upgraded-car performance difference, vehicle upgrade inputs, normal AI A/B switching, complete pit servicing and a reusable host-engine ABI remain unresolved. Do not replace the original contact/steering algorithms with approximations to compensate for these gaps.
