# WHDLoad Runtime Overrides and Custom Track Loading

## 1.3 development architecture

The next/final WHDLoad release remains **1.3**. Development builds are numbered sequentially as `1.3 test N`.

The last checked-in runtime-proven structural baseline in this work is **1.3 test 3**:

```text
CUSTOM2 <> 1 -> pl_boot
CUSTOM2 = 1  -> PL_CUSTOMTRACKS -> PL_NEXT pl_boot
```

Custom-only direct game-code hooks belong in `PL_CUSTOMTRACKS`. The existing `$BDE4 -> Load` patch remains in `pl_boot` because it is the common WHDLoad disk/save replacement in both retail and custom modes; custom background/map behaviour reached through it is explicitly gated inside `Load` by exact `CUSTOM2=1`.

Two later branches are now runtime-proven and need consolidation onto one next source:

- **1.3 test 5** — Gasoline Alley regional-map replacement;
- **1.3 test 14** — arbitrary 0–99 on-track lap-total presentation and playlist lap clamp.

Do not treat the test numbers as release versions. Do not push without explicit user instruction.

## Playlist v1 — current proven contract

Playlist v1 remains exactly `$34` bytes, big endian:

```text
+00.l  "IHPL" file signature
+04.w  version = 1
+06.w  event count = 11
+08    eleven entries:
         +00.w physical Track ID 1..10
         +02.w lap override; $FFFF = inherit destination-event laps
```

The runtime flow remains native:

- `A6+$3DD6` active race pointer;
- `$5902` first record;
- `$82` record size;
- `$5E98` sentinel.

Missing/malformed playlists fail closed before race-record writes. Existing reverse/repeat playlists are runtime-proven.

### 99-lap bound

The working test-14 branch clamps an explicit playlist lap override above 99 to 99 before writing `race+$28`. `$FFFF` remains the inherit sentinel. The custom lap renderer also clamps its display input to 99 defensively.

The editor should author lap totals in the range **1–99**.

## Runtime-proven arbitrary on-track total laps

Retail code only safely supports 8–12 because `$66C6` indexes a five-frame lookup region. The custom branch replaces `$66C2-$66C9` under `PL_CUSTOMTRACKS`, reads `race+$28`, rewrites the existing retail frame-0 live payload, forces frame index 0, and returns at the untouched `$66CA`.

Proven retail path:

```asm
$66C2  MOVE.W  $28(A0),D2
$66C6  MOVE.B  $0A(PC,D2.W),D2
$66CA  LEA     $4270,A0
$66CE  BRA.W   $48E4
```

`$4270` points to the runtime descriptor array. Descriptor 0 is the retail `8` object; descriptor `+$0E.l` is the live 50-byte drawable payload. Test 13 proved the payload can be rewritten; test 14 proved the 0–99 digit compositor works through the original renderer.

Gasoline Alley is deliberately unpatched: it already reads `race+$28` directly and routes it through the normal numeric formatter at `$6F24`.

## Runtime-proven regional-map override

Test 5 uses the common CUSTOM2-gated `Load` access point to recognise resource `$16`, preserve the normal load/decrunch, then replace only its second/final frame at `+$177C` with an external `$093A`-byte BOB.

Test harness selector:

`indyheat_region_select.bin`

- 11 bytes, one map ID per championship event;
- IDs 0–7;
- missing/wrong-sized file -> all USA;
- invalid individual ID -> USA.

The user manually selected Europe/ID 4 and confirmed the Europe map appears in game. Therefore the resource recognition, pending replacement and normal-draw-path integration are runtime-proven.

Current test-5 map filenames are root-level data filenames. The requested final layout is `data/maps/...`; the next consolidated source must update its strings when that layout is adopted.

## Future circuit library versus playlist v1

The desired authoring/runtime model is a per-circuit library:

```text
data/circuit_00/ ... data/circuit_09/   stock/direct-substitution slots
data/circuit_10/ ...                    additional custom circuits
```

Using a zero-based filesystem/library convention, `circuit_00..09` correspond to current runtime Track IDs 1..10.

No-playlist mode can continue to use the original ten positions as direct substitutions. Playlist mode should eventually be able to select extra `circuit_10+` entries as well as the stock ten.

**Playlist v1 does not support that.** It validates Track IDs 1..10 and copies from ten captured retail templates. A deliberate extended playlist/package runtime contract is required for circuit IDs above the stock ten; do not silently change the proven v1 format.

## Consolidation requirement

The next sequential build should merge the proven test-5 and test-14 changes onto one clean source, expected to be `1.3 test 15` if the repository has not advanced. Remove obsolete experimental lap-renderer code rather than carrying it forward.
