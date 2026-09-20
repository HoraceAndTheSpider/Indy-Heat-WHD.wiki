# WHDLoad Runtime Overrides and Custom Track Loading

This page records the current custom-circuit runtime architecture for Indy Heat 1.3.

See also:

- [[Race, Car and Pit Runtime Structures]]
- [[Race Presentation and Graphics Resources]]
- [[Editor and Track Package Workflow]]
- [[Further Investigation]]

## Runtime gate and release line

Custom-track mode remains gated by:

```text
CUSTOM2=1
```

The final release remains **1.3**. Development builds are sequential `1.3 test N`.

The current tested candidate is **1.3 test 33**.

## Championship progression

The established native championship structure remains:

| Item | Value |
|---|---:|
| first race record | `$5902` |
| race-record size | `$82` |
| event progression | `+$82` |
| end sentinel | `$5E98` |
| current event count | 11 |

The slave tracks the game's native progression rather than maintaining an unrelated event sequence.

## Playlist formats

Both current playlist versions are `$34` bytes, big-endian.

### IHPL v1

```text
+00.l "IHPL"
+04.w version = 1
+06.w count   = 11
+08    11 × {
          physical Track ID.w 1..10
          laps.w $FFFF = inherit
       }
```

The retail physical order is:

```text
1,6,2,3,4,5,7,8,9,10,6
```

### IHPL v2

```text
+00.l "IHPL"
+04.w version = 2
+06.w count   = 11
+08    11 × {
          circuit ID.w 0..99
          laps.w $FFFF = inherit, otherwise 1..20
       }
```

The equivalent retail v2 order is:

```text
0,5,1,2,3,4,6,7,8,9,5
```

`0..9` select the ten retail structural templates. `10..99` select custom-library circuits.

## Test 30–32 failure diagnosis

The earlier implementation still wrote custom graphical payloads into destinations obtained from the retail loader/decompressor.

Circuit 15 exposed a repeatable access fault at:

```text
PC = $B8D4
```

during the game's allocator/free-list walk.

The corrupt pointer value:

```text
$FC1C603F
```

was found literally in `circuit_15/background.bin` at offset `$2A08`.

That made the custom background path the prime overwrite source rather than the waypoint arena.

**Test 32** disabled custom background replacement. The game then loaded using the Illinois/template background. This isolated the fault to the background replacement mechanism and justified replacing the architecture rather than moving another scratch buffer.

## Test 33 memory configuration

Test 33 requires WHDLoad v20 for `ws_MemConfig`.

Default configuration:

```text
BaseMem = $C0000
```

This gives 768 KiB Chip RAM and is the custom-capable default.

Low-memory configuration:

```text
MemConfig=1
BaseMem = $80000
```

This preserves the original 512 KiB retail footprint.

When `CUSTOM2=1`, the slave checks the live BaseMem size. If the low-memory configuration is active it aborts with:

```text
Custom track mode needs default memory; remove MemConfig=1
```

Retail users can therefore opt into the original memory footprint without custom-track mode reserving the extra Chip RAM.

## Dedicated active custom-circuit arena

The original game owns:

```text
$00000..$7FFFF
```

Test 33 reserves one active custom-circuit arena above that range:

| Address | Purpose |
|---:|---|
| `$80000` | background |
| `$8D000` | foreground |
| `$90000` | surface |
| `$92000` | recovery |
| `$93000` | preview source |
| `$94000` | IHWP scratch / compact runtime routes |
| `$95000` | four-pit block |
| `$95100` | race setup |
| `$95200` | presentation |
| `$95300` | name |
| `$95400` | template |
| `$95500` | four private resource-directory entries |
| `$95F00` | diagnostic page |
| `$96000` | exclusive minimum custom-mode end |

Every custom event overwrites these same slots. There is no per-race accumulation.

The remaining `$96000..$BFFFF` is reserve space in the default `$C0000` allocation.

## Background, foreground, surface and recovery

For an active `circuit_10+`:

1. each mandatory payload is loaded directly into its dedicated high-memory slot;
2. four private 22-byte copies of the selected template's resource-directory entries are built at `$95500`;
3. their runtime pointers are changed to the corresponding high-memory payloads;
4. only the active race record is repointed to those private entries;
5. the global retail resource table remains untouched;
6. on event transition the previous race record's original template pointers are restored.

The game normally calls its allocator/load/free routines for these resources. Test 33 intercepts the known call sites and bypasses the retail allocator only when the private resource pointer is in the dedicated `$80000..$92FFF` range.

This supersedes the old deferred-write design.

## MiniMap

`preview.bin` is loaded into the permanent source slot at:

```text
$93000
```

The existing post-decrunch hook around `$4440` remains the correct presentation hook.

At that point the slave copies the high-memory preview into the retail temporary raw preview buffer immediately before the game converts it into the Gasoline Alley object.

The package file is not reopened at the conversion hook.

## Routes

`waypoints.bin` remains IHWP v1 with three routes.

The correct stored/runtime relationship is:

```text
runtime byte = stored byte XOR $FF
```

Equivalent field conversion:

```text
+0.w X        -> NOT.W
+2.b progress -> NOT.B
+3.b Y        -> NOT.B
+4.w link     -> NOT.W
```

This matters for authored backward links. The former `NEG/ADD #13` test hypothesis could accidentally produce the expected `+6` for common retail-style links while corrupting other valid topology.

The file is loaded at `$94000`, compacted in place, and every decoded relative link is validated before route descriptors are committed.

## Pits and mandatory loading

The four `$16`-byte pit records occupy `$58` bytes and are copied to:

```text
$95000
```

The active race's pit pointer is repointed there.

A custom circuit is **all-or-nothing**. Mandatory graphical assets, route relocation and pit installation must succeed. Failure aborts visibly; it must not silently continue using copied retail/template data.

## Current runtime status

The user reported that **1.3 test 33 appears to be working** in the scenario that previously failed on race 2.

Treat that as the current acceptance result, while keeping broader multi-template/multi-event release testing on [[Further Investigation]].
