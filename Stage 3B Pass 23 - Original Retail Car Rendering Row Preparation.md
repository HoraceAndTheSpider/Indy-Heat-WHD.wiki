# Stage 3B Pass 23 — Original retail car-rendering row preparation

**11 October 2026 — native candidate; Amiga acceptance pending.** The user
accepted P22 with the original Illinois circuit, `$38` car graphics, `$3A`
foreground masking, click-to-place and direct screen bitplane writes, `$RC=0`.
The path overlay sometimes flickers; it is purely diagnostic and is **not**
part of the original game. P23 deliberately does not spend work on it.

## Bounded extraction

The entry path at retail `$4814` begins with a mode/state gate that can branch
out of the game routine. P23 starts *after* that gate at `$481C` and embeds
all **70 original source bytes at `$481C..$4861`** in the same order, no patched
branches or operand changes. A host-only `RTS` is placed at the boundary
`$4862`; the retail continuation from `$4862` is not yet entered.

This is the car-drawing **row-preparation and masked-word** stage, not
completion of the original `$4714/$4814` display/compositing call graph. It
executes on the native 68000 within a private host fixture, not in JavaScript.

Inputs and original fixed offsets preserved:

| Source | Description |
|---|---|
| `D0.w`, `D1.w` | Requested screen X/Y, relative to `object+$06/+08` |
| `A0` | Controlled original-format drawing object. Word at `+$00` determines row count for the original `DBRA`. |
| `object+$12.l` | Source two-byte-per-row foreground/collision mask word pointer |
| `A6+$4292.l` | Raster source base, set by host only for this smoke test |
| `A6+$496A` | Original per-row word workspace, inspected after the original routine returns |

Source address calculation is the original `Y*40 + ((X>>3) & ~$0001)`.
Each successive source longword advances 40 bytes; the two-byte mask stream
advances by two. The row operation is *original* `ASL.L D1,D0` (shift count = `X&15`), `SWAP`, `AND.W`
followed by `MOVE.W` into the `$496A` scratch area. The source's short
branch and word displacement of `DBRA` stay unmodified. The local 70-byte
fixture `Stage3B_Original_481C_4862.bin` is compared to emitted 68000 bytes.

## Deterministic Amiga-runtime probes

The host constructs a valid mock object (`+$00.w = 2`, `+$06/+08.w = 0`,
`+$12.l -> { $FFFF,$00FF }`) and a 96-byte private source raster in BSS.
Neither source object nor CPU frame drawing changes the original game data.
The two tests run sequentially, rewriting overlapping raster words **only
after** the first output has been validated.

| Input X/Y | Raster longwords | Required `A6+$496A/+496C` outputs |
|---|---|---|
| `(0,0)` | `$F0080000` at +0, `$39A55555` at +40 | `$F008`, `$00A5` |
| `(19,1)` | `$8000A5F0` at +42, `$C003FF00` at +82 | `$0005`, `$001F` |

An original-code output mismatch branches to the existing failure path, so
`$RC=0` on the Amiga requires both native executions to succeed **before**
opening the accepted Illinois diagnostic screen. There is no new hardware
interrupt/DMA ownership, no switch from the host stack into an unsafe
rendering stack, and no writes to custom chipset registers in this slice.

## Amiga smoke

Keep the same `resource_39.bin` in the executable's working directory:

```
Stage_3b_Pass23
[Illinois scene; left click places red car, right click exits]
echo $RC
```

Expected output and status:

```
Stage 3B P23 PASS: original retail car draw-row preparation
0
```

The image intentionally looks like accepted P22; it is only a regression
check. No new visual acceptance requirement is imposed on the diagnostic
route lines. The original `$38` data, `$AB22` selector, `$3A` foreground,
`$B082` projection, scheduler, AI/physics/lap tests and original Illinois
palette remain unchanged.

**Limit:** this tests one internal original graphics arithmetic/sampling
slice. It does **not** prove an original complete BOB composer, Blitter
command stream, native Copper display, automatic CPU racing or FLTF display
integration. The next graphics pass should extend the original `$4814`
continuation and its real drawing buffers/Blitter dependencies after their
reachable side effects and owner input have been proved.

## Build/fixtures

`Stage_3b_Pass23.s` is the complete Motorola source; `build_pass23.py`
mechanically emits HUNK CODE+BSS and checks original source opcodes/fixtures.
`verify_pass23_probe.py` checks the numeric expectations independently but
is not a 68000 emulator. BarFly/hardware behaviour on the owner's Amiga
remains authoritative. GitHub/Dropbox are read-only.
