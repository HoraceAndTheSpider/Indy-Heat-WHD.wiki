# WHDLoad Runtime Overrides and Custom Track Loading

Updated: 26 September 2026

This page records the current custom-circuit runtime architecture. Historical experiments are retained only where they explain the present design; unresolved work belongs on [[Further Investigation]].

## Runtime gate and release line

Custom-track mode is gated by:

```text
CUSTOM2=1
```

Final release line: `1.3`. Development builds use sequential `1.3 test N` identifiers.

Current checked-in development baseline:

```text
1.3 test 47
```

Test 43 remains the broad mixed-championship acceptance point: retail circuits, `circuit_10+`, mixed championships, changed laps and short/long championships were runtime-tested there. Test 46 subsequently fixed championship restart by resetting the custom event index at the native end sentinel. Test 47 retains those fixes, implements current v0.122 circuit/playlist CPU Choices, and moves the largest CUSTOM2-only scratch/index buffers out of the Slave image into high Chip RAM. The CPU Choices path has also passed the user's functional smoke test via the game's CPU Choices control.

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

Test 43 established the slave-owned event index/count model retained by current test 47. Each playlist event selects either:

- the selected retail circuit's own native race-record slot for circuit IDs `0..9`; or
- the reusable `$5902` staging record for `circuit_10..99`.

The selected live race address is held in `active_race_ptr`.

A native race-start helper at `$6364` originally returned hard-coded `$5902`; `$6350` subsequently wrote that back to `A6+$3DD6`. This caused a playlist-selected retail circuit to display correctly on Gasoline Alley but start the race as Illinois. Test 43 patched that helper so it returns `active_race_ptr` instead; current test 47 retains the fix.

This was the final major race-selection fault in the test-35..43 variable-playlist work.

## Playlist format

Test 47 consumes the editor v0.122 compact IHPL file directly. The Slave deliberately carries no old v1/v2 compatibility layer.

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

Current test 47 still resolves a structural retail template for every `circuit_10+`: normally from two-byte `template.bin`, or for older packages by unique A/B/C route-count inference. This is now identified as temporary scaffolding rather than a desirable custom-circuit identity contract; the next no-inheritance pass is intended to remove it.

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

## Reusable active custom arena and test-47 workspace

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
| `$95400` | current template scratch |
| `$95500` | four private resource-directory entries |
| `$95F00` | diagnostics |
| `$96000..$97FFF` | CUSTOM2 scratch/index workspace |

Test 47 moved route-settings scratch, preview IDs, path building, presentation/CPU scratch, region selectors, playlist name/data, waypoint scratch, event maps and the ten captured retail `$82` templates into `$96000..$97FFF`. The custom-mode minimum currently extends through `$98000`.

Every `circuit_10+` event still overwrites the same active slots; there is no permanent arena per championship event. Moving the large work buffers removed the previous multi-kilobyte zero-filled regions from the Slave image.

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

A test-47 custom event still:

1. resolves a retail structural template `0..9`;
2. copies that complete `$82` retail record to the reusable `$5902` staging record;
3. sets `active_race_ptr = $5902`;
4. overwrites routes, route guards, race setup/Pitlane fields, presentation, optional circuit CPU values, custom graphical resource pointers and pits;
5. applies playlist lap/CPU overrides last;
6. runs from that disposable custom staging record.

This remains functional but is no longer the desired final architecture. Most meaningful fields are already explicit, so the copied retail record now leaves only a small number of dependencies rather than defining the custom circuit. The important remaining semantic inheritance is `race+$6C.l` (Route A/B Y-sign polarity); the MiniMap `race+$46` descriptor is also still inherited as an implementation convenience even though its semantics are now fully generic.

The next no-inheritance pass should create a clean custom `$82` staging record from explicit package/runtime data instead of copying any retail race record.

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

The remaining template coupling here is unnecessary: test 47 still takes the selected retail template's four resource-directory entries, uses their decompressed lengths for validation, copies all four 22-byte entries to `$95500`, and then replaces only the runtime pointers. The custom package sizes are already known independently (`$C800` background, `$2800/$2804` foreground, `$1180` surface, `$0460` recovery), and the custom load/free wrappers recognise fixed high-memory pointers. A future independent path can therefore construct the private entries directly rather than copying retail resource metadata.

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

Test 47 still inherits a retail preview descriptor and uses the established post-decrunch hook around `$4440`: the game first loads/decompresses the retail preview, then the Slave copies the already-resident custom `$93000` `preview.bin` over the temporary retail raw buffer immediately before object conversion.

That works, but the retail preview load is now identifiable as unnecessary overhead. Because the descriptor has no circuit-specific semantics beyond its resource pointer, the no-inheritance path can construct a private descriptor with `count=1`, `flags=0` and a private resource entry pointing directly at `$93000`, avoiding the throw-away retail preview load. See [[Race Presentation and Graphics Resources#Generic BOB-bank loader descriptor]].

## Custom circuit identity and structural-host status

Conceptually, `circuit_15` is Circuit 15. It is not “modified Illinois”, “Illinois-shaped” or a child of whichever retail circuit happened to seed the editor.

Current test 47 has not fully reached that architecture. `template.bin`, `infer_custom_template` and the per-event template map still choose a retail structural record which is copied to `$5902`. The editor also retains an internal `hostIndex` while materialising a custom package. These are implementation mechanisms, not the intended circuit identity.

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

For `circuit_10+`, test 47 now requires `route_settings.bin` and applies all three A/B/C minimum-previous-sequence lap guards after custom routes are installed. It also clears the adjacent currently unconsumed descriptor-tail bytes, so those values no longer inherit from the retail structural template.

## Pits, race setup, presentation, name and CPU Choices

The four `$16`-byte pit records occupy `$58` bytes at `$95000`; `race+$32.l` is repointed there for `circuit_10+`.

Current staging includes:

```text
$95100  race_setup.bin
$95200  presentation.bin
$95300  name.bin
$95400  current template scratch
```

Test 47 consumes the current editor `$70` `race_setup.bin`:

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

The four appended Pitlane controls and the `route_settings.bin` guards are therefore already live runtime data.

Editor v0.122 also exports `cpu_choices.bin` as six bytes in the established order:

```text
Turbos, Brakes, Tyres, Crew, MPG, Engine
```

Test 47 expands those bytes into `race+$50..+$5A`. A Playlist CPU override, when present, is applied last and replaces all six values for that event. The look-forward event activation is intentional so Gasoline Alley reads the upcoming race's profile.

Current test 47 still treats `name.bin` and `cpu_choices.bin` as optional and inherits the copied template value if either file is absent. `template.bin` is also optional because unique route-count inference remains as a legacy fallback. Current editor exports include all three, so the planned no-inheritance contract can make modern `circuit_10+` packages strict instead of retaining silent template fallback.

The current v0.122 custom ZIP is:

```text
background.bin
foreground.bin
surface.bin
recovery.bin
preview.bin
waypoints.bin
route_settings.bin
race_setup.bin      $70
presentation.bin
name.bin
cpu_choices.bin     six bytes
template.bin        current structural-host metadata
```

The proposed next package revision appends explicit `race+$6C.l` to `race_setup.bin` (`$70 -> $74`) and removes `template.bin` from the runtime contract. Once that editor revision exists, current custom circuits should be opened/re-exported before testing the independent Slave path; no unreleased `$70` compatibility branch is required in the new custom runtime.

## Mandatory custom loading

A selected custom circuit is intended to be all-or-nothing. Test 47 already fails explicit resource/template/route/pit installation errors, but optional `name.bin`, optional `cpu_choices.bin` and legacy template inference still permit some copied-template values to survive.

The next no-inheritance contract should require every current editor-produced custom runtime member except `template.bin`; missing or malformed modern custom data should fail clearly rather than silently becoming partly retail.

Current diagnostic failure classes include:

```text
1  template
2  routes
3  pits
4  assets
5  playlist
```

The planned final rule is stronger: a runtime-selected `circuit_10+` must materialise all of its own meaningful data and must not require a retail structural parent.

## Lap override and extended lap states

Playlist lap override is applied last.

For the current compact IHPL event byte:

```text
0      inherit package-authored race_setup lap total
2..20  explicit playlist override
```

Test 47 validates the project policy directly: explicit playlist laps below 2 or above 20 are rejected. One-lap races are deliberately not a project target.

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

Editor v0.122 and WHDLoad test 47 implement both levels of authoring:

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
custom circuits still copy one selected retail structural template to $5902
route_settings.bin and full $70 race_setup.bin consumed for circuit_10+
circuit cpu_choices.bin + optional per-event Playlist CPU override
authoring policy 2..20 laps
championship completion and average MPH use playlist count
```

Known remaining template dependencies for `circuit_10+` are now narrow:

- `race+$6C.l` Route A/B Y-sign polarity is still semantically inherited;
- `race+$46` preview descriptor is inherited, although its semantics are generic and now resolved;
- four private resource-directory entries are copied from the retail template before their runtime pointers are replaced;
- missing `name.bin` / `cpu_choices.bin` still inherit copied-template values;
- `template.bin` / route-count inference and the per-event template map still exist.

These are the target of the next systematic no-inheritance pass.

## Boundary between editor and Slave

The HTML5 editor may infer, validate or simplify authoring data, but the runtime package must contain explicit assets/structures.

The WHDLoad patch should not reproduce editor-only heuristics such as Auto Foreground generation, Brush Manager metadata interpretation or palette recolouring rules.

IHBR/Brush Manager metadata is editor-only authoring information. The Amiga runtime consumes the resulting circuit assets, not the brush catalogue.

## Remaining Slave/runtime cleanup after test 47

Test 47 completed the largest planned file-size optimisation: the major CUSTOM2-only `ds.*` work buffers were moved into `$96000..$97FFF`. The checked-in `IndyHeat.Slave` at current master is **8,344 bytes**, contains **1,474 zero bytes (17.7%)**, and its largest zero run is only **114 bytes**. The previous multi-kilobyte zero runs are gone.

Do not repeat that relocation work merely because the original 1.21 Slave was smaller. Further cleanup should follow the final no-inheritance architecture and focus only on real runtime simplifications. Current candidates identified during the template audit are:

- stop loading `race_setup.bin` twice for each custom activation; consume pits from the already-loaded `$95100` copy;
- remove the initial waypoint load/validation done solely for template inference once `template.bin`/host inference is removed;
- stop loading/decompressing a retail preview before replacing it with already-resident custom `preview.bin`;
- construct custom resource entries directly instead of copying 88 bytes of retail resource metadata;
- remove template scratch/map/state which becomes unnecessary when a custom record is built independently.

These are implementation optimisations with a clear functional reason, not a request for another broad memory audit. Re-measure the compiled Slave after the no-inheritance pass before deciding whether any further size work is worthwhile.
