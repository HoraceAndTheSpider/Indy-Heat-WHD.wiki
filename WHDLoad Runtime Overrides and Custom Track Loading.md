# WHDLoad Runtime Overrides and Custom Track Loading

Updated: 24 September 2026

This page records the current custom-circuit runtime architecture. Historical experiments are retained only where they explain the present design; unresolved work belongs on [[Further Investigation]].

## Runtime gate and release line

Custom-track mode is gated by:

```text
CUSTOM2=1
```

Final release line: `1.3`. Development builds use sequential `1.3 test N` identifiers.

Latest runtime-accepted development baseline:

```text
1.3 test 43
```

Test 43 was runtime-tested with:

- retail circuits selected in custom playlists;
- `circuit_10+` custom circuits;
- mixed retail/custom championships;
- explicit changed lap totals;
- short championships;
- long championships.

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

## Native race table versus custom championship events

The retail executable contains eleven `$82` race records:

```text
retail race table base  $5902
race-record size        $82
retail record count     11
native end/sentinel     $5E98
active pointer          A6+$3DD6
```

Those eleven records remain important source/template data, but CUSTOM2 no longer requires the custom championship to contain exactly eleven events.

Test 43 keeps a slave-owned event index and event count. Each playlist event selects either:

- the selected retail circuit's own native race-record slot for circuit IDs `0..9`; or
- the reusable `$5902` staging record for `circuit_10..99`.

The selected live race address is held in `active_race_ptr`.

A native race-start helper at `$6364` originally returned hard-coded `$5902`; `$6350` subsequently wrote that back to `A6+$3DD6`. This caused a playlist-selected retail circuit to display correctly on Gasoline Alley but start the race as Illinois. Test 43 patches that helper so it returns `active_race_ptr` instead.

This was the final major race-selection fault in the test-35..43 variable-playlist work.

## Playlist formats

IHPL remains big-endian and count-driven:

```text
file size = 8 + count * 4
count     = 1..99
```

### IHPL v1

```text
+00.l "IHPL"
+04.w version = 1
+06.w count   = 1..99
+08    count × {
          physical Track ID.w 1..10
          laps.w $FFFF = inherit
       }
```

The established retail eleven-event order is:

```text
1,6,2,3,4,5,7,8,9,10,6
```

### IHPL v2

```text
+00.l "IHPL"
+04.w version = 2
+06.w count   = 1..99
+08    count × {
          circuit ID.w 0..99
          laps.w $FFFF = inherit
       }
```

Equivalent retail eleven-event v2 order:

```text
0,5,1,2,3,4,6,7,8,9,5
```

Circuit IDs:

```text
0..9    retail physical circuits
10..99  custom circuit packages
```

For `circuit_10+`, `template.bin` is a big-endian word `0..9` selecting the structural retail template when present. Older packages without it retain the established unique route-count inference for compatibility.

Malformed/missing custom playlists fail through the explicit custom error path rather than silently continuing with an unintended championship.

## Variable championship completion and statistics

CUSTOM2 event progression is count-driven.

`custom_event_advance` increments the slave-owned event index, compares it with `playlist_event_count`, activates the next event while in range, and writes the normal `$5E98` sentinel when the configured event count has completed.

The final championship MPH average is also count-driven. Test 43 replaces the retail fixed divide-by-11 calculation with:

```text
average = accumulated per-race MPH / playlist_event_count
```

The results wording used by the custom path is:

```text
over all races
```

This was runtime-tested as part of successful short and long custom championships.

## Reusable active custom arena

The original game owns:

```text
$00000..$7FFFF
```

The custom-capable default reserves one reusable active-circuit arena above that range:

| Address | Purpose |
| --- | --- |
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
| `$96000` | current exclusive minimum end of active custom arena |

Every `circuit_10+` event overwrites these same slots. There is no permanent custom arena per championship event.

The remaining `$96000..$BFFFF` is reserve space within the default `$C0000` allocation.

A later memory/file-size optimisation is deliberately deferred until the editor and remaining runtime investigations are complete. The current Slave contains sizeable `ds.*` scratch buffers which become zero-filled bytes in the compiled Slave even though large track payloads already use high Chip RAM. See the separate deferred optimisation brief before attempting that cleanup.

## Retail versus custom active race records

After the ten pristine retail templates are captured:

### Retail circuit IDs `0..9`

A retail playlist event:

1. identifies the selected physical retail circuit/template;
2. restores that circuit's own original native `$82` race-record slot from the pristine template copy;
3. applies event-local setup/presentation/lap changes to that native slot;
4. stores that native slot in `active_race_ptr`;
5. uses that same record through the race-start path.

Retail resource pointers are therefore not transplanted to a different race record.

### Custom circuit IDs `10..99`

A custom event:

1. copies its selected retail structural template to the reusable `$5902` staging record;
2. sets `active_race_ptr = $5902`;
3. applies custom setup/presentation;
4. installs high-memory graphical resources, routes and pits;
5. runs from that disposable custom staging record.

This split retained the previously proven custom-first path while avoiding the retail resource-pointer transplant that produced failures in tests 35–40.

## Protected retail load/free entries

A significant test-35..42 finding concerns the retail resource loader/free call targets.

The game branches to:

```text
$BA50  protected load entry
$BB1C  protected free entry
```

These are not normal instruction boundaries.

At `$BA4E` the executable contains:

```asm
MOVEM.L A0-A5,-(A7)
```

and `$BA50` is the instruction's mask word (`$00FC`). The following aligned body begins at `$BA52`.

Likewise `$BB1A` is the corresponding `MOVEM.L A0-A5,-(A7)` prologue and `$BB1C` is its mask word; the aligned free body begins at `$BB1E`.

The original protected path deliberately enters through those unusual addresses. In the CUSTOM2 track-resource wrappers, retail resources reproduce the skipped `MOVEM` prologue explicitly and enter the aligned bodies at `$BA52/$BB1E`. Custom high-memory resources bypass the retail allocator/decompressor entirely.

Do not globally retarget every `$BA50/$BB1C` call. Test 41 demonstrated that doing so interferes with unrelated startup/protection behaviour and faults when the Slave starts. The bypass is deliberately restricted to the track-resource wrappers owned by the custom path.

## Background, foreground, surface and recovery

For active `circuit_10+`:

1. all four mandatory graphical payloads load directly into their dedicated high-memory slots;
2. four private 22-byte copies of the selected template's resource-directory entries are created at `$95500`;
3. their runtime pointers are changed to the corresponding high-memory payloads;
4. only the active custom race record is repointed to those private entries;
5. the global retail resource table is never modified.

No `circuit_10+` background/foreground/surface/recovery payload is written into a transient retail allocator/decompression destination.

### Historical allocator fault

Earlier deferred-replacement work produced a repeatable allocator/free-list fault at:

```text
PC = $B8D4
```

The corrupt value:

```text
$FC1C603F
```

was found literally in a custom `background.bin`, proving that the replacement path could overwrite allocator-owned state.

That led to the fixed high-memory architecture. Do not return to the old deferred `$75A90/$75AE8` or `$7E000` schemes unless new runtime evidence directly contradicts the current accepted architecture.

## MiniMap

`preview.bin` loads permanently for the active custom event at:

```text
$93000
```

The established post-decrunch hook around `$4440` remains the presentation conversion point. Immediately before the game converts the retail raw preview into its object, the Slave copies the high-memory custom preview into the temporary raw preview buffer.

The package file is not reopened at the conversion hook.

## Custom circuit identity and presentation

A custom circuit remains distinct from the retail template used to host its structure.

`preview.bin`, `name.bin`, presentation data and the four track resources describe the actual selected custom circuit rather than silently substituting the host retail circuit.

## Routes

`waypoints.bin` is IHWP v1 with three routes.

Stored/runtime relationship:

```text
runtime byte = stored byte XOR $FF
```

Field conversion:

```text
+0.w  X         NOT.W
+2.b  progress  NOT.B
+3.b  Y         NOT.B
+4.w  link      NOT.W
```

The file loads at `$94000`, is decoded/compacted and relative links are validated before active route descriptors are committed.

Current custom routes retain each route's independent point 0 and explicit boundary. No retail shared-boundary byte alias is required between A/B or B/C.

The current test-43 Slave still leaves the three route-descriptor lap guards inherited from the selected retail template. Their semantic purpose is now settled and editor v0.113+ carries explicit replacements in `route_settings.bin`; applying those values is part of the next dedicated custom-runtime update.

## Pits, race setup, presentation and name

The four `$16`-byte pit records occupy `$58` bytes at:

```text
$95000
```

The active custom race pit pointer is repointed there.

Additional active package data is staged at:

```text
$95100  race_setup
$95200  presentation
$95300  name
$95400  template
```

### Editor v0.114 `$70` race setup / current Slave pending

Editor v0.114 now exports an explicit `$70` `race_setup.bin`:

```text
+00..+01  race+$28.w laps
+02..+05  race+$5C/+5E flag X/Y
+06..+0F  race+$62/+66/+6A start/grid data
+10..+67  four raw $16-byte pit records
+68..+69  race+$2C.w pit-pickup centre X
+6A..+6B  race+$2E.w pit-pickup top Y
+6C..+6D  race+$30.w pit-pickup half-width
+6E..+6F  race+$60.w Pit approach Y
```

The Pitlane field set is settled. The pickup region is 30 screen pixels high; after approach acquisition, final service commitment also uses fixed runtime state/timer logic, normally requires the live forward-speed value below `$0100`, and requires fewer than 3 integer world-X units from the selected pit service X. Those checks are engine behaviour and do not require more race setup fields.

The current test-43 Slave predates v0.114. It still consumes the old `$68` content and therefore does not yet apply the appended Pitlane words. This is a runtime implementation gap, not an open data-structure question.

The next dedicated custom-runtime task should update the Slave to the **current** editor package contract and apply both:

```text
route_settings.bin   three A/B/C minimum-previous-sequence lap guards
race_setup.bin $70   four explicit Pitlane controls
```

Do not add a `$68`-versus-`$70` compatibility branch to the Slave merely for unreleased development packages. The editor can import an old `$68` ZIP, fill the missing controls and re-export the current `$70` representation before runtime use.

The established package members are therefore:

```text
background.bin
foreground.bin
surface.bin
recovery.bin
preview.bin
waypoints.bin
route_settings.bin  current editor authoring sidecar
race_setup.bin      current editor export = $70
presentation.bin
name.bin            optional
template.bin        emitted by current editor
```

The long-term custom-track rule remains that semantically meaningful custom data should come from the package rather than be silently inherited from the retail structural host.

## Mandatory custom loading

A selected custom circuit is all-or-nothing.

Resource/template/route/pit installation failures use an explicit WHDLoad error path rather than continuing with copied retail/template data.

Current diagnostic failure classes include:

```text
1  template
2  routes
3  pits
4  assets
5  playlist
```

A retail/template record may be the explicit structural host, but a runtime-selected custom circuit must materialise its own mandatory custom assets.

## Lap override and extended lap states

Playlist lap override is applied last.

For a custom event:

```text
$FFFF  inherit package-authored race_setup lap total
```

Test 43 retains the earlier internal maximum of 20 laps. The current editor authoring policy, from v0.112, is deliberately:

```text
2..20 laps
```

One-lap races are not a project objective.

Editor v0.112 prevents authoring a one-lap race and normalises imported lap values below 2 to 2.

Important implementation detail: test 43 itself still contains legacy validation paths capable of accepting a value of 1. Do not spend time making one-lap gameplay work. If the Slave's playlist validation is next touched for another reason, it is reasonable to harden that minimum to the project policy of 2.

Custom mode retains current-lap presentation through 20 laps. To avoid collision with retail live-lap states 13/14, exact `CUSTOM2=1` mode relocates those special states to:

```text
100  custom finish state
101  secondary relocated sentinel/state
```

The shared timer/current-lap renderer at `$6B02` remains untouched.

## AI upgrade-choice weights

The six `race+$50..+$5A` words are established AI upgrade-selection weights. They are not prices. Their source-proven order is:

```text
race+$50.w  Turbos
race+$52.w  Brakes
race+$54.w  Tyres
race+$56.w  Crew
race+$58.w  MPG
race+$5A.w  Engine
```

They are currently inherited as part of the selected retail/native race template and are not carried in IHPL v1/v2. The ordering is now settled, so the planned follow-up can extend the championship playlist/editor/runtime to author these six per-event AI shop weights explicitly.

## Current runtime contract

```text
CUSTOM2=1 custom mode
circuit IDs 0..99
playlist count 1..99
retail and custom circuits may be mixed
one reusable active custom arena for circuit_10+
retail circuits use their own restored native race slots
authoring policy 2..20 laps
mandatory custom assets: no silent fallback
championship completion and average MPH use playlist count
```

## Boundary between editor and Slave

The HTML5 editor may infer, validate or simplify authoring data, but the runtime package must contain explicit assets/structures.

The WHDLoad patch should not reproduce editor-only heuristics such as Auto Foreground generation, Brush Manager metadata interpretation or palette recolouring rules.

IHBR/Brush Manager metadata is editor-only authoring information. The Amiga runtime consumes the resulting circuit assets, not the brush catalogue.

## Deferred Slave memory/file-size cleanup

The current development Slave is significantly larger than the original 1.21 Slave partly because several large `ds.b/ds.w/ds.l` work buffers are emitted as zero-filled bytes inside the Slave image.

Large actual circuit payloads already use the high-memory arena, but scratch structures such as playlist storage, event maps, waypoint scratch and captured retail templates still occupy physical Slave-file space.

A separate deferred implementation brief records the intended cleanup.

Do not perform that relocation yet. Complete the remaining editor features and race/pit investigations first, then:

1. re-audit final buffer sizes;
2. re-audit free high-memory space;
3. classify each buffer by lifetime/mode;
4. move only suitable CUSTOM2-only workspace;
5. explicitly initialise any moved buffer that previously relied on zero-filled `ds.*` storage;
6. runtime-regress retail low-memory mode and mixed custom championships.
