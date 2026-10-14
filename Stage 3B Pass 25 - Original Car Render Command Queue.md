# Stage 3B Pass 25 — original retail car render command queue

**11 October 2026.** Owner accepted P24 with `PASS` and `$RC=0`. P25 extends
that verified original-code extraction by executing the small **byte-exact**
retail render-command writer `$B79C..$B7AD` together with the previously
accepted `$481C..$489D` original row preparation and pre-service staging.

## Original code and live interface

At retail `$489E`, the game calls the command writer with a `BSR.W` relative
displacement `$6EFC`. On 68000, the branch base is the displacement word
address `$48A0`; thus the destination is **`$B79C`**. The full original
18-byte writer is copied unchanged into the native executable. Original
fixture: `tests/standalone68k/fixtures/Stage3B_Original_B79C_B7AE.bin`.

```asm
; Retail address $B79C, exact original instruction bytes
movea.l $070E(a0),a1  ; current command-queue write cursor
move.w  d7,(a1)+      ; command flags / packed raster state
move.w  d6,(a1)+      ; prepared raster stride
move.w  a4,(a1)+      ; saved raster word-column index
clr.w   (a1)          ; zero-word sentinel after last command
addq.l  #6,$070E(a0) ; advance cursor by three words, not four
rts
```

The original `$481C..$489D` stages registers; at its end, original code
loads **`A0 = (A6+$18A6).l`** for this service. The writer also expects
`A0+$070E.l` to point at the next free command. P25 provides a **private
host-owned display context** of `$712` bytes and a 32-byte queue. No live
Copper, Blitter, custom registers, IRQ handlers or retail-global destination
are accessed by the new native test.

The lower 16 bits of original **A4** are the raster word-column index: `1`
for the first vector and `2` for the second. The writer stores its original
`MOVE.W A4,(A1)+`; it does **not** store the address of the generated mask
rows at `A6+$496A`. This is important for the eventual full queue consumer.

## Native two-command test

The host runs the **real original 130-byte** `$481C..$489D` path, with
controlled original-format two-row masks and the original A6 workspace,
and then calls the unmodified `$B79C` writer. It repeats for a different
X/Y and signed branch outcome. The source does **not** simply populate
queue bytes from expected values; it compares the results produced by the
68k routines.

| Vector | Screen offset | Original D7.w | Original D6.w | Original A4.w | Queue cursor after |
|---|---|---|---|---|---|
| 1 | (0,0) | `$0081` | `$0028` (40) | `$0001` | start + 6 |
| 2 | (19,1) | `$0082` | `$0026` (38) | `$0002` | start + 12 |

Expected consecutive queue bytes:

```
00 81  00 28  00 01  00 82  00 26  00 02  00 00
| command 1          | command 2          | terminator
```

The native test checks both command records, preservation of the first
record, the zero sentinel at the current end, and the original `$070E`
cursor update. Failure prevents `PASS` and returns nonzero before the
visual screen opens.

## Visual regression and limits

The accepted P24 display remains: five-plane Illinois resource `$39`,
verified race palette, original `$38` car graphics and frame selector,
original `$3A` foreground mask, four-car engine smoke, and mouse
click-to-place. LMB repositions the red car; RMB closes the screen.
The waypoint/path overlays are diagnostic and may flicker, as previously
accepted; no work is spent on that temporary display detail.

This pass proves a real retail **render-command producer**, not a full
hardware compositor. It does **not** yet execute the original queued
command consumer, hardware DMA writes, Copper timing, VBlank scheduling
or continuously animated race display.

### Owner test

From the same AmigaDOS working directory containing the previously
installed original `resource_39.bin`:

```
Stage_3b_Pass25
[Illinois display unchanged, LMB place car, RMB exit]
echo $RC
```

Expected:

```
Stage 3B P25 PASS: original retail car command queue.
0
```

Mechanical builder/static fixture checks passed; owner native Amiga result
is still required. No GitHub/Dropbox repository writes were made.
