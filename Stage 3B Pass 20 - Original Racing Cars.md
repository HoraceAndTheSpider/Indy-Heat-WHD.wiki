# Stage 3B Pass 20 — Original racing-car graphics ($38)

**Status:** Native HUNK candidate. Pass 19 (original Illinois backdrop / palette / visual projection) owner accepted, `$RC=0`. Pass 20 is subject to owner Amiga testing.

## Bounded extraction

This pass builds directly on the accepted Pass 19 four-car 68000 HUNK harness and reuses the known-working original Illinois background, 32-colour race palette, `$B082` world-to-screen projection and left-mouse-button hold/exit. There is no change to the proven scheduler, steering, speed, route-acquisition, lap-progress or CPU direction slices.

The car-frame selector at original runtime **`$AB22..$AB55`** is retained byte-for-byte, including the scheduler gate prefix `$AB22..$AB29`. The host uses the **`$AB2A`** entry *after* that original gate to run selection for each of four completed car contexts on the recovered host stack. The original `car+$272.b` heading supplies rotation, and the original projected `car+$218.w` Y selects perspective. The selected frame number is written by the original code into `car+$21E.w`.

The established retail normal frame formula is preserved:

```
frame = ((heading + 4) & $ff) >> 3
frame += 40
if screen_y >= $38: frame += 112
if screen_y >= $7e: frame += 112
```

There are 96 normal frames across the full source `$38` bank: `40..71`, `152..183`, `264..295`. All are present, as unmodified original two-plane frame raster bytes and original four-byte width/height/signed hotspot descriptors (main image +`$2D30`). These fixtures total **3,632** frame bytes and **384** descriptor bytes. The runtime host also includes a *mechanically decoded*, lossless indexed-pixel view (10,856 bytes) and 336-entry original-frame-to-96-normal-frame lookup. `make_car_sprite_fixtures.py` regenerates that view from the raw originals. The `$38` format is **plane-major within each frame**: plane 0 occupies `height × 2` bytes, followed by plane 1 occupying another `height × 2` bytes. The input is **not** row-interleaved. This matches the Editor App’s `decodeCarBank` implementation and prevents disjointed car pixels. The remaining 240 original `$38` frames are deliberately deferred; their alternative game-state meanings are not assumed.

## Diagnostic rendering

The host uses a temporary AmigaOS Intuition screen and `graphics.library` pixel plotting; **the original Indy Heat Blitter composition, foreground occlusion and screen/Copper setup have not been integrated**. Each car has one normal frame, selected by the retail 68000 routine, using actual allocated car context positions after accepted source routines have executed. The existing original `$B082` projection supplies car screen position; the frame descriptor's signed X/Y hotspot is **subtracted** to centre the sprite correctly.

Pixel meaning from original source two planes:

| Value | Display effect |
|---|---|
| 0 | Transparent; backdrop pixel retained |
| 1 | Race palette index `1`, black tyre/detail on every car |
| 2 and 3 | Car body family base + value |

Family bases are red `28`, grey/white `4`, yellow `20`, blue `12`. Thus the car body uses retail colours `30/31`, `6/7`, `22/23`, `14/15` respectively. These mappings are the established original `$38` colour semantics, not new palette choices. Four separate cars are drawn after the route diagnostics.

## Build, test and evidence

The candidate filename is **`Stage_3b_Pass20`**, with complete BarFly-compatible Motorola source **`Stage_3b_Pass20.s`**. The ZIP contains the complete binary, source, build script, prior fixtures, all new `$38` source fixtures and this Wiki file. The existing known-good `resource_39.bin` must remain beside the executable in the AmigaDOS current directory, as in Pass 19. The full original 51,200-byte backdrop is not embedded into the HUNK.

Test sequence:

```
Stage_3b_Pass20
[inspect original Illinois backdrop with four actual Indy Heat car images]
[left mouse click]
echo $RC
```

Expected message: `Stage 3B P20 PASS: original Illinois car graphics` and `$RC=0`. The click hold is unchanged from owner-accepted Pass 19. Static HUNK-building assertions cover the byte-exact `$AB22..$AB55` code, the 96-frame source data and descriptors, indexed-bank contents, original `$B082` bytes and the retained engine calls. **The static checks do not substitute for Amiga execution or visually confirmed frame positioning.**

## Deliberately not demonstrated

This is a static visual confirmation of four car state snapshots after bounded original 68000 engine pulses. It is not yet a live continuously animating four-car AI race; automated waypoint arrival and the full original CPU/physics/collision path remain unintegrated. Original Indy Heat Blitter rendering, masked foreground and native display ownership remain future extraction steps, appropriate before FLTF integration. The temporary Intuition host is not proposed as the finished graphics backend.
