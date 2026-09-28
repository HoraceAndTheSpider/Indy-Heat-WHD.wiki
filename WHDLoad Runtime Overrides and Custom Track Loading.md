# WHDLoad Runtime Overrides and Custom Track Loading

Updated: 26 September 2026

This page records the current custom-circuit runtime architecture. Historical experiments are retained only where they explain the present design; unresolved work belongs on [[Further Investigation]].

## Runtime gate and release line

Custom-track mode is gated by:

```text
CUSTOM2=1
```

Final release line: `1.3`. Development builds use sequential `1.3 test N` identifiers.

Current user-tested development baseline:

```text
1.3 test 50
```

Test 43 remains the broad mixed-championship acceptance point: retail circuits, `circuit_10+`, mixed championships, changed laps and short/long championships were runtime-tested there. Test 46 fixed championship restart; test 47 added current circuit/Playlist CPU Choices and moved the largest CUSTOM2-only scratch/index buffers into high Chip RAM. Tests 48–50 then removed the remaining custom-circuit retail structural inheritance: test 48 builds a clean custom `$82` record, test 49 constructs private graphical resource entries and a private MiniMap descriptor, and test 50 removes `template.bin`, route-count template inference and the per-event structural-template map. These passes have been runtime-tested successfully by the user.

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

Those eleven records remain important retail source data, but CUSTOM2 no longer requires the custom championship to contain exactly eleven events.

Test 43 established the slave-owned event index/count model retained by current test 50. Each playlist event selects either:

- the selected retail circuit's own native race-record slot for circuit IDs `0..9`; or
- the reusable `$5902` staging record for `circuit_10..99`.

The selected live race address is held in `active_race_ptr`.

A native race-start helper at `$6364` originally returned hard-coded `$5902`; `$6350` subsequently wrote that back to `A6+$3DD6`. This caused a playlist-selected retail circuit to display correctly on Gasoline Alley but start the race as Illinois. Test 43 patched that helper so it returns `active_race_ptr` instead; current test 50 retains the fix.

This was the final major race-selection fault in the test-35..43 variable-playlist work.

## Playlist format

Current test 50 consumes the compact IHPL file directly. The Slave deliberately carries no old v1/v2 compatibility layer.

```text
+00.l  "IHPL"
+04.b  event count 1..99
+05    variable event records

base event, 2 bytes:
  +00.b  bits 0..6 = circuit ID 0..99
          bit 7     = playlist CPU values follow
  +01.b  laps: 0 = inherit, 2..20 = explicit override

if bit 7 is set, six more bytes follow:
  +02  Turbos
  +03  Brakes
  +04  Tyres
  +05  Crew
  +06  MPG
  +07  Engine
```

A normal event is therefore two bytes; an event with explicit Playlist CPU Choices is eight bytes. The file must be consumed exactly with no trailing bytes.

Circuit IDs remain:

```text
0..9    retail physical circuits
10..99  custom circuit packages
```

For `circuit_10+`, the playlist now records only the authored custom circuit ID. Test 50 does not read `template.bin`, infer a retail circuit from A/B/C route counts or maintain a structural-template map.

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

## Reusable active custom arena and high-memory workspace

The original game owns:

```text
$00000..$7FFFF
```

The default `$C0000` BaseMem custom path uses one reusable active-circuit arena plus a separate CUSTOM2-only workspace:

| Address | Purpose |
| --- | --- |
| `$80000` | background |
| `$8D000` | foreground |
| `$90000` | surface |
| `$92000` | recovery |
| `$93000` | preview source |
| `$94000` | IHWP / decoded runtime routes |
| `$95000` | four-pit block |
| `$95100` | race setup |
| `$95200` | presentation |
| `$95300` | name |
| `$95500` | five clean private 22-byte resource entries |
| `$95570` | private 12-byte MiniMap descriptor |
| `$95F00` | diagnostics |
| `$96000..$97FFF` | CUSTOM2 scratch/index workspace |

Test 47 moved route-settings scratch, preview IDs, path building, presentation/CPU scratch, region selectors, playlist name/data, waypoint scratch, event maps and ten captured retail `$82` snapshots into `$96000..$97FFF`. Test 50 removes the obsolete structural-template map/scratch usage. The custom-mode minimum remains `$98000`.

Every `circuit_10+` event still overwrites the same active slots; there is no permanent arena per championship event. Moving the large work buffers removed the previous multi-kilobyte zero-filled regions from the Slave image.

## Retail versus custom active race records

After the ten pristine retail race-record snapshots are captured:

### Retail circuit IDs `0..9`

A retail playlist event:

1. identifies the selected physical retail circuit;
2. restores that circuit's own original native `$82` race-record slot from the pristine snapshot;
3. applies event-local setup/presentation/lap changes to that native slot;
4. stores that native slot in `active_race_ptr`;
5. uses that same record through the race-start path.

Retail resource pointers are therefore not transplanted to a different race record.

### Custom circuit IDs `10..99`

Current test 50 treats the reusable `$5902` record as a clean disposable custom record:

1. clear/build the full `$82` staging record rather than copying any retail race record;
2. set `active_race_ptr = $5902`;
3. install the three custom route descriptors and explicit route guards;
4. apply `$74` `race_setup.bin`, including pits, Pitlane controls and `race+$6C.l`;
5. install presentation, circuit CPU values and name where present;
6. build five clean private graphical resource entries and the private MiniMap descriptor;
7. apply playlist lap/CPU overrides last;
8. run from that independently constructed record.

A `circuit_10+` therefore has no retail structural identity. Retail snapshots remain only for restoring genuine retail circuit IDs `0..9`.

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

1. background, foreground, surface, recovery and preview payloads load directly into their dedicated high-memory slots;
2. five clean 22-byte private resource entries are built at `$95500`;
3. each entry contains only the fields required by the custom runtime: decompressed length at entry `+$06.l` and the already-resident payload pointer at entry `+$0E.l`;
4. `race+$36/+3A/+3E/+42` point at the four track entries;
5. the private MiniMap descriptor points at the fifth preview entry;
6. the global retail resource table is never modified.

Known exact custom payload sizes are `$C800` background, `$2800` or `$2804` foreground, `$1180` surface, `$0460` recovery and `$0A02` preview. No retail resource-directory entry is copied for `circuit_10+`, and no custom graphical payload is written into a transient retail allocator/decompression destination.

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

## MiniMap / `race+$46` descriptor

`preview.bin` loads permanently for the active custom event at `$93000`.

The generic 12-byte BOB-bank descriptor referenced by `race+$46.l` is now understood:

```text
+$00.l  runtime converted-object-array pointer
+$04.w  object count
+$06.l  resource-entry+2 pointer
+$0A.w  conversion flags
```

Every retail circuit preview uses `count=1` and `flags=$0000`. Descriptor flag `$0200`, used by some other graphic banks, builds an auxiliary mask for source palette indices `4..7` and ORs that mask into the fifth display bitplane so those pixels render as `20..23`. Circuit previews do not use that feature.

Test 49 removed the inherited retail preview path. The Slave now builds a private 12-byte descriptor at `$95570`:

```text
+$00.l  converted-object pointer = 0 before conversion
+$04.w  object count = 1
+$06.l  pointer to private preview resource entry +2
+$0A.w  conversion flags = 0
```

`race+$46.l` points directly at this descriptor. Its private preview resource entry points at the already-loaded `$93000` `preview.bin`, and a narrow wrapper around the `$4436` object-loader resource call bypasses retail loading/decompression only for that exact private preview entry. Normal object conversion then continues. The old `$4440` retail-preview replacement hook is no longer used. See [[Race Presentation and Graphics Resources#Generic BOB-bank loader descriptor]].

## Custom circuit identity and structural-host status

Conceptually, `circuit_15` is Circuit 15. It is not “modified Illinois”, “Illinois-shaped” or a child of whichever retail circuit happened to seed the editor.

Current test 50 reaches that runtime architecture: `template.bin`, `infer_custom_template`, route-count template matching and the per-event structural-template map are gone. The browser editor may still retain an internal `hostIndex` while materialising a custom package, but that is only an editor workspace mechanism and is not exported runtime identity.

Most meaningful custom data is already explicit: four track resources, preview, routes, route guards, race/Pitlane setup, presentation, name and CPU Choices. The remaining no-inheritance work is therefore implementation-focused rather than broad reverse engineering.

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

For `circuit_10+`, test 50 applies all three A/B/C minimum-previous-sequence lap guards from `route_settings.bin` after custom routes are installed. It also clears the adjacent currently unconsumed descriptor-tail bytes.

## Pits, race setup, presentation, name and CPU Choices

The four `$16`-byte pit records occupy `$58` bytes at `$95000`; `race+$32.l` is repointed there for `circuit_10+`.

Current staging includes:

```text
$95100  race_setup.bin
$95200  presentation.bin
$95300  name.bin
```

Test 50 consumes the current editor `$74` `race_setup.bin`:

```text
+00..+01  race+$28.w laps
+02..+05  race+$5C/+5E flag X/Y
+06..+0F  race+$62/+66/+6A start/grid data
+10..+67  four raw $16-byte pit records
+68..+69  race+$2C.w pit-pickup centre X
+6A..+6B  race+$2E.w pit-pickup top Y
+6C..+6D  race+$30.w pit-pickup half-width
+6E..+6F  race+$60.w Pit approach Y
+70..+73  race+$6C.l Route A/B starting-assignment polarity
```

The pit records are consumed from this already-loaded `$95100` copy; the Slave no longer reopens `race_setup.bin` solely to install pits.

The current editor exports `cpu_choices.bin` as six bytes in the established order:

```text
Turbos, Brakes, Tyres, Crew, MPG, Engine
```

Test 50 expands those bytes into `race+$50..+$5A`. A Playlist CPU override, when present, is applied last and replaces all six values for that event. The look-forward event activation is intentional so Gasoline Alley reads the upcoming race's profile.

Because the custom `$82` record is now cleared rather than copied from retail, absent optional data can no longer silently inherit a retail value. The package-consolidation review is intentionally being done before adding a final strict per-file validation layer.

The current custom ZIP is:

```text
background.bin
foreground.bin
surface.bin
recovery.bin
preview.bin
waypoints.bin
route_settings.bin
race_setup.bin      $74
presentation.bin
name.bin
cpu_choices.bin     six bytes
```

`template.bin` is no longer exported by the current editor and is not read by WHDLoad test 50. Older `$68/$70` setup files remain an editor-import migration concern; modern `circuit_10+` runtime packages use the explicit `$74` setup.

## Custom package validation

A selected `circuit_10+` now materialises its own runtime structures and no longer has a retail structural fallback. Asset, route/settings, pit/setup and playlist installation failures use the explicit custom failure path.

A broader “make every current small sidecar individually mandatory” pass is deliberately deferred. The package format is due for consolidation to reduce filename strings, repeated load/size-check code and general Slave overhead. Strict validation should be applied to the resulting leaner package contract rather than expanding checks for a format that may immediately be replaced.

Current diagnostic failure classes are:

```text
1  routes/settings
2  pits/setup
3  assets
4  playlist
```

## Lap override and extended lap states

Playlist lap override is applied last.

For the current compact IHPL event byte:

```text
0      inherit package-authored race_setup lap total
2..20  explicit playlist override
```

Current test 50 validates the project policy directly: explicit playlist laps below 2 or above 20 are rejected. One-lap races are deliberately not a project target.

Custom mode retains current-lap presentation through 20 laps. To avoid collision with retail live-lap states 13/14, exact `CUSTOM2=1` mode relocates those special states to:

```text
100  custom finish state
101  secondary relocated sentinel/state
```

The shared timer/current-lap renderer at `$6B02` remains untouched.

## AI upgrade-choice weights / CPU Choices

The six `race+$50..+$5A` words are established deterministic CPU upgrade-selection weights, in order:

```text
Turbos, Brakes, Tyres, Crew, MPG, Engine
```

The current editor and WHDLoad test 50 implement both levels of authoring:

- circuit default: six-byte `cpu_choices.bin`;
- event override: compact IHPL bit 7 plus six bytes.

The custom event is activated/looked-forward before Gasoline Alley automatic purchasing, so the upcoming race's values are available at the correct time. Circuit values are prepared first; Playlist values override all six together when present.

See [[Race, Car and Pit Runtime Structures#AI upgrade-choice weighting table]] for chooser behaviour, retail values and the recommended `0..255` authoring range.

## Current runtime contract

```text
CUSTOM2=1 custom mode
circuit IDs 0..99
playlist count 1..99
compact variable IHPL events: 2 bytes, or 8 with Playlist CPU values
retail and custom circuits may be mixed
one reusable active custom arena for circuit_10+
CUSTOM2 workspace at $96000..$97FFF
retail circuits use their own restored native race slots
custom circuits build a clean disposable $82 record at $5902
route_settings.bin and full $74 race_setup.bin consumed for circuit_10+
race+$6C.l comes from race_setup.bin +$70
five private graphical resource entries built without retail metadata
race+$46 points at a private MiniMap descriptor
no template.bin, route-count template inference or structural-template map
circuit cpu_choices.bin + optional per-event Playlist CPU override
authoring policy 2..20 laps
championship completion and average MPH use playlist count
```

The user has runtime-tested custom/retail transitions, repeated championships, CPU-choice look-forward, MiniMap, pits/laps and the authored `$6C` Route A/B polarity. The previous custom-circuit retail-template dependency is therefore considered closed.

## Boundary between editor and Slave

The HTML5 editor may infer, validate or simplify authoring data, but the runtime package must contain explicit assets/structures.

The WHDLoad patch should not reproduce editor-only heuristics such as Auto Collision generation, Brush Manager metadata interpretation or palette recolouring rules.

IHBR/Brush Manager metadata is editor-only authoring information. The Amiga runtime consumes the resulting circuit assets, not the brush catalogue.

## Remaining Slave/runtime cleanup after test 50

Test 47 completed the largest zero-filled-workspace relocation. Tests 48–50 then removed the duplicated `race_setup.bin` pit load, the waypoint pass used only for template inference, the throw-away retail preview load, copied retail resource metadata and the template scratch/map/inference code.

Do not repeat those completed passes. The next size/runtime question is the custom package format itself: review whether the several small metadata sidecars can be consolidated so the Slave needs fewer filename strings, path builds, size checks and load routines. Strict “all members mandatory” validation should follow that package decision.

Re-measure the compiled Slave after package consolidation before deciding whether any further size-only optimisation is justified.
