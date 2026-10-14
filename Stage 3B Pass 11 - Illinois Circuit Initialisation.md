# Stage 3B Pass 11 — Native Illinois Circuit Initialisation

Updated: 10 October 2026. **Status: ACCEPTED ON AMIGA — owner confirmed PASS and `echo $RC = 0` on 10 October 2026.**

The project owner confirmed **Pass 10 PASS and AmigaDOS `echo $RC = 0`** on 10 October 2026. That accepted bounded executable retains original `$C776` request production, original `$CDF4..$CE33` scheduler admission/insertion, original `$C7FC..$C807` epoch binding, original `$CD0C..$CD17` coroutine switching, and host-owned safe memory admission. It does *not* establish full `$B8A8` heap parity, protected-section compatibility or original `$CD18` retirement.

## Purpose and exact stage boundary

Pass 11 adds a **no-graphics, native Motorola 68000 circuit input-binding and scheduler smoke** to the accepted Pass 10 foundation. The host constructs a coherent Illinois retail race pointer graph using byte-exact data extracted from the original Disk.1 main image and its original `$3B/$3C` resources. No chip register access, graphics, audio, IRQ installation, retail loader, full AI, vehicle physics, pits or actual race updates execute. This is deliberate: test whether four original scheduled contexts can enter with the prepared track data still valid before introducing original `$A194` setup code.

**Exact original executable code still used without rewrites:** retail `$C776..$C77D` allocation request prefix, `$CDF4..$CE33` scheduler insertion core, `$C7FC..$C807` epoch pointer/snapshot writer and `$CD0C..$CD17` A5/A7 coroutine stack switch. Host-owned code binds the circuit and runs validation and sentinel task bodies. The original `$AFCA` / `$B026` lookup consumers are **not yet executed**: only their documented A6 data-pointer positions are installed. This pass therefore tests *inputs and ownership*, not surface/heading lookup maths, collisions or racing parity.

## Original asset provenance and native layouts

All raw fixture bytes are preserved as individual files under `tests/standalone68k/fixtures/`, accompanied by an optional no-Node Python re-materialiser. Source is `HoraceAndTheSpider/Indy-Heat-WHD`, `whdload/data/Disk.1`, sector 22 File Imploder (`EDAM`) main image, loaded at retail `$1000`, decoded through the checked-in `app/indyheat.js`. Resource bytes are *decompressed original content*, not bitmaps converted into collision maps. `Illinois_routes_stored.bin` is still **complemented storage data**; the 68000 harness decodes it once into live records.

| Fixture | Byte count | Original source and interpretation | Sum of unsigned bytes |
|---|---:|---|---:|
| `Illinois_race.bin` | `$82` (130) | Original event 1 race record at runtime `$5902`; original pointer values are replaced in a writable copy | `$1FAC` |
| `Illinois_routes_stored.bin` | `$33C` (828) | Original route A 46, B 46, C 45 ordinary six-byte records + final C boundary; original A/B and B/C boundary aliases retained | `$1BCF1` |
| `Illinois_pits.bin` | `$58` (88) | Four original `$16`-byte 16.16 pit records at original race `+$32` target | `$23F8` |
| `Illinois_resource_entries.bin` | 88 | Four original 22-byte resource directory entries `$39..$3C` | `$77B` |
| `Illinois_surface.bin` | `$1180` (4480) | **Original resource `$3B`**, 160×112 packed 2bpp Surface classes | `$4367C` |
| `Illinois_recovery.bin` | `$0460` (1120) | **Original resource `$3C`**, 40×28 heading/recovery byte grid | `$24D73` |

The extra C boundary is a genuine record. The array is physically contiguous so route A's end aliases B's start at `+$114` and route B's end aliases C's start at `+$228`. Route C's end is `+$336`; its boundary is not assumed to form a closed loop. Original six-byte link deltas stay relative; no synthetic route links are introduced. Stored input record bytes are transformed **bytewise XOR `$FF`** to the original in-memory form; the source fixture itself is not changed.

## Engine-side binding and data ownership

`BindIllinois` first copies the original race record, pit block and four real resource-directory records into engine-owned writable BSS. It expands the route storage bytes into a dedicated writable 828-byte live route block. It then changes only the intended relocated pointers:

- `A6+$3DD6.l` → the active `$82` race copy. Descriptor `race+$00/+04`, `+$0C/+10`, `+$18/+1C` refer to the three actual original-data route starts and boundary records. The untouched descriptor counts remain 46, 46 and 45.
- `race+$32.l` → the original four pit records. `race+$36/+3A/+3E/+42.l` → **+2 within** the four independently copied resource-directory entries. These fields are *not* treated as direct bitmap pointers.
- Resource `$3B` and `$3C` entries' original `+$0E.l` payload fields receive the relocated original decompressed Surface/Recovery arrays. Separately, `A6+$4296.l` and `A6+$429A.l` receive those map pointers for the documented original consumer interfaces.

The Backdrop (`$39`) and Foreground (`$3A`) resource entries are copied but **remain unloaded**. Likewise, the copied race's miniature-preview pointer at `race+$46` is an untouched retail-address placeholder and must not be dereferenced from this headless test. No original graphics routine is invoked. Completing the display/preview binding requires a separate test with a real presentation memory plan; leaving that work explicit is safer than pretending a headless input test can execute the complete retail car initializer.

Original race/pit/grid, lap count `8`, event number `1`, route guards, route polarity, pit-side settings and control data remain original. The dedicated A6 private workspace remains `$4ADA` bytes; each of four host-allocated A5 contexts has its own eight-aligned `$320`-byte arena chunk for the original `$31A` request. The arena/coroutines are still host-detached for reuse only after safely returning to the host A7 stack.

## Checks actually exercised on Motorola 68000

The native test checks the A6 race pointer, native descriptor counts, event/lap fields, shared A/B and B/C boundaries, decoded route A/B examples (`A first X = -63`, link `+6`; `B first X = -57`), original first pit service X high word `-$5F`, and both resource-entry payload pointers. It **reads all 4,480 Surface bytes and all 1,120 Recovery bytes on the 68000**, compares their unsigned checksums with `$4367C` and `$24D73`, then starts the unchanged Pass 10 original scheduler with four coroutines in original logical order `2,1,3,0`.

Each scheduled task checks the selected race count and known physical-map bytes using A6 offsets before yielding twice via original `$CD0C`. The host verifies all four enter/resume in two consecutive allocation cycles and performs a second full circuit validation between cycles. Only the restored host stack calls DOS/Exec; no original chipset critical section or release routine is entered. These are **structural/binding checks**, not a live race.

## Files, build and acceptance

Candidate package: `IndyHeat_Standalone_Stage3B_Pass11_Illinois_Circuit_Initialisation_Candidate.zip`.

The primary source is `tests/standalone68k/Stage3B_Pass11_IllinoisCircuitInitSmoke.s` in normal Motorola/BarFly syntax. Its `incbin` directives read six sibling `fixtures/Illinois_*.bin` assets, **so keep that folder relative to the source when assembling**. The ready-made `Stage3B_Pass11_IllinoisCircuitInitSmoke` is a structurally checked mechanical AmigaDOS HUNK candidate, not a BarFly- or Amiga-accepted executable. `build_pass11.py` is an optional desktop-only verifier/builder; `make_pass11_fixtures.py` recreates the exact input binaries without Node but is not required to run the supplied executable.

Run from AmigaDOS Shell:

```text
Stage3B_Pass11_IllinoisCircuitInitSmoke
echo $RC
```

Expected candidate PASS message: `Stage 3B P11 PASS: Illinois circuit + 4 original tasks` and result `0`. A failing source/runtime test returns `20` where DOS remains available. **Owner acceptance recorded: PASS and `echo $RC = 0` (10 October 2026).** Which of the two candidate build routes was executed was not specified; do not assume mechanical-versus-BarFly equivalence from this result.

## Following bounded integration, not included

With this headless data binding Amiga-accepted, the immediate follow-on is [[Stage 3B Pass 12 - Illinois Motion Integration]], which integrates original speed and displacement maths. A subsequent pass can isolate original `$AFCA/$B026` Surface/Recovery consumers against these same resource bytes or add an original `$A194` car-initialization leaf behind precise non-graphics stubs. Preserve the complete race, player, pit, route and A5/A6 ownership contracts. Track unresolved allocator/free-list/`$CD18`, IRQ, AI/collision and presentation questions only in the existing [[Further Investigation]] page, not in a second unresolved-work page.
