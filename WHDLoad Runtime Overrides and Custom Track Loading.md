# WHDLoad Runtime Overrides and Custom Track Loading

Updated: 23 September 2026

This page records the current custom-circuit runtime architecture. Historical experiments belong here only where they explain the current design; unresolved work is kept only on [[Further Investigation]].

## Runtime gate and release line

Custom-track mode is gated by:

```text
CUSTOM2=1
```

Final release line: **1.3**. Development builds use sequential `1.3 test N` identifiers.

Current checked-in source declares:

```text
1.3 test 34
```

The slave requires WHDLoad v20 for `ws_MemConfig` support.

## Memory configurations

Default custom-capable configuration:

```text
BaseMem = $C0000    ; 768 KiB Chip RAM
```

Retail-only low-memory configuration:

```text
MemConfig=1
BaseMem = $80000    ; original 512 KiB footprint
```

If `CUSTOM2=1` is requested without memory extending through the complete custom arena, the slave aborts visibly rather than attempting a partial load.

## Championship progression

Native event progression remains:

```text
first race record  $5902
race-record size   $82
active pointer     A6+$3DD6
advance            +$82
end sentinel       $5E98
current count      11 events
```

The custom loader follows this native event progression rather than maintaining an unrelated race pointer.

## Playlist formats

Both current playlist versions are `$34` bytes, big-endian.

### IHPL v1

```text
+00.l "IHPL"
+04.w version = 1
+06.w count   = 11
+08    11 × {
          physical Track ID.w 1..10
          laps.w $FFFF = inherit destination event
       }
```

Retail physical order:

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
          laps.w $FFFF = inherit
       }
```

Equivalent retail v2 order:

```text
0,5,1,2,3,4,6,7,8,9,5
```

`0..9` select the ten retail structural templates. `10..99` select custom-library circuits.

For `circuit_10+`, `template.bin` (big-endian word `0..9`) explicitly selects the retail structural template when present. Older packages without it retain the test-17 unique route-count inference for compatibility.

## Reusable active custom arena

The original game owns:

```text
$00000..$7FFFF
```

The custom-capable default reserves one reusable active-circuit arena above that range:

| Address | Purpose |
|---:|---|
| `$80000` | background |
| `$8D000` | foreground |
| `$90000` | surface |
| `$92000` | recovery |
| `$93000` | preview source |
| `$94000` | IHWP / compact runtime routes |
| `$95000` | four-pit block |
| `$95100` | race setup |
| `$95200` | presentation |
| `$95300` | name |
| `$95400` | template |
| `$95500` | four private resource-directory entries |
| `$95F00` | diagnostics |
| `$96000` | exclusive minimum custom-mode end |

Every custom event overwrites these same slots. There is no permanent custom arena per championship event.

The remaining `$96000..$BFFFF` is reserve space within the default `$C0000` allocation.

## Background, foreground, surface and recovery

For active `circuit_10+`:

1. all four mandatory graphical payloads load directly into their dedicated high-memory slots;
2. four private 22-byte copies of the selected template's resource-directory entries are created at `$95500`;
3. their runtime pointers are changed to the corresponding high-memory payloads;
4. only the active race record is repointed to those private entries;
5. the global retail resource table is never modified;
6. on event transition the previous race record's original template pointers are restored.

Known retail allocator/load/free call sites are bypassed only when those private entries address the dedicated `$80000..$92FFF` custom range.

No `circuit_10+` background/foreground/surface/recovery payload is written into a transient retail allocator/decompression destination.

## Historical allocator fault and why this architecture exists

Earlier deferred-replacement work produced a repeatable allocator/free-list fault at:

```text
PC = $B8D4
```

The corrupt pointer value:

```text
$FC1C603F
```

was found literally in a custom `background.bin`, proving that the replacement path could overwrite allocator-owned state.

A diagnostic build that suppressed custom background replacement then loaded using the template background. That isolated the unsafe background destination and led to the fixed high-memory architecture above.

Do not return to the old deferred `$75A90/$75AE8` or `$7E000` schemes unless new runtime evidence directly contradicts test 34.

## MiniMap

`preview.bin` loads permanently for the active event at:

```text
$93000
```

The established post-decrunch hook around `$4440` remains the presentation conversion point. Immediately before the game converts the retail raw preview into its object, the slave copies the high-memory custom preview into the temporary raw preview buffer.

The package file is not reopened at the conversion hook.


## Custom circuit identity and presentation

A custom circuit remains distinct from the retail template used to host its structure. `preview.bin`, `name.bin`, presentation data and the four track resources should therefore describe the actual selected custom circuit rather than silently presenting the host retail circuit.

This was particularly important during earlier MiniMap/name debugging: a successful structural fallback to a template is not permission to substitute template presentation data for a selected custom package.

## Routes

`waypoints.bin` is IHWP v1 with three routes.

Stored/runtime relationship:

```text
runtime byte = stored byte XOR $FF
```

Field conversion:

```text
+0.w X        NOT.W
+2.b progress NOT.B
+3.b Y        NOT.B
+4.w link     NOT.W
```

The file is loaded at `$94000`, decoded/compacted and every relative link is validated before the active route descriptors are committed.

Current custom routes retain each route's independent point 0 and explicit boundary. No retail shared-boundary byte alias is required between A/B or B/C.

The selected retail template's descriptor `+$0A` words remain inherited.

## Pits, race setup, presentation and name

The four `$16`-byte pit records occupy `$58` bytes at:

```text
$95000
```

The active race pit pointer is repointed there. For `circuit_10+`, `load_active_custom_pits` loads the current `$68` `race_setup.bin`, copies only bytes `+$10..+$67` into the `$95000` pit arena, then writes `$95000` to `race+$32`.

Additional active package data is staged at:

```text
$95100  race_setup
$95200  presentation
$95300  name
$95400  template
```

### Important limitation of the current `$68` race setup

The current slave source explicitly describes `race_setup.bin` as the legacy `$68` compact layout. `apply_circuit_setup` copies only:

```text
race+$28          laps
race+$5C/+5E      flag X/Y
race+$62/+66       start/grid origin
race+$6A          Grid X direction (+X/-X)
```

and the separate custom-pit path copies the four pit records beginning at file `+$10`.

New disassembly work proves additional race-level pit-control fields:

```text
race+$2C.w  pit-pickup screen-X centre
race+$2E.w  pit-pickup screen-Y top
race+$30.w  pit-pickup horizontal half-width
race+$60.w  pit approach/guide Y
```

None of these four words is currently overwritten by the package loader. A `circuit_10+` event therefore retains them from its selected structural retail template. This is now a known custom-track runtime limitation and explains how a moved custom main road can trigger the template circuit's invisible pit region.

Do not treat successful custom pit-record relocation to `$95000` as proof that all pit-entry logic has been relocated; the race-level pickup/approach fields remain in the active `$82` race record. Exact game consumers and retail values are documented on [[Race, Car and Pit Runtime Structures]].

The established package members remain:

```text
background.bin
foreground.bin
surface.bin
recovery.bin
preview.bin
waypoints.bin
race_setup.bin
presentation.bin
name.bin       optional
template.bin   optional for legacy compatibility, emitted by current editor
```

## Mandatory custom loading

A selected custom circuit is **all-or-nothing**.

Resource/template/route/pit installation failures use an explicit WHDLoad error path rather than continuing with copied retail/template data.

Current diagnostic failure classes include:

```text
1  template
2  routes
3  pits
4  assets
```

Retail/template data may be an explicit structural host, but a runtime-selected custom circuit must materialise its own mandatory custom assets.

## Lap override and extended lap states

Explicit playlist lap override is applied last. For a custom event:

```text
$FFFF  retain package-authored race_setup lap total
1..20  explicit playlist override
```

Custom mode retains the runtime-proven current-lap presentation through 20 laps. To avoid collision with retail special live-lap values 13/14, exact `CUSTOM2=1` mode relocates those reserved states to:

```text
100  custom finish state
101  secondary relocated sentinel/state
```

The shared timer/current-lap renderer at `$6B02` remains untouched.

## Current runtime contract

```text
CUSTOM2=1 custom mode
circuit IDs 0..99
11 championship events
1..20 laps per custom race
one reusable active custom arena
mandatory custom assets: no silent fallback
```


## Boundary between editor and slave

The HTML5 editor may infer, validate or simplify authoring data, but the package must contain explicit runtime assets/structures. The WHDLoad patch should not reproduce editor-only heuristics such as Auto Foreground generation, Brush Manager metadata interpretation or recolouring rules.

IHBR/Brush Manager metadata is editor-only authoring information. The Amiga runtime consumes the resulting circuit assets, not the brush catalogue.
