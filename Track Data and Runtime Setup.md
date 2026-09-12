# Track Data and Runtime Setup

This page records the stable disk, executable, circuit-resource and race-setup model for the Amiga version of **Indy Heat**.

## Disk and compression

The retail source image is a standard 901,120-byte Amiga DD ADF. The game uses the disk primarily as a raw-sector resource store rather than as a conventional file-oriented AmigaDOS installation.

The existing WHDLoad slave confirms the sector-based loading model: the replacement loader converts sector/count values into byte offset/length and loads from `Disk.1`.

The disk contains approximately 96 recognised File Imploder-compatible compressed blocks, including `EDAM` / `IMP!` family signatures.

The main packed program block begins at disk offset:

```text
$002C00
```

Its decompressed length is:

```text
$1206A bytes
```

The boot process copies the decompressed main image to runtime base `$1000`, so for addresses within that image:

```text
runtime address = main-file offset + $1000
main-file offset = runtime address - $1000
```

## Main hand-off and startup

Runtime `$1050` contains an explicit jump:

```asm
JMP $00006230
```

A cold-start emulator capture at the first execution of `$6230` proves that this is genuine startup code. The beginning is:

```asm
$6230  LEA     $0000E590,A6
$6236  LEA     $4AD6(A6),A7    ; A7 -> $13066
```

The startup block then performs a series of initialisation calls. The early sequence includes:

```text
$627A -> $6E5A
$627E -> $4AEC
$6282 -> $9C6A
$6286 -> $B9F0
$628A -> $CD66
$628E -> $C76A
$6292 -> $9DF6
$6296 -> $B642
$629A -> $8DF4
$629E -> $716C
$62A2 -> $D14A
```

The first routine at `$6E5A` has been decoded sufficiently to identify it as main-image allocator/relocation setup rather than waypoint processing. It walks eight 10-byte structures around runtime `$1000` using `$1306A`, the end of the loaded main image, and initialises memory-management state.

Later memory-management code deliberately reuses and overwrites the former startup area around `$6230`. This explains why inspecting `$6230` during an active race can show data or allocator structures rather than its original startup instructions.

## Waypoint decode timing

Controlled emulator captures now bracket the in-place waypoint conversion.

At the **first execution of `$6230`**, the Illinois waypoint block at `$1F96` is still in its stored representation:

```text
00 3E FF 1C FF F9 ...
```

The same stored bytes are still present at the following early-startup boundaries:

```text
PC=$6292   before $9DF6
PC=$6296   after $9DF6
PC=$62A2   after $B642 / $8DF4 / $716C, before $D14A
PC=$62A8   after $D14A
```

By the **first execution of track setup at `$58A6`**, after the menu and before the circuit appears, the same data is already decoded:

```text
FF C1 00 E3 00 06 ...
```

Therefore the waypoint conversion occurs during ordinary game-side pre-race preparation after the initial startup sequence and before track setup. It is not part of `$58A6` itself.

The conversion is an exact bytewise complement for ordinary waypoint records:

```text
runtime_byte = stored_byte XOR $FF
```

## Copylock separation

Copylock should not be treated as a circuit-format mechanism.

The WHDLoad slave patches the game's Copylock path separately (`patch_main` at the game address corresponding to `$9918`) and emulates the expected result/register behaviour. The live waypoint timing above places the route conversion in ordinary pre-race processing rather than in the WHDLoad hand-off or the early startup routines tested so far.

No circuit editor logic should depend on Copylock behaviour.

## Resource directory

The decompressed main image contains a sequential resource directory at approximately main-file offset:

```text
$3C6A
```

The current retail-build entry size is 22 bytes:

```text
+00.w  resource ID
+02.w  first disk sector
+04.w  sector count
+06.l  decompressed size
+0A.l  read / packed-allocation field
+0E.l  runtime pointer / state field
+12.l  allocation-size field
```

The table begins at resource ID 0 and proceeds sequentially. The HTML5 tool uses the known location for the retail build but also validates/searches for a sane sequential table.

## Circuit resource groups

Each circuit uses four principal resources.

### Background — group +0

```text
size: $C800
format: 320 × 256 × 5 bitplanes
```

This is the main circuit artwork. The existing viewer currently uses a diagnostic index/greyscale presentation because the original 32-colour palette source has not yet been integrated.

### Foreground / occlusion — group +1

```text
size: $2800 or $2804
format: 320 × 256 × 1bpp
```

This is the full-resolution foreground/behind-scenery mask used by the BOB/blitter drawing path. It allows cars to pass visually behind bridges, gantries, walls and other foreground scenery.

For `$2804` resources the bitmap begins at **byte 0** and occupies the first `$2800` bytes. The additional four bytes are trailing data. Do not skip four bytes at the front.

### Surface map — group +2

```text
size: $1180
format: 160 × 112 × 2bpp
coverage: 320 × 224 gameplay space at 2 × 2 screen pixels per cell
```

The code distinguishes four classes:

```text
0 = ordinary / no special response
1 = collision / edge correction; invokes the recovery field
2 = stronger slowdown; approximately speed -= speed >> 5, response 36
3 = weaker slowdown; approximately speed -= speed >> 6, response 20
```

### Recovery / heading field — group +3

```text
size: $0460
format: 40 × 28 bytes
coverage: one byte per 8 × 8 gameplay block
```

The game indexes it approximately as:

```text
index = (x >> 3) + (y >> 3) * 40
```

It supplies the corrective heading/direction used by the class-1 surface response.

## Circuit resource-base mapping

Race descriptors provide the authoritative relationship between a race and its resource group. The ten principal circuits map as follows:

| Circuit | Base resource ID |
|---|---:|
| Illinois | `$39` |
| Indianapolis | `$4D` |
| New Jersey | `$3D` |
| West Canada | `$41` |
| South California | `$45` |
| East Canada | `$49` |
| Michigan | `$5A` |
| Colorado | `$5E` |
| North California | `$62` |
| Kentucky | `$66` |

Do not pair race records to circuit artwork by ordinal list position.

## Race descriptor table

The race/event descriptor table begins at approximately:

```text
main file  $4902
runtime    $5902
```

There are 11 `$82`-byte records:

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

The first `$24` bytes contain three 12-byte waypoint descriptors:

```c
struct WaypointDescriptor {
    uint32_t start;      // +00 runtime pointer
    uint32_t end;        // +04 runtime boundary pointer
    uint16_t count;      // +08 stored span/count field
    uint16_t meta;       // +0A, including runtime-updated max progress byte
};

struct CircuitRoutes {
    WaypointDescriptor A; // +00
    WaypointDescriptor B; // +0C
    WaypointDescriptor C; // +18
};
```

For the principal descriptor ranges:

```text
end - start == count * 6
```

The race record also contains authoritative resource-directory pointers around `+$36`, `+$3A`, `+$3E` and `+$42`, together with circuit-local origin/orientation data around `+$62`, `+$66` and `+$6A`.

## Track setup

The proven track-setup routine is:

```text
main file  $48A6
runtime    $58A6
```

It receives the current race descriptor, loads the three track-support resources from descriptor offsets `+$3A`, `+$3E` and `+$42`, then calls runtime `$1080` with the race descriptor.

The known caller is:

```text
main file  $55AC
runtime    $65AC
```

Immediately before the call, the current race pointer is loaded from `A6+$3DD6`.

The surrounding pre-race sequence includes calls corresponding to runtime addresses approximately:

```text
$BA4E
$B5B8
$7202
$B6D8
$BB1A
$B744
$58A6   ; track setup
$66B2
```

The waypoint block is already decoded when `$58A6` begins.

## Route setup at `$1080`

Runtime `$1080` processes the three route descriptors in turn. Its helper:

- reads descriptor `+8.w`;
- reads the route start pointer from `+0.l`;
- advances in six-byte records;
- reads `point[2] & $7F`;
- records the maximum low-seven-bit progress value into descriptor byte `+10`.

This is direct evidence that waypoint byte `+2` carries route/race-progress metadata.

## World/local to screen/surface projection

Runtime `$B082` (main-file offset approximately `$A082`) is a code-proven projection routine used before the 2bpp surface-map lookup.

Its arithmetic is perspective-like rather than affine. In outline it:

```asm
ASR.L   #10,D0
ASR.L   #10,D1
ASR.L   #10,D2
...
MULS.W  #$31,D2
ASR.L   #6,D2
ADDI.W  #$3200,D2
...
DIVS.W  D2,D0
ADDI.W  #$168,D0
...
DIVS.W  D2,D1
NEG.W   D1
ADDI.W  #$80,D1
```

This is why the old fixed-scale waypoint overlays could never be made fully correct by tweaking scale, origin or mirror controls.

Using the code-derived interpretation, projected route positions were previously shown to land on class-0 drivable surface for roughly 94–100% of points depending on circuit, which is strong objective validation of the coordinate model.

## Car/race-local coordinate preparation

Before nearest-waypoint processing, car coordinates are converted into the same circuit-local coordinate system used by route searching. The established logic includes:

```asm
MOVE.L  $68(car),D0
TST.W   $6A(race)
BPL.S   .x_ok
NEG.L   D0
.x_ok:
ADD.L   $62(race),D0
...
MOVE.L  $6C(car),D0
ADD.L   $66(race),D0
```

Therefore race `+$62` and `+$66` participate in circuit-local origin handling and `+$6A` participates in X/orientation treatment. It must not be reduced to a simple bitmap screen-flip flag.

## Implications for tools

The next viewer/editor implementation should keep three distinct representations:

```text
1. Stored main-image bytes        — exact source provenance
2. Decoded logical/runtime fields — what normal race/AI code consumes
3. Screen/surface projection      — presentation derived through game-equivalent projection
```

Do not merge these layers. In particular, editing should be performed against decoded logical values and encoded back to stored bytes only at the export boundary.
