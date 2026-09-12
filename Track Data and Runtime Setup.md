# Indy Heat — Track Data and Runtime Setup

This page documents the established Amiga circuit data structures, resource loading, coordinate systems and runtime setup behaviour.

Related pages:

- [[Waypoint, AI and Car Behaviour]]
- [[Further Investigation]]

## 1. Disk and main program

The retail disk is a standard 901,120-byte Amiga DD disk image.

The game is largely raw-sector/resource driven rather than using an ordinary AmigaDOS filesystem.

The supplied `Disk.1` contains **96 recognised File Imploder-compatible compressed blocks**.

The principal program block:

```text
Disk offset:       $002C00
Disk sector:       22
Compression:       File Imploder / EDAM
Decompressed size: $1206A
```

The decompressed main program contains both executable code and substantial static game data, including race descriptors and waypoint/path data.

## 2. Runtime placement of the main image

The boot/decompression path does not transform the waypoint data while decompressing it.

After decompression, the main image is copied into the game runtime area beginning at:

```text
$1000
```

Consequently:

```text
runtime address = main-file offset + $1000
main-file offset = runtime address - $1000
```

This relationship has proved useful when moving between static disk analysis and runtime code references.

The boot path eventually transfers control into the ordinary game startup code. Any destructive preparation of the waypoint/path records therefore happens **after decompression/copying**, not as part of the File Imploder process.

## 3. Resource directory

The retail main program contains a sequential resource directory at approximately main-file:

```text
$3C6A
```

There are **108 directory entries**.

Each entry is 22 bytes:

```text
+00.w  resource ID
+02.w  first disk sector
+04.w  sector count
+06.l  decompressed size
+0A.l  packed/read allocation field
+0E.l  runtime pointer/state
+12.l  allocation-size field
```

The HTML5 viewer locates and validates this structure rather than relying solely on its known retail-build offset.

## 4. Circuit resource groups

Each circuit has four principal resources.

Known resource-group bases are:

```text
$39  Illinois
$3D  New Jersey
$41  West Canada
$45  South California
$49  East Canada
$4D  Indianapolis
$5A  Michigan
$5E  Colorado
$62  North California
$66  Kentucky
```

Within each group:

```text
base+0  $C800        320×256×5bpp circuit artwork
base+1  $2800/$2804  320×256×1bpp foreground/occlusion mask
base+2  $1180        160×112 packed 2bpp surface map
base+3  $0460        40×28 byte recovery/direction field
```

### Important `$2804` correction

Some `base+1` resources are `$2804` rather than `$2800`.

The four extra bytes are **trailing bytes**.

The 320×256 bitmap starts at byte zero.

Earlier experiments that skipped four leading bytes therefore displaced the occlusion mask and were incorrect.

## 5. Circuit artwork

`base+0` is:

```text
320 × 256 pixels
5 bitplanes
32 colour indices
size $C800
```

The current research viewer can decode the pixel indices.

The circuit-specific display palettes are separate from the bitmap itself.

## 6. Foreground / occlusion map

`base+1` is a full-resolution:

```text
320 × 256
1 bit per pixel
```

It has been code-traced through the moving-object/car drawing path.

The rendering routines calculate the corresponding mask position from the moving object's screen coordinates, combine the circuit mask with the object's sprite mask and feed the result into the BOB/blitter drawing process.

Its purpose is therefore established as the **foreground/behind-scenery mask**: cars and other moving objects can disappear behind scenery represented by this map.

## 7. Surface map

`base+2` has size:

```text
$1180 = 4480 bytes
```

It is a packed:

```text
160 × 112
2 bits per cell
```

logical map.

Each logical cell corresponds to:

```text
2 × 2 gameplay screen pixels
```

Four cells are stored per byte, high pair first.

The surface classes are now substantially code-proven:

```text
0  normal driving surface

1  collision / edge correction
   Uses the +3 recovery-direction field.

2  stronger slowdown surface
   Speed reduction approximately speed >> 5.
   Secondary response magnitude 36.

3  weaker slowdown surface
   Speed reduction approximately speed >> 6.
   Secondary response magnitude 20.
```

This means the game does not require separate collision and slowdown bitmaps. Those behaviours are packed into one two-bit surface classification.

## 8. Recovery / direction field

`base+3` has size:

```text
$0460 = 1120 bytes
```

It is:

```text
40 × 28 bytes
```

with one direction value per:

```text
8 × 8 gameplay pixels
```

The runtime lookup is effectively:

```text
index = (y >> 3) * 40 + (x >> 3)
```

Surface class `1` invokes this field to obtain the direction used for positional recovery/correction.

The values form coherent vectors around the circuit when visualised.

## 9. Race-record order is not resource order

The event/race descriptor order is different from the circuit-resource order.

The reliable mapping is:

| Race record | Circuit | Resource base |
|---:|---|---:|
| 1 | Illinois | `$39` |
| 2 | Indianapolis | `$4D` |
| 3 | New Jersey | `$3D` |
| 4 | West Canada | `$41` |
| 5 | South California | `$45` |
| 6 | East Canada | `$49` |
| 7 | Michigan | `$5A` |
| 8 | Colorado | `$5E` |
| 9 | North California | `$62` |
| 10 | Kentucky | `$66` |
| 11 | Indianapolis repeat event | `$4D` |

The circuit base must therefore be derived from the race record's resource-directory pointer rather than inferred from list position.

This distinction invalidated several early overlay experiments.

## 10. Circuit-local car coordinates

Before nearest-waypoint processing, the car's world position is converted into a circuit-local coordinate system.

The relevant behaviour is:

```asm
move.l  $68(a4),d0       ; car X, 16.16
tst.w   $6A(a1)          ; circuit orientation
bpl.s   .x_ok
neg.l   d0
.x_ok:
add.l   $62(a1),d0       ; circuit-local X origin
move.l  d0,$250(a5)

move.l  $6C(a4),d0       ; car Y, 16.16
add.l   $66(a1),d0       ; circuit-local Y origin
move.l  d0,$258(a5)
```

Thus race fields:

```text
+$62.l  X origin
+$66.l  Y origin
+$6A.w  X orientation / negation control
```

are genuine runtime coordinate-system parameters.

This is distinct from the final circuit-local-to-screen projection.

## 11. Real circuit-local to screen projection

The actual projection family has now been located around runtime:

```text
$B082
```

It uses division/perspective-style arithmetic.

It is **not** a simple fixed X/Y scale or affine transformation.

When the currently inferred runtime waypoint representation is fed through this projection, approximately **94–100% of route points**, depending on circuit/route, fall onto surface class `0`.

That is strong independent evidence that `$B082` is the correct projection family.

Earlier waypoint diagrams based on `x × 2`, fixed offsets or manually fitted affine transforms are superseded.

## 12. Track setup

Ordinary circuit setup loads the three supporting circuit resources and places their pointers in globals based from `A6`:

```text
A6+$4292  foreground/occlusion map
A6+$4296  packed 2bpp surface map
A6+$429A  40×28 recovery/direction field
```

After this, setup calls runtime `$1080` for the route descriptors.

`$1080` scans each route's six-byte records, examines:

```text
point[2] & $7F
```

and stores the maximum progress value into descriptor byte `+10`.

This setup routine is **not** the path-record normaliser. By this point the route data must already be in the form expected by the game.

## 13. Copylock is separate from track interpretation

The existing WHDLoad slave patches runtime `$9918` with its replacement for the original Copylock behaviour.

That patch should be treated as a protection/runtime compatibility issue rather than evidence about circuit or waypoint representation.

There is currently no reason to connect the Copylock processing with track-data interpretation.

## 14. Circuit travel direction

Direction inferred from waypoint progression and corroborated by the race orientation data is:

| Circuit | Direction |
|---|---|
| Illinois | Anticlockwise |
| Indianapolis | Anticlockwise |
| New Jersey | Anticlockwise |
| West Canada | Clockwise |
| South California | Clockwise |
| East Canada | Clockwise |
| Michigan | Anticlockwise |
| Colorado | Clockwise |
| North California | Anticlockwise |
| Kentucky | Clockwise |

These directions are useful when validating path topology and artwork correspondence.