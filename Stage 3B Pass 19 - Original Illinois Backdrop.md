# Stage 3B Pass 19 — Original Illinois Backdrop

Updated: 10 October 2026. **Status: source assembled and PASS/$RC=0 reported; graphical inspection pending after mouse-wait correction**.

## Owner acceptance baseline

- Passes 4–17 had owner-confirmed `PASS` and AmigaDOS `$RC=0`.
- Pass 18 was accepted after correcting the original `$B082` perspective projection; the map orientation matched the Editor and `$RC=0`.

## Bounded change

Pass 19 keeps the accepted two-generation, four-context test, all current original numerical/gameplay slices and the native Illinois route/pit/surface/recovery pointer graph. After restoration to the host task stack, it presents the original Illinois backdrop instead of first clearing the screen.

The **original Illinois backdrop is resource `$39`**, an unaltered **320×256×5 bitplane**, **51,200-byte** plane-major asset. The authoritative binary is the already-provided current Wiki asset `data/raw/resource_39.bin`; no approximation or newly painted version is used. The test reads this file from the current AmigaDOS directory at run time. The user already installed that backdrop and confirmed the native executable displayed PASS/$RC=0; the original keyboard dismissal meant the actual image could not be inspected. The correction uses an `IDCMP_MOUSEBUTTONS` event gate and accepts only `SELECTDOWN` ($0068) on a left mouse press. The previous RAWKEY handling could close on a key event queued by the launch command. The asset is *external to the test ZIP*: the owner must copy the Wiki file alongside the executable as `resource_39.bin`. Exact 51,200-byte `Read()` success is checked; missing or truncated data causes FAIL rather than a placeholder render.

The original **32-entry race/circuit palette** is copied verbatim from the proven palette reference already used in `app/indyheat.js` (`VERIFIED_TRACK_PALETTE_WORDS`). It is **not** the Gasoline Alley palette.

The diagnostic screen remains 320×256. The temporary host owns a five-plane Intuition custom screen and full-screen borderless window. A host-side `AllocMem(51200,MEMF_CHIP)` buffer receives the source planes. A standard gfx.h `BitMap` descriptor is populated with `BytesPerRow=40`, `Rows=256`, `Depth=5` and plane pointers at offsets `0`, `$2800`, `$5000`, `$7800`, `$A000`. `graphics.library/BltBitMap` uses minterm `$C0` to copy 320×256 into the display bitmap; `WaitBlit` completes before the route/car overlay or memory release.

Route links use their original signed `+4.w` displacement. Their positions and each car's original `+$250/+$258.l` world positions are projected through the **original 68000 `$B082..$B0BF`** routine proved by Pass 18 and already used by the Editor. The diagnostic overlays follow the blit and do not modify circuit input data or car physics.

This does **not** claim that the original Indy Heat Copper setup, blitter orchestration, original `$38` car-object renderer, foreground occlusion, full autonomous AI or frame/interrupt timing has been extracted. The Intuition window is temporary, deliberately not a final engine interface. The next original-source investigation should identify the exact game backdrop screen/plane setup and safe hardware ownership before substituting original hardware routines for the diagnostic wrapper. The ultimate FLTF integration is separate and should not be assumed to accept Indy Heat's display ownership without review.

## Files and test procedure

- `tests/standalone68k/Stage_3b_Pass19.s` — complete native Motorola source, with the requested short basename.
- `tests/standalone68k/Stage_3b_Pass19` — candidate Amiga HUNK executable.
- `tests/standalone68k/build_pass19.py` — mechanical builder and static verification, using accepted source/fixture dependency files.
- `tests/standalone68k/README_Pass19.txt` — instructions and resource location.
- Original already-known fixtures from Pass 18 retained in `tests/standalone68k/fixtures/`, except backdrop resource `$39`, which is loaded from the owner's current Wiki raw asset.

Copy the real Wiki `data/raw/resource_39.bin` into the executable's AmigaDOS working directory. Run `Stage_3b_Pass19`, examine the full-colour Illinois picture with projected route and car overlays, **click the left mouse button** to exit, and run `echo $RC`. Expected output is `Stage 3B P19 PASS: original Illinois backdrop and palette` and `0`. **Static checks are not runtime acceptance.**

## Original source and technical references

- Original unmodified Illinois bitmap: retail `Disk.1` resource `$39`, exposed in the current project Wiki as `data/raw/resource_39.bin` (51,200 bytes).
- Original race palette: [[Race Presentation and Graphics Resources]] and `app/indyheat.js` / `VERIFIED_TRACK_PALETTE_WORDS`.
- Original projection: `$B082..$B0BF`, reference [[Waypoint, AI and Car Behaviour]].
- Original route/pit/physical maps and resource entries: [[Track Data and Runtime Setup]], [[Race, Car and Pit Runtime Structures]].
- Native independent 68000 extraction boundary: [[Standalone 68000 Race Engine Extraction Manifest]].

The complete game-side rendering and interrupt implementation remains outstanding and belongs on [[Further Investigation]], not a new unresolved-work page.
