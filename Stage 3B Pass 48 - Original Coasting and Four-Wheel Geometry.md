# Stage 3B Pass 48 — Original coasting and four-wheel geometry

**Test status:** Local source assembly/byte checks passed. Original Amiga runtime acceptance pending.

## Intent and baseline

Pass 48 continues from Amiga-accepted Pass 47. The intent is **extract and relocate original game instructions**, not write a replacement driving model. Existing four-car task-local control, A/B starting assignment (`race+$6C.l` via original `$A1B6`), signed route navigation and manual throttle remain unchanged.

## Original executable code now active

| Retail address | Standalone label | Integration and provenance |
|---|---|---|
| `$ACD8..$ACE1` | `Original_ACD8_RetailCoast` | Complete original 12-byte throttle-off routine. Replaces previous no-op `HostLiveCoastBoundary` call from original `$A8A0`. Clears car `$0310.w`, copies original max-cap `$024A.w` to current cap `$024C.w`. Byte-for-byte original, including RTS. |
| `$AEF0..$AF1D` | `Original_AEF0_WheelGeometry` | Original per-wheel offset, velocity/position and screen-projection arithmetic. Four invocations per live car update, in retail `$AB68` wheel record order (`+$27A`, `+$290`, `+$2A6`, `+$2BC`). Only BSR.W displacements to relocated `$B042` / `$B082` differ from retail. |
| `$AFCC..$AFFF` | `Original_AFCC_SurfaceClass` | Original two-bit Surface lookup through `A6+$4296`, including its original shifts, packed-row address arithmetic and bit tests. Completely byte-identical to retail; called through bounded host observer. |
| `$B026..$B041` | `Original_B026_RecoveryLookup` | Original Recovery-field lookup through `A6+$429A`. Completely byte-identical to retail; called through bounded host observer. |

### Verification

The packaged assembler's static checks compare each disassembled instruction range with the corresponding unmodified bytes extracted from the retail game image. `$AEF0` is compared except for the operands of its two relocated BSR.W instructions. The accepted Pass 47 preflight and task-local control checks also remain enabled.

No executable instruction range listed above is represented as an opcode `dc.w` array. `incbin` is retained for original lookup tables and resource/map data.

## Explicitly unfinished original code paths

- The complete retail `$AB68` wheel-contact/collision dispatcher is **not yet active**. Pass 48 calls its first four `$AEF0` geometry leaves but **does not** call the original `$AF1E` contact-effects or `$AD0E` collision/service closure. Surface/Recovery class sampling remains read-only. It would be incorrect to claim retail road/gravel/grass contact forces are running.
- Full original `$A194` vehicle initialization is not transplanted. Per-wheel record offsets (`wheel+$11`) still depend on the standalone harness's current seed state. The geometry instructions are real, but their full retail setup and all downstream effects are not yet represented.
- The red-car screen-edge guard remains a temporary host safety device, not original game collision behaviour.
- P-key pit request/release remains host-adapted; actual repair/refuel and manual-car pit service remain outstanding.
- `$AA5A` speed tail at `$AA84` and retail `$AB68 -> $AF1E/$AD0E` wheel handling should be the next dependent original extraction, with original initializers and ancillary effects treated as dependencies, not omitted silently.

## Amiga test

Run `tests/Stage_3b_Pass48` from `tests/` beside `resource_39.bin` or assemble `Stage_3b_Pass48.s` with BarFly. Let all CPU cars drive. Optionally press `T`, use Left Shift to accelerate, Left/Right to steer and release throttle several times to exercise original `$ACD8` coasting. Right-click to quit. Pit testing is optional and unnecessary unless you choose to test it.

Report printed P48 status lines, `$RC`, whether throttle-off behaviour differs and whether any CPU driving/graphics regression occurs. If preflight fails, report its stage number. The user’s Amiga result determines acceptance.
