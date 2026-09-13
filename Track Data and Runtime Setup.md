# Track Data and Runtime Setup

This page records the stable disk, executable, circuit-resource and race-setup model for the Amiga version of **Indy Heat**.

## Disk and compression

The retail source is a standard 901,120-byte Amiga DD `Disk.1` image.

The game primarily uses raw sectors as a compressed resource store.

Approximately 96 File Imploder-compatible blocks have been identified, including `EDAM` / `IMP!` family formats.

The main packed executable begins at:

```text
disk offset $002C00
```

and expands to:

```text
$1206A bytes
```

The boot process copies this image to runtime address `$1000`.

Therefore:

```text
runtime address = main-file offset + $1000
main-file offset = runtime address - $1000
```

## Main startup

Runtime `$1050` contains:

```asm
JMP $00006230
```

Cold-start debugging confirms `$6230` is real initial game startup code.

It begins approximately:

```asm
$6230  LEA $0000E590,A6
$6236  LEA $4AD6(A6),A7
```

The early initialisation sequence includes calls to:

```text
$6E5A
$4AEC
$9C6A
$B9F0
$CD66
$C76A
$9DF6
$B642
$8DF4
$716C
$D14A
```

The first routine, `$6E5A`, is allocator/relocation setup rather than waypoint processing.

The startup area around `$6230` is later deliberately reused by the game's memory manager, so race-time contents at that address do not represent the original startup instructions.

## Waypoint decode timing

Live debugging brackets the waypoint conversion.

At first execution of `$6230`, Illinois `$1F96` remains stored:

```text
00 3E FF 1C FF F9
```

It is still stored after the early startup calls through `$D14A`.

By first execution of track setup at runtime `$58A6`, after the menu but before the circuit appears, the same record is:

```text
FF C1 00 E3 00 06
```

Thus ordinary waypoint records are converted during normal game-side pre-race preparation:

```text
startup/menu        stored representation
        ↓
pre-race preparation
        ↓
track setup $58A6   decoded representation
```

The conversion is:

```text
decoded_byte = stored_byte XOR $FF
```

The exact routine performing the complement has not yet been located.

## Copylock separation

Copylock handling is separate from circuit interpretation.

The WHDLoad slave patches/emulates the protection path independently.

Current circuit/editor logic must not depend on Copylock.

## Resource directory

The decompressed main image contains a sequential resource directory around:

```text
main offset $3C6A
```

Entry size is 22 bytes:

```text
+00.w  resource ID
+02.w  first disk sector
+04.w  sector count
+06.l  decompressed size
+0A.l  read / packed allocation
+0E.l  runtime pointer/state
+12.l  allocation size
```

The retail table begins at ID 0 and proceeds sequentially.

## Circuit resources

Each normal circuit uses four principal resources.

### +0 — Background artwork

```text
size    $C800
format  320 × 256 × 5 bitplanes
```

The original Illinois ILBM confirms all five bitplanes can be active and the image is genuinely 32-index.

### +1 — Foreground / occlusion

```text
size    $2800 or $2804
format  320 × 256 × 1bpp
```

This is sampled by the BOB/blitter rendering path so cars can appear behind bridges, gantries, walls and other scenery.

For `$2804` versions:

```text
bitmap = bytes 0 .. $27FF
extra four bytes = trailing data
```

### +2 — Surface map

```text
size      $1180
format    160 × 112 × 2bpp
coverage  320 × 224 at 2 × 2 pixels/cell
```

Current classes:

```text
0 = ordinary / no special response
1 = collision / edge correction; uses recovery field
2 = stronger slowdown, approximately speed -= speed >> 5
3 = weaker slowdown, approximately speed -= speed >> 6
```

### +3 — Recovery / heading field

```text
size      $0460
format    40 × 28 bytes
coverage  one byte per 8 × 8 gameplay block
```

Lookup is approximately:

```text
index = (x >> 3) + (y >> 3) * 40
```

It supplies the corrective direction used by surface class 1.

## Circuit resource mapping

| Circuit | Base |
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

The final Indianapolis event reuses `$4D–$50`.

Race descriptors provide the authoritative relationship. Never pair artwork and race records merely by array order.

## Original track palette

The verified Illinois `r1.iff` supplies this exact Amiga 12-bit palette:

```text
00 $888   01 $000   02 $FDC   03 $FFF
04 $333   05 $666   06 $999   07 $CCC
08 $954   09 $F81   10 $FA6   11 $FFA
12 $449   13 $77B   14 $66C   15 $88F
16 $AAF   17 $CCF   18 $F99   19 $FCA
20 $C74   21 $CB2   22 $C90   23 $DD0
24 $080   25 $1B0   26 $6D0   27 $9F0
28 $900   29 $C00   30 $B33   31 $F00
```

The editor uses this palette as the verified original-colour rendering reference.

It also scans the decrunched main image and decompressed resources for the exact 64-byte `$0RGB` signature.

What remains unresolved is the original program-side palette source/load mechanism and whether any circuits alter this common palette.

## Race descriptor table

Race descriptors begin around:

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

The first `$24` bytes contain three twelve-byte route descriptors:

```c
struct WaypointDescriptor {
    uint32_t start;      // +00
    uint32_t end;        // +04
    uint16_t count;      // +08
    uint16_t meta;       // +0A
};
```

Routes begin at:

```text
A = race +$00
B = race +$0C
C = race +$18
```

For the normal descriptor spans:

```text
end - start == count * 6
```

The exact inclusive/exclusive meaning of count/end remains under investigation because consumers use `DBF`.

## Track setup

Track setup is:

```text
main file  $48A6
runtime    $58A6
```

Its known caller is:

```text
main file  $55AC
runtime    $65AC
```

By the time `$58A6` begins, waypoint data is already decoded.

The setup loads track-support resources and calls runtime `$1080` with the race descriptor.

## Route setup at `$1080`

`$1080` visits the three route descriptors.

For each it:

- reads descriptor `+8.w`;
- reads the route start pointer;
- scans six-byte records;
- reads `point[2] & $7F`;
- determines the route's maximum logical sequence/progress;
- stores that maximum into descriptor metadata around byte `+10`.

This is direct evidence that byte `+2` is logical race-progress data rather than waypoint identity or heading.

## World/local projection

Runtime `$B082`, approximately main offset `$A082`, is a code-proven world/local-to-surface projection routine.

Its core arithmetic is perspective-like rather than a simple scale:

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

This invalidates the old `X×2 / Y+128` overlay.

The code-derived projection has previously placed approximately 94–100% of route points on ordinary/drivable surface depending on circuit.

The current editor uses the code-derived mapping as its normal presentation and hides manual comparison controls under research diagnostics.

The exact caller-side wrapper/input preparation for rendering authored waypoint coordinates remains worth completing.

## Circuit-local car coordinates

Before nearest-waypoint searching, car coordinates are adjusted by race data:

```asm
MOVE.L  $68(car),D0
TST.W   $6A(race)
BPL.S   .normal_x
NEG.L   D0
.normal_x:
ADD.L   $62(race),D0

MOVE.L  $6C(car),D0
ADD.L   $66(race),D0
```

Therefore:

```text
race +$62 = X/local origin component
race +$66 = Y/local origin component
race +$6A = orientation-related X treatment
```

`+$6A` must not be reduced to a direct bitmap flip.

## Tool representation

The editor should continue to preserve three distinct layers:

```text
1. Stored source bytes
2. Decoded logical/runtime values
3. Screen/editor projection
```

Editing occurs in decoded logical space.

Re-encoding to complemented storage bytes happens at the write/export boundary.
