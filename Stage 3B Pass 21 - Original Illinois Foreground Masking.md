# Stage 3B Pass 21 — Illinois original foreground masking ($3A)

**Status:** Native Amiga 68000/HUNK candidate awaiting owner visual confirmation and `$RC` result. **Pass 20 is owner accepted**, including corrected original `$38` cars and `$RC=0`.

## Scope and provenance

Retain the accepted 68000 scheduler, four car contexts, original motion/steering, A/B/C routes, CPU heading/direction, nearest waypoint and bounded lap test routines. No previously accepted original engine routine is changed. Retain the Pass 19 Illinois original 51,200-byte 5-plane resource `$39` and 32-colour retail palette, the original `$B082` projection and Pass 20 byte-exact `$AB22–$AB55` frame selection (host enters `$AB2A` after the original scheduling gate), normal `$38` car sprite bank and four correctly rendered colour families.

The **exact original resource `$3A`** from the retail `Disk.1`/Wiki is now packaged as `fixtures/Illinois_foreground_3A.bin` (**10,244 bytes = `$2804`**). This fixture's Dropbox content hash was independently verified against the project's canonical `/wiki/data/raw/resource_3A.bin`:

```
897fbea83a379dcc7eb40d9e1c27bf88b085c4826329d1575ca68742a85f2de7
```

### Original mask layout

The Editor App explicitly decodes `$3A` from **offset zero**, not offset four. The foreground bitmap is the first **`$2800` bytes**, 320×256×1bpp in ordinary 40-byte screen rows; the four remaining bytes are a **trailer** (`08 88 00 00`). An earlier assumption that the four bytes were a header is incorrect and is not carried into this implementation.

Pixel test:

```
if 0 <= screenX < 320 and 0 <= screenY < 256:
    offset = screenY * 40 + (screenX >> 3)
    bit = 7 - (screenX & 7)
    isForeground = (resource3A[offset] >> bit) & 1
```

The diagnostic sprite compositor checks that bit only for a non-transparent `$38` car pixel. **Corrected mask polarity:** when the bit is **set**, the car pixel may be drawn; when the bit is **clear**, the original background/foreground stays visible. The previous Pass 21 candidate reversed this polarity, incorrectly removing cars over large portions of the road. Transparent source-0 car pixels never touch the backdrop. All screen coordinates are checked unsigned before indexing the mask; negative and out-of-range pixels do not read beyond its `$2800`-byte bitmap.

This **uses original source bytes**, but the per-pixel condition/graphics.library plotting is a **bounded diagnostic adapter**, not yet a byte-exact transplant of the full retail Indy Heat blitter mask/composition routine. The original foreground relationship can now be validated visually and compared with the Editor's foreground layer. The race-route line overlays deliberately remain unmasked diagnostic information and are not intended to represent the final game's layer order.

## Native test

Complete source `Stage_3b_Pass21.s` and executable `Stage_3b_Pass21`, with complete prior original fixtures, complete original foreground and reproducible static HUNK builder, are bundled in a single ZIP. Use the same AmigaDOS current directory as accepted P20; the original `resource_39.bin` backdrop remains a runtime file from P19/P20. The `$3A` foreground is compiled into the candidate, **not** loaded from a separate runtime file.

```
Stage_3b_Pass21
[LEFT CLICK places red car at clicked x/y across track/scenery]
[The yellow comparison car remains at its fixed mask boundary]
[RIGHT mouse click closes the screen]
echo $RC
```

Expected:

```
Stage 3B P21 PASS: Illinois original foreground masking
0
```

The source retains the two-generation, four-car native scheduler and existing verification routine calls. Car positions are still bounded static test snapshots, not a complete running AI race. For an observable comparison, only the display positions of red and yellow are set to known mask-boundary locations; two other cars retain their real projections. No physics position changes. Static checks compare the full `$3A` data against the original hash, confirm MSB-first indexing, 40-byte row stride and clipping instructions and recheck original `$B082`, `$AB22`, `$38` and all earlier engine signatures. These checks are **not** a substitute for owner hardware acceptance.

### Deferred original renderer closure

The final Amiga implementation will extract the game's native Copper, Blitter, foreground-mask compositor and timing/interrupt code rather than retain the temporary Intuition/graphics.library host adapter. Real car-to-car/contact physics and four autonomous AI cars continuously racing on the original track also remain future milestones. P21 establishes the asset/layout rule and an executable 68000 mask-application check, not complete production foreground rendering.


## Pass 21 corrected visual boundary test (owner requested)

The first Pass 21 candidate returned no visibly inspectable cars because the original selected static car positions may be fully covered by the foreground mask. The corrected Pass 21 retains those same four 68000 car contexts and all physics tests, but uses two *presentation-only* projected positions solely for masking inspection: red at screen `(193,179)` with 37/75 source pixels displayed and 38/75 covered by mask `$3A`, and yellow at screen `(222,187)` with 73/77 displayed and 4/77 covered. These counts use the source `$3A` bitmap and the preserved plane-major `$38` pixel data. The original speed, heading, and world-space car `$250/$258` fields remain unchanged. The other two cars retain normal projection. Graphics pass remains **pending** owner visual confirmation and `$RC=0`.

## Pass 21 interactive foreground verification (owner requested)

The owner reported that the earlier fixed test did not demonstrate correct masking: the red car looked fragmented and the yellow car was drawn in front of scenery. The previous diagnostic interpreted `$3A` set bits as *occluding* car pixels, which suppresses cars over large parts of the road. The updated diagnostic interprets a **set bit as drawable** and a **clear bit as not drawable**; the interpretation is now explicitly testable on Amiga rather than being presented as proof of the entire retail Blitter implementation.

- `Stage_3b_Pass21.s` and matching native 68000 HUNK keep the original race engine and source pixels untouched.
- Host Intuition window is temporary for P21 only; it requests `IDCMP_MOUSEMOVE` and `IDCMP_MOUSEBUTTONS`, with `WFLG_REPORTMOUSE` and `WFLG_RMBTRAP`.
- **Left click-to-place** moves only the *red diagnostic car* in screen coordinates (`IntuiMessage.MouseX/MouseY`), never the engine position fields. **Right mouse press** closes and returns `$RC=0` if all earlier checks passed.
- Each movement refreshes the 320×256 original `$39` backdrop from Chip RAM, redraws route overlays, and draws four original `$38` cars, eliminating trails. All graphics.library calls occur from the AmigaOS host stack.
- Initial test centres: red `(193,179)` **38/75 visible pixels**, yellow `(224,178)` **40/77 visible pixels** under the revised bit interpretation. Yellow remains fixed for comparison; red follows pointer while LMB held.
- Static mechanical HUNK generation and original-byte checks pass; **user's live Amiga visual acceptance is still pending**.

This remains an **original-resource diagnostic adapter** pending full original render code extraction; it must not be carried into FLTF as an Intuition dependency. The interpretation of `$3A` mask polarity has been visually confirmed by the owner, with the click-to-place control now awaiting a separate input test.

## Pass 21 retained mouse-coordinate correction — 11 October 2026

Owner confirms foreground masking works and `$RC=0`, but dragging the red test car caused a full redraw without relocating it. Root cause: `RenderIllinoisFrame` **overwrote `visualCarDisplayX/Y` with fixed `(193,179)` every redraw**. Mouse input was correctly sampled from `IntuiMessage.MouseX/MouseY`, then immediately discarded by the renderer. This was a presentation-state bug, not original `$B082` projection or a defect in the original mask.

The complete Pass 21 candidate now uses **left-click to place** rather than dragging. `IDCMP_MOUSEBUTTONS` captures `SELECTDOWN`; window-local coordinates are unsigned-clipped to 320×256, saved to separate persistent `visualRedTestX/Y` BSS fields, and loaded back into the red-car display override by `RenderIllinoisFrame` before each draw. The temporary `visualCarDisplayX/Y` scratch fields may still be set to `$FFFF` for other cars without losing the saved red coordinates. Right-click closes the display; all engine fields remain unchanged. Click placement does not alter `$38` frames or the `$3A` mask. Build's static checks explicitly guard this retention and the button-only event path.

Previous native masking was accepted; interactive click placement awaits owner's Amiga confirmation. No production claim for this temporary Intuition adapter.
