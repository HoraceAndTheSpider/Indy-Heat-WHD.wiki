# Race, Car and Pit Runtime Structures

Updated: 24 September 2026

This page records established race, grid-car, driver and pit runtime structures.

See also:

- [[Waypoint, AI and Car Behaviour]]
- [[Track Data and Runtime Setup]]
- [[Disk Image, Loader and Runtime Resource Map]]
- [[Race Presentation and Graphics Resources]]
- [[WHDLoad Runtime Overrides and Custom Track Loading]]
- [[Further Investigation]]

## Race records

The championship race records use:

```text
runtime base   $5902
record size    $82
count          11
next           +$82
end/sentinel   $5E98
active pointer A6+$3DD6
```

These addresses describe the native retail championship table. The custom WHDLoad championship runtime deliberately does **not** depend on having one permanent `$82` record per event; it uses the native table as source data and supplies its own active record, described below and on [[WHDLoad Runtime Overrides and Custom Track Loading]].

### Native championship traversal and termination

The original game treats `A6+$3DD6` as the active race-record pointer. The normal championship initialisation path around `$631C` writes `$5902` there. The event-advance path at `$6508` is structurally:

```asm
MOVEA.L  $3DD6(A6),A0
TST.W    (A0)
BMI      done
ADDI.L   #$82,$3DD6(A6)
done:
RTS
```

The eleven retail `$82` records occupy `$5902..$5E97`, so advancing once beyond the eleventh record lands exactly on `$5E98`. The first word at `$5E98` is negative (`$FFFF...`), making it the native end-of-championship sentinel. A neighbouring native routine can also force the same state directly with:

```asm
MOVE.L   #$5E98,$3DD6(A6)
```

A separate championship-state predicate likewise tests the sign of the first word addressed by the active pointer. The important consequence is that the retail eleven-race limit comes from the physical table ending at `$5E98`; it is **not** a comparison against the displayed race number.

`race+$2A.w` is therefore presentation/event identity only. No proved gameplay path compares it with `11` to decide that the championship is finished.

### Complete mapped race-record layout

Every byte in the native `$82` race record can now be assigned to a recognised field or sub-structure. Some fields still need a more precise semantic name, but there are no longer any wholly unmapped byte ranges in the record.

```text
race+$00.l  Route A runtime start pointer
race+$04.l  Route A runtime end / boundary-record pointer
race+$08.w  Route A ordinary record count
race+$0A.w  Route A extra descriptor word; retail records currently all $0000

race+$0C.l  Route B runtime start pointer
race+$10.l  Route B runtime end / boundary-record pointer
race+$14.w  Route B ordinary record count
race+$16.w  Route B extra descriptor word; retail records currently all $0000

race+$18.l  Route C runtime start pointer
race+$1C.l  Route C runtime end / boundary-record pointer
race+$20.w  Route C ordinary record count
race+$22.w  Route C extra descriptor word; retail records currently all $0000

race+$24.w  lap/timer HUD base X
race+$26.w  lap/timer HUD base Y
race+$28.w  lap total
race+$2A.w  one-based championship event/race number

race+$2C.w  pit-pickup screen-X centre
race+$2E.w  pit-pickup screen-Y top
race+$30.w  pit-pickup horizontal half-width/tolerance
race+$32.l  pointer to four $16-byte pit records ($58 bytes total)

race+$36.l  pointer to Backdrop/background resource-directory entry +2.w
race+$3A.l  pointer to Foreground/occlusion resource-directory entry +2.w
race+$3E.l  pointer to Surface map resource-directory entry +2.w
race+$42.l  pointer to Recovery heading-map resource-directory entry +2.w

race+$46.l  pointer to 12-byte miniature circuit-preview descriptor
race+$4A.w  regional-map marker X
race+$4C.w  regional-map marker Y
race+$4E.w  regional-map marker frame, retail range 0..3

race+$50.w  AI upgrade-choice weight 0
race+$52.w  AI upgrade-choice weight 1
race+$54.w  AI upgrade-choice weight 2
race+$56.w  AI upgrade-choice weight 3
race+$58.w  AI upgrade-choice weight 4
race+$5A.w  AI upgrade-choice weight 5

race+$5C.w  flag screen X
race+$5E.w  flag screen Y
race+$60.w  pit approach/guide Y used with selected pit service X

race+$62.l  start/grid origin X, signed 16.16
race+$66.l  start/grid origin Y, signed 16.16
race+$6A.w  Grid X direction; $0000 = +X, $8000/negative = -X
race+$6C.l  Route A/B Y-sign polarity selector; retail $00000000 or $FFFFFFFF

race+$70..+$81  Gasoline Alley display-name field, $12 bytes
```

The remaining semantic refinements are intentionally narrow:

- the exact purpose of each route descriptor's final `+$0A.w` is not yet proved; all three words are `$0000` in every retail race record examined;
- the six `+$50..+$5A` words are proved AI upgrade-choice weights, but the exact index-to-upgrade-name order still needs one direct source association;
- `race+$60` is proved in the pit-approach path but retains a cautious name until all consumers are classified.

These unresolved naming/order questions are tracked only on [[Further Investigation]].

### Route descriptor sub-structure

The first `$24` bytes are three consecutive `$0C`-byte route descriptors, not an unknown prefix.

Route A:

```text
race+$00.l  runtime start pointer
race+$04.l  runtime end pointer; points at the explicit boundary record
race+$08.w  ordinary six-byte record count
race+$0A.w  extra descriptor word
```

Route B:

```text
race+$0C.l  runtime start pointer
race+$10.l  runtime end pointer; points at the explicit boundary record
race+$14.w  ordinary six-byte record count
race+$16.w  extra descriptor word
```

Route C:

```text
race+$18.l  runtime start pointer
race+$1C.l  runtime end pointer; points at the explicit boundary record
race+$20.w  ordinary six-byte record count
race+$22.w  extra descriptor word
```

The ordinary route records are the established complemented six-byte waypoint records. The descriptor end identifies the explicit boundary record, which can alias the next retail descriptor's start. Full waypoint format, boundary handling, link topology and the warning against treating A/B/C as three simple standalone lanes are on [[Waypoint, AI and Car Behaviour]].

The final descriptor word is structurally real even though its retail value is currently always zero. Test-34 custom routes preserve/inherit the selected structural template's three descriptor-final words rather than inventing new values.

### HUD placement and championship event number

`race+$24/+26` are screen-space presentation coordinates used as the base for the lap/timer HUD. They are not gameplay track coordinates. One proved total-lap placement path uses:

```text
total-lap X = race+$24 - 4
total-lap Y = race+$26 + 43
```

Other HUD elements use the same race-local base with their own fixed offsets.

`race+$2A.w` is the one-based championship event/race number. Across the eleven retail records it contains exactly:

```text
1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11
```

This is event identity rather than physical-circuit identity: event 11 reuses Indianapolis track data but still stores `11` at `race+$2A`.

The proved Gasoline Alley consumer is around `$75BC`:

```asm
$75BC  MOVEA.L  $3DD6(A6),A0
$75C0  MOVE.W   $2A(A0),D0    ; displayed race/event number
        ...
$75CA  MOVEA.L  $3DD6(A6),A0
$75CE  MOVE.W   $28(A0),D0    ; displayed lap total
```

This feeds the presentation text equivalent to `Race << , << Laps`. No second consumer has been found which treats `race+$2A` as a championship-length or termination field.

The custom WHDLoad championship runtime preserves this distinction. The ten unique retail physical circuits are kept as unchanged source records; each playlist event is copied into the reusable active record at `$95600`, then the runtime writes:

```text
active race+$2A = playlist event index + 1
```

A later playlist event can therefore reuse Illinois (or an Illinois-hosted custom circuit) while still displaying its actual championship position. `race+$2A` is not the championship-end condition; completion is controlled by the playlist count and the native `$5E98` sentinel. See [[WHDLoad Runtime Overrides and Custom Track Loading]].

### Championship statistics outside the race record

Championship scoring/statistics also use player-local fields rather than `race+$2A`:

```text
player+$42.w  average MPH for the race just completed
player+$44.w  running sum of per-race average MPH values
player+$46.w  championship points
```

After each race the game adds `player+$42` into `player+$44`. The retail final-results path at `$8EC4..$8ECD` then calculates the displayed championship average from that accumulated sum. Its retail arithmetic is equivalent to:

```asm
MOVEQ    #0,D0
MOVE.W   $44(A0),D0
DIVU.W   #11,D0
```

The fixed divisor is a second, independent eleven-race assumption in the original game. It does not control championship progression; it only calculates the final **average MPH** statistic. The associated retail explanatory text says `over all 11 tracks`.

A variable-length custom championship must therefore solve two separate problems: decide when to hand the game the `$5E98` end sentinel, and replace this fixed final-statistic divisor with the actual playlist event count. The WHDLoad implementation does both; see [[WHDLoad Runtime Overrides and Custom Track Loading]].

### Physical track-resource pointers

The four longs at `race+$36/+3A/+3E/+42` do not point directly at bitmap/map payload bytes. Each points to the `+2.w` field inside the appropriate resource-directory entry. The four entries are the selected circuit's consecutive physical track assets:

```text
race+$36.l  base+0  Backdrop/background graphic
                     320×256, 5 planes

race+$3A.l  base+1  Foreground/occlusion bitmap
                     320×256, 1bpp

race+$3E.l  base+2  Surface class map
                     $1180 packed 2bpp = 160×112 logical cells

race+$42.l  base+3  Recovery/collision-heading map
                     $0460 = 40×28 one-byte heading cells
```

The resource formats and gameplay scales are documented under [Track resources](Track-Data-and-Runtime-Setup#track-resources), while the resource-directory `+2.w` pointer convention and loader semantics are documented on [[Disk Image, Loader and Runtime Resource Map]].

The retail race records resolve to:

| Circuit / event | `+$36` Backdrop | `+$3A` Foreground | `+$3E` Surface | `+$42` Recovery |
|---|---:|---:|---:|---:|
| Illinois | `$39` | `$3A` | `$3B` | `$3C` |
| Indianapolis, event 2 | `$4D` | `$4E` | `$4F` | `$50` |
| New Jersey | `$3D` | `$3E` | `$3F` | `$40` |
| West Canada | `$41` | `$42` | `$43` | `$44` |
| South California | `$45` | `$46` | `$47` | `$48` |
| East Canada | `$49` | `$4A` | `$4B` | `$4C` |
| Michigan | `$5A` | `$5B` | `$5C` | `$5D` |
| Colorado | `$5E` | `$5F` | `$60` | `$61` |
| North California | `$62` | `$63` | `$64` | `$65` |
| Kentucky | `$66` | `$67` | `$68` | `$69` |
| Indianapolis, event 11 | `$4D` | `$4E` | `$4F` | `$50` |

### Miniature circuit preview and regional-map marker

`race+$46.l` points to a twelve-byte descriptor for the small circuit preview used by the game's presentation path. The descriptor itself has the retail form:

```text
preview+$00.l  $00000000 in all checked retail descriptors; exact purpose unresolved
preview+$04.w  $0001 in all checked retail descriptors; exact purpose unresolved
preview+$06.l  pointer to +2.w of the preview resource-directory entry
preview+$0A.w  $0000 in all checked retail descriptors; exact purpose unresolved
```

The referenced preview resources are `$0A02` bytes and contain the established 78×51, five-plane miniature circuit image used by the custom `preview.bin` path. Runtime custom-preview replacement is documented under [MiniMap](WHDLoad-Runtime-Overrides-and-Custom-Track-Loading#minimap).

Retail descriptor/resource mapping:

| Circuit | `race+$46` descriptor | Preview resource |
|---|---:|---:|
| Illinois | `$43A8` | `$1B` |
| Indianapolis | `$4414` | `$22` |
| New Jersey | `$43D8` | `$1D` |
| West Canada | `$43B4` | `$18` |
| South California | `$43C0` | `$19` |
| East Canada | `$43E4` | `$1E` |
| Michigan | `$43CC` | `$1A` |
| Colorado | `$4408` | `$21` |
| North California | `$43FC` | `$20` |
| Kentucky | `$43F0` | `$1F` |

Event 11 reuses the Indianapolis descriptor/resource.

The following three race fields are a separate regional/geographical-map presentation group:

```text
race+$4A.w  regional-map marker X
race+$4C.w  regional-map marker Y
race+$4E.w  marker frame 0..3
```

They place/select the circuit marker over the regional map rather than positioning an object on the race circuit. The regional-map graphic itself is the established resource `$16` path; map IDs and custom replacement are documented under [Regional maps](Track-Data-and-Runtime-Setup#regional-maps).

### AI upgrade-choice weighting table

`race+$50..+$5A` is one six-word table, not six unrelated values:

```text
race+$50.w  upgrade-choice weight 0
race+$52.w  upgrade-choice weight 1
race+$54.w  upgrade-choice weight 2
race+$56.w  upgrade-choice weight 3
race+$58.w  upgrade-choice weight 4
race+$5A.w  upgrade-choice weight 5
```

The selection routine pairs those six words with six `$16`-byte-spaced upgrade-state records:

```text
candidate 0  state record +$74
candidate 1  state record +$8A
candidate 2  state record +$A0
candidate 3  state record +$B6
candidate 4  state record +$CC
candidate 5  state record +$E2
```

The game computes the candidate preference approximately as:

```text
level = currentValue / perPurchaseIncrement
score = raceWeight * (11 - level)
```

and compares candidates after a separate eligibility/helper check. The important settled behaviour is therefore that these are **AI upgrade-selection weights/priorities**, not shop prices. As the AI car has more of a category, that category's effective preference falls.

The executable's own Gasoline Alley help text names exactly six upgrade families:

```text
Turbos
Brakes
Tyres
Crew
MPG
Engine
```

The six-record relationship is proved, but the exact `weight 0..5 -> name` ordering is not yet source-proven and remains on [[Further Investigation]]. Do not silently label the six offsets with an assumed shop-screen order.

Retail values:

| Circuit | `+$50` | `+$52` | `+$54` | `+$56` | `+$58` | `+$5A` |
|---|---:|---:|---:|---:|---:|---:|
| Illinois | 100 | 60 | 78 | 80 | 90 | 150 |
| Indianapolis | 70 | 50 | 68 | 40 | 80 | 150 |
| New Jersey | 100 | 60 | 78 | 80 | 90 | 150 |
| West Canada | 80 | 50 | 75 | 40 | 60 | 150 |
| South California | 80 | 50 | 68 | 40 | 70 | 150 |
| East Canada | 70 | 50 | 65 | 40 | 80 | 150 |
| Michigan | 80 | 50 | 68 | 40 | 70 | 150 |
| Colorado | 0 | 100 | 110 | 80 | 120 | 150 |
| North California | 0 | 100 | 110 | 80 | 120 | 150 |
| Kentucky | 70 | 50 | 65 | 40 | 80 | 150 |

Event 11 reuses the Indianapolis values.

### Route A/B Y-sign polarity selector

`race+$6C.l` is one 32-bit field, not two independent unknown words. Retail values are only:

```text
$00000000
$FFFFFFFF
```

During car setup the game loads the Route-A and Route-B descriptors, reads the car's signed 16.16 world-Y at `car+$6C.l`, and effectively performs:

```text
A0 = &race Route A descriptor
A1 = &race Route B descriptor

if ((carWorldY XOR race+$6C.l) is negative):
    swap(A0, A1)
```

So `race+$6C.l` is a **Route A/B Y-sign polarity selector**: it controls which of the A/B route descriptors is selected first for cars on opposite sides of the race's Y-sign reference. This field must not be interpreted as another coordinate or as part of the display name.

Current retail values are `$FFFFFFFF` for Illinois, Indianapolis and Michigan, and `$00000000` for the other physical circuits. Event 11 again reuses Indianapolis.

The wider A/B/C topology and the fact that route letters are not equivalent to simple main/alternate/pit lanes are documented on [[Waypoint, AI and Car Behaviour]].

### Current compact custom `race_setup.bin`

The current `$68` `race_setup.bin` is therefore a **legacy compact subset**, not the complete native race record:

```text
+00..+01  race+$28.w laps
+02..+05  race+$5C/+5E flag X/Y
+06..+0F  race+$62/+66/+6A start data
+10..+67  four raw $16-byte pit records
```

It does **not** currently serialise the route descriptors, HUD/presentation data, event number, `race+$2C/+2E/+30/+60`, the four physical track-resource links, the preview/marker data, the six AI upgrade weights or `race+$6C`.

Most of those omissions are intentional because other custom-package components own the equivalent authored data: routes are carried separately by `waypoints.bin`, the four physical track assets are separate resource files, the miniature is `preview.bin`, and regional-map/HUD presentation uses its own presentation sidecar. The current functional gap identified by the pit investigation is specifically that `race+$2C/+2E/+30/+60` are still inherited from the structural retail template.

Some fields also correctly remain supplied by the selected retail structural template. The pit-control gap is important because custom tracks can inherit a retail pit-pickup region that no longer matches the authored road/pit layout. See [Pit-pickup region](#pit-pickup-region) below and [[WHDLoad Runtime Overrides and Custom Track Loading]] for the current custom-memory architecture.

## Grid/start placement

The four established grid-car local offsets are:

```text
(-5,  -2.125)
(-5,  +2.125)
(-13, -2.125)
(-13, +2.125)
```

Equivalent fixed-point constants:

```text
(-$00050000, -$00022000)
(-$00050000, +$00022000)
(-$000D0000, -$00022000)
(-$000D0000, +$00022000)
```

These local 16.16 values are applied before the race origin at `+$62/+$66` is added.

`race+$6A.w` is settled as **Grid X direction**, not a free-angle field:

```text
$0000          +X
$8000/negative -X
```

The game implements `-X` by negating the local grid X offsets before adding the shared race origin at `+$62/+$66`. This determines which X direction the four-car starting formation extends from the origin. The settled semantic label is **Grid X direction (+X/-X)**. Do not return this field to an unresolved “Start orient” state.

## Pit-pickup region

A previously unmapped race-level pit-entry region is now code-proven.

The game compares the car's projected/screen coordinates against:

```text
race+$2C.w  centre X
race+$2E.w  top Y
race+$30.w  horizontal half-width
```

The vertical height is hard-coded as `$1E` = 30 screen pixels.

The positional tests are equivalent to:

```text
race+$2E <= car screen Y < race+$2E + 30
abs(car screen X - race+$2C) < race+$30
```

Relevant live car fields in this path are:

```text
car+$216.w  projected/screen X used by the pit-zone test
car+$218.w  projected/screen Y used by the pit-zone test
car+$2DE    state flags; bit 1 is set while the Y test is inside the pit band
car+$2EA.l  pointer to this car's selected $16-byte pit record
```

Code evidence:

- around runtime `$A33E..$A362`, `car+$218` is compared with `race+$2E` and `race+$2E + $1E`;
- around `$A3B8..$A3D8`, `car+$216` is compared with `race+$2C` using `race+$30` as the absolute horizontal tolerance;
- the same path then loads `car+$2EA`, takes the selected pit record's service X, and pairs it with `race+$60` as a pit approach/guide target.

The exact additional state/speed gating that turns presence in this region into an automatic pit commitment remains a narrow unresolved item on [[Further Investigation]]. The positional region itself and its fields are established.

### Retail values

Retail race records contain the following pit-control values:

| Circuit | `+$2C` centre X | `+$2E` top Y | `+$30` half-width | `+$60` approach Y |
|---|---:|---:|---:|---:|
| Illinois | 160 | 123 | 78 | -14 |
| New Jersey | 154 | 142 | 32 | -15 |
| West Canada | 192 | 120 | 36 | -2 |
| South California | 125 | 149 | 32 | -19 |
| East Canada | 220 | 130 | 36 | -12 |
| Indianapolis | 134 | 130 | 70 | -9 |
| Michigan | 178 | 158 | 32 | -24 |
| Colorado | 73 | 188 | 32 | -38 |
| North California | 128 | 138 | 48 | -18 |
| Kentucky | 164 | 140 | 32 | -14 |

Championship event 11 reuses the Indianapolis values.

For example, the Illinois positional pickup region is approximately:

```text
X: 160 ± 78
Y: 123 .. 152
```

with the horizontal comparison using the strict `< half-width` test.

### Custom circuit 14 diagnostic evidence

The current `circuit_14` uses Illinois as structural template 0, while the current `$68` `race_setup.bin` cannot override the Illinois pit-pickup fields.

Several current custom Route-A branch records project inside the inherited Illinois region, including:

```text
A41  sequence 35  screen about (178,148)
A42  sequence  0  screen about (191,148)
A43  sequence 32  screen about (132,148)
A44  sequence 33  screen about (149,148)
A45  sequence 34  screen about (165,148)
```

This gives a direct technical explanation for the observed custom-track behaviour where a slowly moving car on the normal road can be treated as entering the pits: the normal road/branch is physically passing through the inherited invisible Illinois pit-pickup region.

## Pit records

The pit block contains four `$16`-byte records:

```text
+00.l  service X       signed 16.16
+04.l  service Y       signed 16.16
+08.l  PIT-board X     signed 16.16
+0C.l  PIT-board Y     signed 16.16
+10.w  crew screen X
+12.w  crew screen Y
+14.w  Pit Side selector
```

`pit+$14` is settled. It selects the two 32-frame normal `$05` pit-crew presentations:

```text
frame = colour * 76 + (pit+$14) * 32 + animationPhase
```

Values `0` and `1` are the two settled Pit Side states used by the retail presentation. Do not return this field to an “unknown slot/side word” state.

Pit-crew accident frames are selected by a separate path and do not use the normal `+$14 * 32` sequence. See [[Race Presentation and Graphics Resources]].

## Pit target and pit-box movement

During car initialisation, the race pit pointer at `race+$32` is combined with the car's pit-slot offset and stored as the selected pit pointer at:

```text
car+$2EA.l
```

Once the pit-state path is active, the selected pit record is used as real gameplay target data rather than presentation-only coordinates.

Around runtime `$A55E..$A59E`, the game compares the selected pit's full 16.16 service coordinates with the car's live position, advances towards them in reduced steps, and finally writes the exact service X/Y into the live car position when the target is reached.

This proves that the visible “jump” or snap onto the pit box is an intentional part of the game's pit routine. By itself it does not indicate a corrupt waypoint. If it occurs on the main circuit, the important question is why pit mode was activated there.

## Test-34 active custom pit storage

For `circuit_10+`, the complete four-record pit block is copied into the reusable custom arena at:

```text
$95000
```

The active race record's pit pointer is repointed there. Each later custom event overwrites the same active slot; there is no permanent per-race pit allocation.

The current custom pit loader copies the four pit records from `race_setup.bin +$10`, but the race-level pit-pickup fields at `race+$2C/+2E/+30/+60` remain inherited from the structural retail template.

## Driver/car presentation state used by PIT-board graphics

The PIT-board attendant variant is not selected by the circuit pit record.

Established relative fields in the live driver/car state:

```text
+$16.b  chosen driver / portrait index
+$17.b  transient state/override used by one nearby path
+$1B.b  PIT-board attendant variant selector
```

Retail `$08` PIT-board selection is:

```text
familyBase = carColour * 16
frame      = familyBase + (driver+$1B ? 8 : 0) + animationPhase
```

Therefore `+$1B = 0` selects the male 8-frame sequence and `+$1B = 1` selects the female 8-frame sequence.

The code adjacent to the `"Choose Driver"` screen uses the chosen driver ID to index a 44-byte 0/1 lookup and populate `+$1B`.

Lookup entries with value **1** are:

```text
03 04 05 08 09 13 19 22 28 37 40 43
```

The correctly coloured portrait sheet on [[Race Presentation and Graphics Resources]] provides the visual cross-check. The project owner has confirmed that these zero-based IDs are the female drivers, so `+$1B` is treated as the **female-driver / PIT-board presentation flag** rather than an unresolved hypothesis.

A nearby transient path can copy `+$17` into `+$1B` and then clear `+$17`. Its broader purpose remains unresolved.

## Racing-car graphic selection

The actual racing-car frames live in resource `$38`, not `$10/$11`.

Normal driving selection combines three independent values:

```text
rotation    = ((heading + 4) & $FF) >> 3
perspective = projected screen Y band
colour      = car/player colour 0..3
```

Normal frame ranges:

```text
far       $38 frames  40..71
middle    $38 frames 152..183
near      $38 frames 264..295
```

Perspective thresholds:

```text
screen Y < $38   far
screen Y < $7E   middle
else             near
```

Colour order:

```text
0 red
1 grey/white
2 yellow
3 blue
```

The graphical descriptor/data format is documented in detail on [[Race Presentation and Graphics Resources]].

## Custom route descriptor handling

The native descriptor layout is documented in [Route descriptor sub-structure](#route-descriptor-sub-structure) above.

For an active packaged route set, the custom runtime repoints the three descriptors in the disposable `$95600` race record to compacted records in the `$94000` arena only after the complete IHWP file has decoded and relative links have validated. This applies to `circuit_10+` and can also be used by optional packaged route overrides for built-in circuits without modifying the retail source route data.

The selected retail structural template's descriptor-final `+$0A` words remain inherited.

Custom routes retain each authored route's independent point 0 and explicit boundary record; they do not require the retail shared-boundary byte alias between A/B or B/C.

## Waypoint stored/runtime conversion

Custom route records use the established stored/runtime bytewise complement:

```text
stored XOR $FF = runtime
```

Field form:

```text
X        NOT.W
progress NOT.B
Y        NOT.B
link     NOT.W
```

This superseded the earlier experimental NEG/ADD-13 hypothesis.

## Custom championship runtime limits

```text
championship events   1..99
circuit IDs           0..99
custom race length    1..20 laps
active race record    $95600..$95681, reused every event
```

Retail mode remains the original eleven-event game. Custom playlist mode uses the IHPL count and rebuilds one active `$82` record from a pristine retail source/template for every event. This full-record copy deliberately carries fields such as the AI upgrade weights, route polarity and other race-local values forward before any package or future playlist override is applied.
