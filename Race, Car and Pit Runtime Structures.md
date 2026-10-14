# Race, Car and Pit Runtime Structures

Updated: 6 October 2026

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
race+$0A.b  Route A minimum-previous-sequence lap guard, stored doubled; retail $00
race+$0B.b  Route A descriptor tail byte; no active consumer identified

race+$0C.l  Route B runtime start pointer
race+$10.l  Route B runtime end / boundary-record pointer
race+$14.w  Route B ordinary record count
race+$16.b  Route B minimum-previous-sequence lap guard, stored doubled; retail $00
race+$17.b  Route B descriptor tail byte; no active consumer identified

race+$18.l  Route C runtime start pointer
race+$1C.l  Route C runtime end / boundary-record pointer
race+$20.w  Route C ordinary record count
race+$22.b  Route C minimum-previous-sequence lap guard, stored doubled; retail $00
race+$23.b  Route C descriptor tail byte; no active consumer identified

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

race+$50.w  AI Turbos upgrade-choice weight
race+$52.w  AI Brakes upgrade-choice weight
race+$54.w  AI Tyres upgrade-choice weight
race+$56.w  AI Crew upgrade-choice weight
race+$58.w  AI MPG upgrade-choice weight
race+$5A.w  AI Engine upgrade-choice weight

race+$5C.w  flag screen X
race+$5E.w  flag screen Y
race+$60.w  Pit approach Y used with selected pit service X

race+$62.l  start/grid origin X, signed 16.16
race+$66.l  start/grid origin Y, signed 16.16
race+$6A.w  Grid X direction; $0000 = +X, $8000/negative = -X
race+$6C.l  Route A/B Y-sign polarity selector; retail $00000000 or $FFFFFFFF

race+$70..+$81  Gasoline Alley display-name field, $12 bytes
```

The six `+$50..+$5A` AI upgrade-choice weights are now mapped to their named upgrade families. The Pitlane fields are also settled, including `race+$60` as **Pit approach Y**. The only direct `+$60(A0)` consumer found in the decompressed game is the pit-approach path described below.

### Route descriptor sub-structure

The first `$24` bytes are three consecutive `$0C`-byte route descriptors, not an unknown prefix.

Route A:

```text
race+$00.l  runtime start pointer
race+$04.l  runtime end pointer; points at the explicit boundary record
race+$08.w  ordinary six-byte record count
race+$0A.b  minimum previous sequence required before a return to 0..3 can count as a lap
race+$0B.b  currently unconsumed/reserved
```

Route B:

```text
race+$0C.l  runtime start pointer
race+$10.l  runtime end pointer; points at the explicit boundary record
race+$14.w  ordinary six-byte record count
race+$16.b  minimum previous sequence required before a return to 0..3 can count as a lap
race+$17.b  currently unconsumed/reserved
```

Route C:

```text
race+$18.l  runtime start pointer
race+$1C.l  runtime end pointer; points at the explicit boundary record
race+$20.w  ordinary six-byte record count
race+$22.b  minimum previous sequence required before a return to 0..3 can count as a lap
race+$23.b  currently unconsumed/reserved
```

The ordinary route records are the established complemented six-byte waypoint records. The descriptor end identifies the explicit boundary record, which can alias the next retail descriptor's start. Full waypoint format, boundary handling, link topology and the warning against treating A/B/C as three simple standalone lanes are on [[Waypoint, AI and Car Behaviour]].

The descriptor tail is now understood more precisely. The first byte (`+$0A` relative to each descriptor) is a lap-counting guard. When the car's new route sequence enters `0..3`, the game reads this byte, arithmetic-shifts it right once, and requires the previous sequence to be at least that resulting value before it accepts the transition as a forward lap wrap.

In plain terms, this lets a route say: **“do not count a return to sequence 0–3 as a lap unless the car had already reached at least sequence N.”** All retail routes store zero, so the original game effectively has no extra minimum and relies on route topology/sequence numbering to avoid false wraps. Sequence `0` itself is not mandatory: any value `0`, `1`, `2` or `3` is in the recognised low wrap range. Conversely, a route with no `0..3` sequence at all cannot count a lap through this mechanism; increasing the guard does not replace the low-range requirement.

The stored byte is twice the human-facing value because the game shifts it right once before comparison. The useful non-negative authored range is therefore `0..63`. The second byte of each descriptor tail (`race+$0B/$17/$23`) has no consumer in the traced descriptor-selection, nearest-waypoint or lap-wrap paths and remains conservatively described as unconsumed/reserved.

Editor v0.113+ exposes the three human-facing minimum values and writes them explicitly to `route_settings.bin` (`IHRS` v1). WHDLoad `1.3 test 50` applies that sidecar for `circuit_10+`, then clears the adjacent reserved descriptor-tail byte.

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

The custom WHDLoad championship runtime preserves this distinction. Test 47 restores retail circuit IDs `0..9` into their own native race-record slots, while `circuit_10+` uses the disposable `$5902` staging record. In either case the selected live record receives:

```text
active race+$2A = playlist event index + 1
```

A later playlist event can therefore reuse the same physical circuit or custom circuit while still displaying its actual championship position. `race+$2A` is not the championship-end condition; completion is controlled by the playlist count and the native `$5E98` sentinel. See [[WHDLoad Runtime Overrides and Custom Track Loading]].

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

`race+$46.l` points to the generic twelve-byte BOB-bank loader descriptor for the small circuit preview used by the presentation path. Its fields are now resolved sufficiently for independent custom-circuit construction:

```text
preview+$00.l  runtime pointer to converted `$1C`-byte object array; zero before load
preview+$04.w  object/frame count = 1 for every circuit preview
preview+$06.l  pointer to +2.w of the preview resource-directory entry
preview+$0A.w  generic conversion flags = $0000 for every circuit preview
```

The loader at `$4432` follows `+$06`, loads/decompresses the raw preview, allocates `+$04 * $1C` bytes and writes the converted-object pointer back to `+$00`. The generic converter propagates the high byte of `+$0A` into object `+$1A.b`. Descriptor flag `$0200` is used by some non-preview banks to generate an auxiliary mask for source palette indices `4..7` and OR that mask into the fifth display bitplane, remapping those pixels to display indices `20..23`. All circuit previews use `$0000`, so they deliberately do not use that remap. See [[Race Presentation and Graphics Resources#Generic BOB-bank loader descriptor]] for the complete conversion path.

The referenced preview resources are `$0A02` bytes and contain one 78×51, five-plane BOB. WHDLoad test 49/50 now uses that settled generic structure directly: `circuit_10+` gets a private descriptor at `$95570` with `count=1`, `flags=0` and a pointer to the private preview resource entry at `$95558`. `race+$46.l` points at the private descriptor, so no retail preview descriptor is inherited.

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

`race+$50..+$5A` is one six-word table of **CPU/AI upgrade-selection weights/priorities**, not shop prices or upgrade quantities. The source-proven family order is:

| Race field | Candidate | Upgrade-state record | Upgrade family |
|---|---:|---:|---|
| `race+$50.w` | 0 | `+$74` | Turbos |
| `race+$52.w` | 1 | `+$8A` | Brakes |
| `race+$54.w` | 2 | `+$A0` | Tyres |
| `race+$56.w` | 3 | `+$B6` | Crew |
| `race+$58.w` | 4 | `+$CC` | MPG |
| `race+$5A.w` | 5 | `+$E2` | Engine |

The decisive chooser begins around runtime `$7DC2`. It loads the active race record from `A6+$3DD6` and evaluates candidate indices `0..5` in the order shown above. The upgrade-family identities are independently supported by the state-record consumers: `+$8A` affects braking/deceleration, `+$A0` feeds steering/handling, `+$B6` affects pit-service delay, `+$CC` is used by fuel-consumption/efficiency logic and `+$E2` contributes to speed setup. The remaining first state record `+$74` is therefore Turbos. The executable's six Gasoline Alley help records use the same order.

#### When the weights are used

These values belong to the **upcoming race**, not the race just completed. The event-transition routine around `$6508` advances `A6+$3DD6` by one `$82` race record before the following Gasoline Alley automatic-purchase pass. In practical terms:

```text
Race N finishes
    -> active race record advances to Race N+1
    -> Gasoline Alley CPU purchases use Race N+1 +$50..+$5A
    -> Race N+1 starts
```

The normal CPU-shopping path around `$748A/$74A0` applies the chooser separately to the CPU-controlled drivers. A selected upgrade is purchased immediately, its cost is deducted, and `$7DC2` is called again. This repeats until the chooser returns `7` (no further purchase). The shop's **CPU Choices** control for a human player also enters the same `$7DC2` chooser, so the same six upcoming-race values govern that automatic shopping request.

#### Deterministic score and eligibility

The chooser is deterministic rather than random. For each eligible family it computes:

```text
level = currentValue / perPurchaseIncrement
score = raceWeight * (11 - level)
```

`11` is tied to the upgrade-level scale: level `10` is the maximum. It has no relationship to the eleven-race championship. The separate eligibility helper rejects a family once its current level is already `10`. A level-9 family may still receive the final purchase which takes it to level 10; after that it is no longer selectable merely because its weight is high.

Affordability is also checked before a candidate can win. The six families are considered behind the shop's established cash gates (`30`, `40` and `50` for the three candidate pairs), and the actual selected upgrade cost is then deducted by the caller. A high preference therefore cannot force an upgrade which is no longer eligible or cannot be bought.

Among eligible candidates, the family with the **highest effective score** wins. A candidate replaces the current best only when its score is strictly greater, so equal effective scores favour the earlier checked family:

```text
Turbos -> Brakes -> Tyres -> Crew -> MPG -> Engine
```

A zero weight always produces a zero score and cannot beat the initial best score of zero. Consequently a profile such as:

```text
0 / 0 / 0 / 0 / 0 / 150
```

forces Engine purchases while Engine remains eligible and affordable. Once Engine can no longer be bought, all remaining scores are zero and automatic shopping stops rather than falling back to a zero-weight family.

This also explains the diminishing preference for a category which has already been upgraded. For example, a raw weight of `100` scores `1100` at level 0, `600` at level 5 and `200` at level 9. Changing a weight from `70` to `80` does **not** mean “10% more likely”; it raises that family's deterministic score by `10 * (11 - level)` and may cause it to overtake another candidate.

#### Retail values and authored range

| Event | Circuit | Turbos | Brakes | Tyres | Crew | MPG | Engine |
|---:|---|---:|---:|---:|---:|---:|---:|
| 1 | Illinois | 100 | 60 | 78 | 80 | 90 | 150 |
| 2 | Indianapolis | 70 | 50 | 68 | 40 | 80 | 150 |
| 3 | New Jersey | 100 | 60 | 78 | 80 | 90 | 150 |
| 4 | West Canada | 80 | 50 | 75 | 40 | 60 | 150 |
| 5 | South California | 80 | 50 | 68 | 40 | 70 | 150 |
| 6 | East Canada | 70 | 50 | 65 | 40 | 80 | 150 |
| 7 | Michigan | 80 | 50 | 68 | 40 | 70 | 150 |
| 8 | Colorado | 0 | 100 | 110 | 80 | 120 | 150 |
| 9 | North California | 0 | 100 | 110 | 80 | 120 | 150 |
| 10 | Kentucky | 70 | 50 | 65 | 40 | 80 | 150 |
| 11 | Indianapolis | 70 | 50 | 68 | 40 | 80 | 150 |

Retail uses an overall authored range of `0..150`, but there is no fixed value step: Tyres alone uses `65`, `68`, `75`, `78` and `110`. Engine is `150` in every retail event. Illinois/New Jersey share one profile, Colorado/North California share another conspicuous profile with Turbos deliberately suppressed to zero, and several other events use closely related `70/80`, `50`, `65/68`, `40`, `70/80`, `150` profiles. The table therefore behaves as a race-specific desired upgrade profile rather than a simple championship difficulty ramp.

The fields themselves are 16-bit words, so `255` is not an engine-imposed maximum. However the `MULU` score is subsequently compared as a signed word. To keep every possible level-0 score below `$8000`, the largest mathematically monotonic positive weight is:

```text
floor(32767 / 11) = 2978
```

Values above `2978` can cross the signed-word boundary for low upgrade levels and should not be treated as a safe increasing preference scale. For project authoring, **`0..255` is the recommended practical range**: it contains every retail value, preserves fine one-unit adjustment, remains safely below the comparison boundary at every level (`255 * 11 = 2805`), and provides considerably stronger bias than any retail profile. `0..150` remains the retail-authored range; `0..2978` is the wider mathematically safe range, not a recommended editor range.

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

From Editor v0.124 onward / WHDLoad `1.3 test 50`, `race+$6C.l` is explicit custom circuit data. The semantic editor control exposes the behaviour rather than raw hex:

```text
Y >= 0 -> Route A, Y < 0 -> Route B
Y >= 0 -> Route B, Y < 0 -> Route A
```

The current package appends this longword to `race_setup.bin`, making the modern format `$74` bytes. The editor retains `$68/$70` import compatibility for migration, but current exports store the choice explicitly.

The wider A/B/C topology and the fact that route letters are not equivalent to simple main/alternate/pit lanes are documented on [[Waypoint, AI and Car Behaviour]].

### Current authored custom `race_setup.bin`

The current editor exports the `$74` compact setup:

```text
+00..+01  race+$28.w laps
+02..+05  race+$5C/+5E flag X/Y
+06..+0F  race+$62/+66/+6A start data
+10..+67  four raw $16-byte pit records
+68..+69  race+$2C.w pit-pickup centre X
+6A..+6B  race+$2E.w pit-pickup top Y
+6C..+6D  race+$30.w pit-pickup half-width
+6E..+6F  race+$60.w Pit approach Y
+70..+73  race+$6C.l Route A/B starting-assignment polarity
```

WHDLoad `1.3 test 50` consumes the complete `$74` file for `circuit_10+`; the four Pitlane words and the Route A/B starting-assignment polarity are explicit runtime data. The same runtime also consumes the explicit A/B/C route guards from `route_settings.bin`.

CPU upgrade-choice weights are now separate explicit circuit data in six-byte `cpu_choices.bin`, with an optional per-playlist-event override. They are no longer merely a planned extension.

The user runtime-tested both `$6C` polarities on a custom circuit; changing the setting altered the initial Route A/B assignment/start behaviour and resolved the cars colliding in the start sequence. This confirms the authored field is active on the custom runtime path.

Other custom data currently remains owned by its dedicated files: routes by `waypoints.bin` plus `route_settings.bin`, physical track graphics by their four resource files, the miniature by `preview.bin`, regional-map/HUD presentation by `presentation.bin`, the display name by `name.bin`, and CPU choices by `cpu_choices.bin`. Package consolidation is tracked separately as a size/runtime simplification question.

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

## Pit-pickup region and activation

Pit entry is not a single invisible “teleport box”. The game uses a short sequence of checks which are now sufficiently understood for authoring.

### 1. Enter the pickup band

The race record defines a screen-space rectangle:

```text
race+$2C.w  pit-pickup centre X
race+$2E.w  pit-pickup top Y
race+$30.w  horizontal half-width
height       fixed by the game at 30 screen pixels
```

For the Y side, the game sets a live car-state flag while:

```text
pickup top <= car screen Y < pickup top + 30
```

For the X side, the approach path requires:

```text
abs(car screen X - pickup centre X) <= pickup half-width
```

The native `$A3C8 CMP.W race+$30,D0` followed at `$A3CC` by `BGT.S` excludes only a **greater** signed X separation. Equality is admitted into the CPU pit-approach branch, provided the independent request and Y-band flags also permit it. This is the approach rectangle, not final service commitment.

The live values used by these tests are:

```text
car+$216.w  projected/screen X
car+$218.w  projected/screen Y
car+$2DE    state flags; bit 1 records that the car is inside the vertical pickup band
car+$2EA.l  pointer to this car's selected $16-byte pit record
```

### 2. Approach the car's own pit box

Being inside the rectangle does not by itself commit the car to a service stop. When the game's existing pit-routing state is active, being inside the pickup region changes the steering target to:

```text
X = selected pit record service X, integer/high word
Y = race+$60.w Pit approach Y
```

`race+$60` is therefore permanently labelled **Pit approach Y**. A scan of direct displacement-based consumers found no second `+$60(A0)` race-record use.

In plain terms, the rectangle is the area where the game can acquire the pit approach; after acquisition it guides each car towards its own service X at a shared approach Y.

### 3. Slow and align before service commitment

Final pit commitment occurs later and has additional runtime checks. The relevant proved behaviour is:

- physical commitment requires the original live state/timer/alignment gates; an explicit Route C request is **not independently mandatory** for `$A9D2` commitment;
- the car must still have the vertical pickup-band state;
- a pit-entry timer/state must have reached the point where commitment is allowed;
- for human-controlled cars the original `$A9D2` branch accepts `car+$246.w <= $0100` (the following branch is `BGT.S`, i.e. strictly greater is rejected); generated/CPU mode (`car+$2DE` bit 0) bypasses this speed comparison;
- the car's integer world X must be within fewer than 3 units of its selected pit service X;
- only then is the committed/in-pit state bit set.

The `$0100` speed threshold, the fewer-than-3 service-X tolerance and the timer/state flags are **fixed engine behaviour**, not race-record values. They therefore do not need extra Pitlane controls in a circuit package.

This explains the earlier custom-track observation: a normal road which passes through an inherited retail pickup rectangle can acquire genuine pit steering, and slowing/alignment can then satisfy the later commitment checks. The fault is not necessarily a waypoint jump; it can be the invisible Pitlane controls being in the wrong place.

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

with the horizontal CPU-approach comparison using **inclusive** `<= half-width` (so X=82 and X=238 are admitted on Illinois when other flags permit).

### Custom circuit 14 diagnostic evidence

The current development `circuit_14` originated from an Illinois-based editor workspace during early development. Before the `$70` setup format its older `$68` package could not override the Illinois pit-pickup fields. The current editor exports those four values explicitly, together with `$6C`, and WHDLoad test 50 consumes them without assigning the custom circuit a retail runtime identity.

Several current custom Route-A branch records project inside the inherited Illinois region, including:

```text
A41  sequence 35  screen about (178,148)
A42  sequence  0  screen about (191,148)
A43  sequence 32  screen about (132,148)
A44  sequence 33  screen about (149,148)
A45  sequence 34  screen about (165,148)
```

This gives a direct technical explanation for the observed custom-track behaviour where a slowly moving car on the normal road can be treated as entering the pits: the normal road/branch is physically passing through the inherited invisible Illinois pit-pickup region.

## Original automatic pit commitment, service, exit and route recovery (Stage 3B)

The existing retail and custom pit-record layouts above are authoritative. This section adds the previously unintegrated **original execution code**, not a replacement for the pickup rectangle or a host implementation. Original instruction bytes, checksum evidence and the source-level research are retained in [[Stage 3B - Fuel Damage and Native Pit Service]] and [[Stage 3B - Original Race Effects and Event Tasks]]. **Pass 58 (`RC=0`) exercises selected pit/pickup-adjacent mechanics but has not demonstrated the complete original service and exit.**

### Approach, positional commitment and human/CPU mode

Original `$A3A2` routes generated CPU control to its pit steering target when the live request/pickup gates apply; the approach X band is inclusive. The human sampled-input path and the generated CPU path have different branch/control timing. `$A9D2..$AA1B` carries the actual commitment: when the original update/global gate permits, decrement `car+$2FA`, honour its cooldown and existing bit-2 committed state, test pickup Y-band `car+$2DE` bit 1, and require integer-world service-X distance strictly **less than 3**. The normal speed check is **`car+$246 <= $0100`** (source `CMPI.W #$0100,$0246(A5)` followed by `BGT.S`), while CPU-mode `car+$2DE` bit 0 bypasses it. When satisfied, the original routine sets `car+$2DE` bit 2. The request bit/Route C and actual positional commitment are **separate**; a valid pickup need not come from the P-key adapter.

The original Illinois centre/half-width are 160/78: screen X `81` is outside, `82` is accepted, `238` is accepted and `239` is outside. Its Y-band is `123 <= screenY <= 152`. These are original test boundaries, not extra editable circuit data fields.

### Native committed-car update and service release

The original `$A36E BSR.W $A53E` calls the committed-pit move/arrival routine. The original `$A372 BEQ.W $A4CA` may bypass servicing based on its returned condition codes. Otherwise `$A376 BSR.W $A640` enters native pit servicing and `$A37A BSR.W $A6D6` performs the release write, then continues `$A4CA`. Register and CCR effects of `$A53E` therefore matter; the standalone `HostAdvanceCommittedPitBox` is **not** interchangeable with this original call chain.

At `$A640`, the retail game creates pit-crew event task `$B1A8` through `$C790` (task size `$244`), sets `event+$232.l` to the owning car (`A5`), sets `player+$36=2`, restores the base engine speed cap from `car+$24A`, invokes `$A6A8` incremental service and `$A6E4` heading correction, and releases when the original service flags permit. The **fuel reserve** `car+$2E4.w` is refilled progressively toward `$7FFF`; **collision damage reserve** `car+$2D2.w` is independently repaired, with the original Crew (`player+$B6`) descriptor affecting the service. Native `$A6D6` clears committed bit 2 of `car+$2DE` and writes `car+$2FA=$00C8` (200). `$A6A2` can call `$A5F4`; its signed vertical impulse must not be mistaken for a host movement kick.

**Original pit release does not prove immediate unconditional A/B switching.** The game's Route C contains legitimate normal track and branch/rejoin records; inspect `car+$2EE` preference, `+$2F2` active descriptor and cadence-gated `+$2FC/+$300` nearest/steering target as separate steps. The accepted Pass 58 host still uses a second `P` release shortcut with cooldown `$0190`, and it must be replaced only alongside authentic native service and departure (not patched merely to appear closer). The relevant visual test must observe commitment, service start, fuel addition, repair, service completion, bit clear, route acquisition and physical departure independently.

### Positional/commitment test vectors — native source reference

```csv
test,centreX,halfwidth,projectedX,requested_bit7,yband_bit1,abs_dx,ordinary_route_bgt,approach_x_accepted
left_outside,160,78,81,1,1,79,1,0
left_equal,160,78,82,1,1,78,0,1
middle,160,78,160,1,1,0,0,1
right_equal,160,78,238,1,1,78,0,1
right_outside,160,78,239,1,1,79,1,0
no_request,160,78,160,0,1,0,not_reached,0
no_yband,160,78,160,1,0,0,not_reached,0
```

```csv
case,MPG_amount,command_car_plus_244_signed,speed_car_plus_246,fuel_before,expected_delta_for_this_call,fuel_after,note
delta10_mpg0_speed100,0,10,100,32767,55,32712,positive command; speed is NOT the multiplication operand
delta10_mpg0_speed700,0,10,700,32767,55,32712,"same delta, changed speed: exact same fuel decrement"
delta10_mpg1_speed100,1,10,100,32767,50,32717,retail amount 1 if supplied
delta5_mpg0_speed100,0,5,100,32767,27,32740,low word shift rounds 55/2 ->27
delta5_mpg1_speed100,1,5,100,32767,25,32742,5*10/2 = 25
delta0_mpg0_speed700,0,0,700,32767,0,32767,coasting zero positive command
brake13_mpg0_speed700,0,-13,700,32767,0,32767,negative delta: BMI bypass
```

The vectors are reference arithmetic/input cases; they have **not** themselves been accepted on Amiga. Source range addresses are runtime positions in the original main image, not final standalone load addresses.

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

WHDLoad test 50 copies the four pit records from the already-loaded `$95100` `race_setup.bin +$10` block into `$95000` and consumes the explicit race-level Pitlane controls at `+$68..+$6F`. The former second `race_setup.bin` load used only for pits was removed in test 48.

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

The normal selector is runtime `$AB24`, called from the main car update at `$A728`. It writes the selected frame to live car `+$21E.w` from heading byte `+$272.b` and projected Y `+$218.w`:

```text
frame = (((heading + 4) & $FF) >> 3) + 40
if projectedY >= $38: frame += 112
if projectedY >= $7E: frame += 112
```

Therefore the normal handler cannot select the `$38` relative ranges `0..39` or `72..111`; those are reserved for alternate car-representation/animation paths.

Colour order:

```text
0 red
1 grey/white
2 yellow
3 blue
```

The graphical descriptor/data format is documented in detail on [[Race Presentation and Graphics Resources]].

### Grass / gravel tyre-spray contact effect

The car also owns four small contact structures used by the surface/tyre path. These are treated as the four wheel/tyre contact points. Resource `$09` is selected from this processing when a tyre contact is on either slowdown surface:

```text
Surface 2  Slowdown A - Grass
Surface 3  Slowdown B - Gravel Trap
```

`$09` contains eight heading-dependent groups of seven frames. The effect is emitted periodically rather than on every update, producing the grass/gravel tyre spray seen when a car leaves the normal track surface. The graphics-bank details and heading selector are documented on [[Race Presentation and Graphics Resources]].

## Custom route descriptor handling

The native descriptor layout is documented in [Route descriptor sub-structure](#route-descriptor-sub-structure) above.

For `circuit_10+`, the custom runtime repoints the three descriptors in the disposable `$5902` staging record to compacted records in the `$94000` arena only after the complete IHWP file has decoded and relative links have validated. Optional packaged route overrides for built-in circuits operate on the selected retail circuit's own native record instead of modifying source route data.

WHDLoad test 50 applies `route_settings.bin`: all three descriptor lap-guard bytes are authored explicitly and the adjacent currently unconsumed tail bytes are cleared. `race+$6C.l` is also explicit via `$74` `race_setup.bin`, so no route-selection field is inherited from a retail structural record.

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
custom race length    2..20 laps
retail active record  selected circuit's native slot
custom active record  $5902..$5983 staging record, reused for circuit_10+
```

Retail mode remains the original eleven-event game. In CUSTOM2 playlist mode, retail events use their restored native records while `circuit_10+` clears and constructs the disposable `$5902` record from explicit custom data. No retail `$82` record is copied into the custom staging record.
