# Stage 3B Pass 22 — Native five-plane car compositing

**11 October 2026 — candidate; hardware acceptance pending.** Owner explicitly confirmed Pass 21's click-to-place mouse input and original Illinois `$3A` foreground masking, in addition to the earlier four-car scheduler/motion tests, with `$RC=0`.

## Scope

Move the Pass 21 car-pixel drawing from per-pixel `graphics.library/WritePixel` to native Amiga **bitplane memory**. Keep all accepted runtime offsets, car contexts, two generations of scheduler tests, route/wrap/AI heading tests, original `$B082` projection, `$AB22/$AB2A` original normal car frame selection, indexed `$38` frames, original `$3A` foreground and 32-colour palette. Continue displaying the unmodified retail Illinois resource `$39` through the existing temporary Intuition diagnostic screen. This **does not transplant the original `$4714/$4814` renderer** or install bare-metal interrupts; those remain future original source extraction tasks.

## Five-plane pixel write adapter

For each visible, nontransparent `$38` pixel whose mask lookup is drawable, derive a native display colour index exactly as in the accepted P20/21 visual rendering. Bit 0 of a source pixel maps to the original shared black-tyre colour 1; source 2/3 map to the four documented original colour-family bases 28/4/20/12, producing palette pairs 30/31, 6/7, 22/23 and 14/15. Use the accepted original `$3A` mask: bytes `[0..$27FF]`, 40 bytes per line, MSB-first, **1 means drawable and 0 means retain scenery**. The final four `$3A` bytes remain an untouched trailer.

The bounded P22 host adapter takes the `Window.RPort`'s `BitMap` pointer at RastPort `+$04`, iterates the first five `BitMap.Planes[]` pointers beginning at `BitMap+$08`, and writes the five colour-index bits into their respective Chip RAM addresses. For X/Y clipped to `[0,319]×[0,255]`, each target byte is `Planes[p] + (Y*40)+(X>>3)`; the memory bit is `7-(X&7)`. The 68000 adapter uses `MULU`, `LSR`, `BTST D2,D3`, `BSET D1,(A0)` and `BCLR D1,(A0)`. Its code is generated from `Stage_3b_Pass22.s`, rather than implementing an HTML5 renderer.

`RenderIllinoisFrame` uses the same Amiga `graphics.BltBitMap` for the original background, draws diagnostic route lines, calls `graphics.WaitBlit` **before** direct Chip RAM writes, then overlays the cars. It retains `graphics.WaitBlit` at the end. Mouse-click redraw starts with a full backdrop copy so no ghost trails remain. Original `$38` frame descriptors, colour mappings and `$3A` mask byte patterns are never modified. No `graphics.WritePixel` call remains in the car rendering loop.

This is deliberately **an intermediate hardware-facing adapter**: direct CPU bitplane writes are not the original game's optimised Blitter BOB compositing, and Intuition still owns the diagnostic screen and mouse events. The ultimate engine target remains the original Indy Heat source-derived native renderer and hardware timing, independent of Intuition and subsequently integrated behind an FLTF host boundary.

## Native smoke test

Use `tests/standalone68k/Stage_3b_Pass22` with original `resource_39.bin` in the AmigaDOS current directory, as in the accepted Pass 21. The ZIP includes the complete `Stage_3b_Pass22.s`, mechanical HUNK builder, unchanged original fixtures and this documentation. Left-click places the red car at screen X/Y only, retaining the four engine state positions; the fixed yellow comparison car exposes the foreground-mask boundary. Right-click returns to DOS.

```
Stage_3b_Pass22
[Inspect four coloured cars and foreground edges; left-click to relocate red]
[Right-click to close]
echo $RC
```

Expected:

```
Stage 3B P22 PASS: Illinois native planar car compositing
0
```

Static source/HUNK checks confirm byte-accurate retained engine slices, `$38` frame pixels and `$3A` mask bytes, original projection and selectors, absence of the per-pixel library `WritePixel` call, presence of five-plane `BSET/BCLR` instructions, clipping and a Blitter wait before the direct writes. **Only the user's Amiga visual result can accept this milestone.**

## Next original-source boundary

Trace and transplant the authentic game car-draw / display-tail dependency path around `$4714`/`$4814`, including its incoming registers, A5/A6 data and all Blitter register side effects. Preserve palette-family colour mapping and the proven foreground-mask meaning. After authentic graphics drawing is available, add frame timing and original CPU input/arrival/control closure towards four autonomous AI cars.
