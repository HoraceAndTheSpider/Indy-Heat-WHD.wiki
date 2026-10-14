# Stage 3B Pass 24 — Original retail car render pre-service staging

**11 October 2026.** Owner-confirmed P23 accepted (`PASS`, `$RC=0`). P24
extends rather than replaces the original raster-calculation slice.
The temporary Illinois GUI, original $38 cars, original $3A foreground,
click-to-place and previously accepted race/AI/scheduler tests remain.

## Exact original-code range

From retail `$4814`, original `$481C..$4861` computes the raster 16-row
word/mask preparation (70 bytes, accepted P23). P24 appends **60 original
bytes `$4862..$489D`**, for 130 consecutive byte-exact instructions,
verified against source fixtures. It stops just before **retail `$489E`**,
where the original game invokes its lower-level display service (`BSR.W`).
Only a *host-added RTS at the boundary* replaces that unlinked call.
No emulated CPU or JavaScript is substituted for Amiga runtime tests.

The continuation operates on D1 and object `+$0C` for a signed branch;
sets row count/offset staging registers D2-D7, tests bit alignment and
uses the original 68k rotate, ORI/SWAP and bitwise OR operations, then loads
`A6+$18A6` into A0. It does not access chipset registers before the
new host return boundary.

## Native smoke vectors

Host-owned `retailProbeObject` has width word `+$00=$0002`, positional
`+$06/+08=0`, threshold `+$0C=0`, `+$0A=$005A`, and +$12 pointer to the
same original-format two-row word masks as P23. A6+$4292 points at a
controlled 40-byte stride raster. A6+$18A6 is *saved* across this test,
temporarily points at the host-owned raster, then restored.

| Probe X,Y | `$486E` branch | D3 | D4 | D6 | D7.l | D1.l | D0.w | A0 |
|---|---|---:|---:|---:|---|---|---|---|
| `0,0` | no greater-than | 40 | 0 | 40 | `$00000081` | `$0BFA0000` | `$005A` | Raster |
| `19,1` | greater-than | 38 | -2 | 38 | `$00000082` | `$1BFA1000` | `$005A` | Raster |

Second probe also demands `D2.w=0`. Any mismatch stops the native smoke
before opening the Illinois screen. This deliberately proves the two
branch outcomes and original screen-pointer staging, without executing
untested hardware service routines or altering the accepted renderer.

## Amiga test

Use the same `resource_39.bin` installed for P19. Run:

```
Stage_3b_Pass24
[Illinois visual screen; LMB places red car; RMB closes]
echo $RC
```

Expected:

```
Stage 3B P24 PASS: original retail car pre-service staging.
0
```

**Limits:** This is still NOT the whole retail Blitter compositor; original
`$489E` external call and later colour/plane write service closure need
individual dependency analysis before invoking original DMA writes. The
route overlay remains diagnostic; fixing its flicker is intentionally not
in scope. This pass also does not advance full autonomous four-car racing.

**Acceptance:** owner Amiga test required; local mechanical checks only.
Dropbox and GitHub remain read-only and unchanged.
