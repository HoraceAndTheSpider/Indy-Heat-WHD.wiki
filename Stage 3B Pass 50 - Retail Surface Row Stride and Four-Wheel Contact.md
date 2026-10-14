# Stage 3B Pass 50 — Retail Surface row stride and four-wheel contact

**Baseline:** Pass 49 owner Amiga output reported native progression, manual input, class-2/3 rough-contact entry, Recovery and lap progression; an actual speed difference was not visually apparent. Pass 50 is an unaccepted Amiga test candidate until owner runtime results arrive.

## New source-derived correction: Surface-map reader `$AFCA..$AFFF`

Passes 48–49 were incorrectly described as byte-exact for the packed Surface decoder. Their implementation **omitted the second** `ADD.W D1,D1` (`$D241`) after two `ADD.W D7,D1` operations. This is an extraction mistake; the original game contains both shifts. The omission reduced the calculated row stride by half and caused contact lookups to sample incorrect locations, plausibly explaining why rough contact was reported without the expected on-screen effect.

The corrected original instruction sequence (before the column offset) is:

```asm
        lsr.w   #1,d1
        move.w  d1,d7
        asl.w   #3,d1
        add.w   d7,d1
        add.w   d7,d1
        add.w   d1,d1
        add.w   d1,d1            ; missing in Pass 48/49
        adda.w  d1,a0
```

For a given projected Y, this calculates `floor(Y/2)*40` bytes, appropriate to the original half-height, packed two-bit Surface plane. The original X-column and bit-selector operations are retained. The previous byte assertion was against the already-truncated fixture string, not the complete retail `$AFCA..$AFFF` span. Pass 50 now compares the whole 54-byte decoder against the recovered original instruction sequence.

## Other original routines integrated

| Retail address | Assembly label | Status / modifications |
| --- | --- | --- |
| `$AFB4..$AFC9` | `Original_AFB4_SurfaceBounds` | Original X/Y cutoffs, class-1 fallback and branch into original packed reader; static bytes match original. |
| `$AFCA..$AFFF` | `Original_AFCA_SurfaceClass` | Full 54-byte retail decoder, including both `ADD.W D1,D1`; static bytes match original. |
| `$B000..$B025` | `Original_B000_RecoveryBoundary` | Original viewport edge headings/clipping and dispatch to the byte-exact `$B026` Recovery lookup; static bytes match original. |
| `$B026..$B03F` | `Original_B026_RecoveryLookup` | Previously extracted exact original Recovery byte reader; unchanged. |
| `$AF1E..$AF5D` | `Original_AF1E_WheelContact` | Original `SF`, wheel-coordinate load, Surface classification, class-1 positioning, wheel flag `ST`, speed+`$80` and two-axis shift/position adjustment. Branches to existing relocated native helpers; the final return and observability counters are host adapters, not literal retail closure. |
| `$AF64..$AFA5` | `Original_AF64_RoughSurfaceResponse` | Previously integrated native class-2/3 speed decrement and impulses, now reached through corrected map cells. |
| `$AB68..$AB91` | `Original_AB68_FirstWheelStage` | Original geometry for all four wheel records, still bounded before `$AD0E`; the host then calls the original `$AF1E` contact logic for all four records instead of two. |

The assembly expresses the executable routines as **68000 mnemonics**, not opcode `dc.w` declarations. Retained lookup tables and resource fixtures remain binary data.

## Adapter boundary and parity

- Retail wheel records at car `+$27A`, `+$290`, `+$2A6`, `+$2BC` are $16 bytes each. The per-car task performs original `$AB68` four-wheel geometry then invokes the original `$AF1E` contact logic for each wheel. **This loop is still a host composition**: the full `$AB92->$AD0E` contact/collision scheduler is not yet copied. Do not describe four calls as a complete reconstruction of the retail call order.
- The class-1 response uses the original `$B000` boundary/Recovery direction, `$B042` vector calculation, right-shifts its components once and adds the results to car `+$250.l` / `+$258.l`. The `.s` source annotates original opcode addresses and relocated BSR targets.
- `P50 CONTACT` confirms a rough class-2/3 branch was visited; **`P50 SPEED` confirms a real reduction of `car+$246.w`** following the original routine; `P50 WALL` confirms the original class-1 position adjustment ran. These are host observations, not a physics substitute. The status lines are conditional: a test may legitimately have no class-1 or rough contact.
- The red-car host viewport clamp is **unchanged** and remains temporary. Full `$AB92->$AD0E` collision/service completion and original `$AFA6..$AFB2` event callback closure are deferred; callbacks must not be faked or allowed to write through invalid pointers. Car-to-car forces remain unintegrated.
- Task-local original control ordering accepted in Pass 38, `$A1B6` and `race+$6C` initial route assignments, native `$A3A2/A4FE` navigation, manual throttle/steering, lap counting and optional pit test are preserved.

## Test

Run `tests/Stage_3b_Pass50` beside `resource_39.bin`. Drive red with **T**, **Left Shift** throttle and **Left/Right** rotation across distinct ground and near a wall. Right-click to finish, then `Echo $RC`. Report `CONTACT`, `SPEED`, `WALL`, the remaining P50 status lines, and whether off-road motion now differs from Pass 49. Yellow pits remain optional.
