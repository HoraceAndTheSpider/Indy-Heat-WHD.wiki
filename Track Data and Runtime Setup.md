# Track Data and Runtime Setup

This page describes the circuit resources and the runtime structures that connect them to the race engine. Waypoints, route choice, lap progress and pit/service behaviour are documented separately in [[Waypoint, AI and Car Behaviour]].

## Disk and main game image

The retail source is a standard **901,120-byte Amiga DD ADF**, but the game uses it primarily as a raw-sector resource store.

The main packed block begins at disk offset:

```text
$002C00
```

It uses File Imploder-compatible compression (`EDAM`) and expands to:

```text
$1206A bytes
```

The decompressed main image is copied unchanged to runtime address `$1000`, therefore:

```text
runtime address = main-image offset + $1000
main-image offset = runtime address - $1000
```

This conversion is important when comparing disassembly, race-table pointers and editor offsets.

## Resource directory

The decompressed main contains a sequential resource directory at approximately main offset:

```text
$3C6A
```

Each entry is 22 bytes:

```text
+00.w  resource ID
+02.w  first disk sector
+04.w  sector count
+06.l  decompressed size
+0A.l  read / packed allocation field
+0E.l  runtime pointer / state
+12.l  allocation size
```

The editor locates and validates this table rather than relying only on the hard-coded retail-build address.

## Circuit resource groups

A normal circuit consists of four related resources:

```text
base+0   $C800        320×256 × 5-plane background artwork
base+1   $2800/$2804  320×256 × 1bpp foreground / occlusion mask
base+2   $1180        160×112 × 2bpp surface map
base+3   $0460         40×28 × 8-bit collision-recovery field
```

Known retail groups are:

| Circuit | Background | +1 | +2 | +3 |
|---|---:|---:|---:|---:|
| Illinois | `$39` | `$3A` | `$3B` | `$3C` |
| New Jersey | `$3D` | `$3E` | `$3F` | `$40` |
| West Canada | `$41` | `$42` | `$43` | `$44` |
| South California | `$45` | `$46` | `$47` | `$48` |
| East Canada | `$49` | `$4A` | `$4B` | `$4C` |
| Indianapolis | `$4D` | `$4E` | `$4F` | `$50` |
| Michigan | `$5A` | `$5B` | `$5C` | `$5D` |
| Colorado | `$5E` | `$5F` | `$60` | `$61` |
| North California | `$62` | `$63` | `$64` | `$65` |
| Kentucky | `$66` | `$67` | `$68` | `$69` |

The race/event table order is different from resource-group order, so circuits must be associated through the race record's resource pointers rather than by list position.

## Background artwork

The `$C800` resource is exactly:

```text
320 × 256 × 5 bits = 51,200 bytes = $C800
```

The five contiguous Amiga bitplanes produce the 32-colour circuit image. The editor uses the verified original 32-colour racing palette recovered from the Illinois `r1.iff` CMAP.

## Resource +1 — foreground / occlusion mask

Resource `+1` is a full-resolution **320×256 1bpp mask** used by the drawing path to place the car behind foreground scenery such as bridges, gantries and other track furniture.

For `$2804` variants the bitmap still begins at byte 0 and occupies the first `$2800` bytes. The additional four bytes are trailing data; they are not a prefix and must not shift the bitmap.

Editor implication: the foreground layer is edited at true one-pixel resolution and the four trailing bytes are preserved.

## Resource +2 — surface behaviour map

Resource `+2` is code-proven as a packed **160×112 2bpp map** covering the 320×224 gameplay area. Each logical surface cell therefore covers **2×2 gameplay pixels**.

Packing is four two-bit cells per byte, high pair first.

The current code-proven behaviour is:

```text
0  Normal / ordinary surface
1  Edge / collision correction; invokes resource +3
2  Slowdown A; stronger speed reduction
3  Slowdown B; weaker speed reduction
```

Classes 2 and 3 use different speed-reduction arithmetic. Class 1 is the important link to the recovery field described below.

## Resource +3 — collision-recovery direction field

Resource `+3` is **not a bitmap** and is not the normal racing direction.

It is exactly:

```text
$0460 bytes = 1120 bytes = 40 × 28
```

Each byte covers one **8×8 gameplay-pixel cell**. The lookup routine calculates:

```text
index = (y >> 3) * 40 + (x >> 3)
```

and reads the byte through the circuit-specific pointer held at approximately:

```text
A6+$429A
```

The traced race-physics consumer reaches this lookup when the corresponding `+2` surface lookup returns **class 1 — Edge / collision**. The other surface classes follow different behaviour paths. This proves that `+3` is a collision/recovery field rather than a general road-direction field.

### Angle representation — code-proven

The stored byte is used directly as a **256-step circle value**. The steering/correction arithmetic uses the game's sine table and the quarter-turn (`+$40`) companion value to produce the two vector components.

There is no stored display phase and no reverse-rotation option.

After applying the game's screen Y convention, the circuit-view directions are:

```text
$00  → right
$40  ↑ up
$80  ← left
$C0  ↓ down
```

Increasing the raw byte rotates the displayed direction anti-clockwise. One raw step is:

```text
360 / 256 = 1.40625 degrees
```

The resulting correction vector is applied to the car when the class-1 recovery path is active. Its strength is tied to the car's current movement state rather than being merely a visual direction label.

### Active and non-active stored cells

One `+3` cell covers an 8×8 region containing **16 of the 2×2 `+2` surface cells**.

For editor presentation:

- a recovery cell is **active/relevant to the current surface layout** if at least one of those 16 surface cells is class 1;
- a recovery cell with no class-1 intersection is still valid stored data, but the traced class-1 consumer cannot currently reach it at that location.

The latter values must not be discarded. If the Surface layer is edited so that class 1 enters that 8×8 region, the existing recovery byte becomes relevant immediately.

The editor therefore shows active recovery arrows at normal opacity and can retain non-active stored arrows at low opacity. This is a presentation distinction only; both are genuine bytes in the same `+3` resource.

See [[Circuit Editor Operations]] for editing controls.

## Runtime circuit pointers

Track setup stores the support-resource pointers at approximately:

```text
A6+$4292  resource +1 foreground / occlusion
A6+$4296  resource +2 surface map
A6+$429A  resource +3 collision-recovery field
```

The background is the associated `base+0` `$C800` resource.

## Race/event descriptor table

The retail race descriptor table begins at:

```text
main    $4902
runtime $5902
```

Record size is exactly `$82` bytes. There are 11 race/event records because Indianapolis is used twice in the event sequence.

The event order is:

1. Illinois
2. Indianapolis
3. New Jersey
4. West Canada
5. South California
6. East Canada
7. Michigan
8. Colorado
9. North California
10. Kentucky
11. Indianapolis again

The race record contains code-proven resource-directory pointers at `+$36`, `+$3A`, `+$3E` and `+$42`; these are the authoritative association between a race record and its circuit resource group.

The first `$24` bytes contain the three waypoint descriptors documented in [[Waypoint, AI and Car Behaviour]]. The full `$82` record — including the corrected `+$32.l` pit/service-block pointer, flag-man coordinates and all currently unknown fields — is documented in [[Race, Car and Pit Runtime Structures]].

## Race-local coordinate fields

The race record also carries coordinate/orientation fields used when converting car state into race-local coordinates. These fields now form part of the complete structure map in [[Race, Car and Pit Runtime Structures]]:

```text
race +$62.l  X / local origin
race +$66.l  Y / local origin
race +$6A.w  orientation / start-heading-related field
```

Observed AI setup performs an X sign change depending on `+$6A`, then adds the race origins before waypoint processing. `+$6A` must therefore not be reduced to a simple bitmap-mirror flag.

## World/local to gameplay projection

The routine at approximately:

```text
main    $A082
runtime $B082
```

projects internal world/local coordinates into the 320×224 gameplay/surface coordinate system. Collision probes use this projection immediately before the `+2` surface lookup.

This code-derived projection also aligns the decoded waypoint locations with the road/surface data and supersedes the older fixed affine waypoint transforms used during early investigation.

## Editing invariants

A circuit editor must preserve the different native resolutions:

```text
background     320×256 artwork
foreground     320×256, 1 pixel per bit
surface        160×112, 2×2 gameplay pixels per cell
recovery        40×28, 8×8 gameplay pixels per byte
```

Surface and recovery are related at runtime but remain separate resources. Changing a surface cell does not automatically rewrite the recovery byte, and changing a recovery byte does not change which surface cells invoke it.


## Race object graphics

Race presentation objects such as the flag man and pit crew are not part of the four per-circuit bitmap/support resources. They are separate self-describing object/frame banks referenced through runtime object descriptors. Their decoded formats and current resource identifications are documented in [[Race Presentation and Graphics Resources]].
