# Race Setup, Start Grid, Pits and Trackside Objects

This page documents the race-local data that controls the starting grid, pit/service positions, lap count and the trackside objects needed for the next circuit-editor implementation.

The important distinction for editing is that these items are **not all stored in the same coordinate form**:

- the four starting cars are derived from one per-circuit origin/orientation plus four fixed car-local offsets;
- the four pit slots are genuine per-circuit 22-byte records;
- the PIT-board attendant position is derived from one coordinate pair inside the appropriate pit record and projected through the normal world-to-screen routine;
- the flagman uses direct screen/object coordinates stored in the race record;
- the number of laps is a direct word in the race record;
- lap/checkpoint validity is separate and continues to come from waypoint progress values.

Do not model all of these as interchangeable four-point screen-coordinate tables.

## Race-record table

There are ten race records, one per circuit.

```text
decrunched main:  +$4902
runtime:           $5902
record size:       $82 bytes
record count:      10
```

The current circuit order is:

| Index | Circuit |
|---:|---|
| 0 | Illinois |
| 1 | Indianapolis |
| 2 | New Jersey |
| 3 | West Canada |
| 4 | South California |
| 5 | East Canada |
| 6 | Michigan |
| 7 | Colorado |
| 8 | North California |
| 9 | Kentucky |

Editor-relevant fields are:

| Race offset | Size | Meaning | Coordinate/data class |
|---:|---:|---|---|
| `+$00` | 12 | Route A descriptor | waypoint/path data |
| `+$0C` | 12 | Route B descriptor | waypoint/path data |
| `+$18` | 12 | Route C descriptor | waypoint/path data |
| `+$28` | word | race lap count | direct scalar |
| `+$2A` | word | 1-based race/circuit number | direct scalar |
| `+$32` | long | pointer to four pit-slot records | runtime pointer |
| `+$36` | long | resource-directory reference for circuit resource +0 | resource reference |
| `+$3A` | long | resource-directory reference for circuit resource +1 | resource reference |
| `+$3E` | long | resource-directory reference for circuit resource +2 | resource reference |
| `+$42` | long | resource-directory reference for circuit resource +3 | resource reference |
| `+$5C` | word | flagman screen/object X | direct screen/object coordinate |
| `+$5E` | word | flagman screen/object Y | direct screen/object coordinate |
| `+$62` | long | race/grid local X origin | 16.16 world/local |
| `+$66` | long | race/grid local Y origin | 16.16 world/local |
| `+$6A` | word | orientation/start-direction-related transform | control/orientation |

The four resource references at `+$36..+$42` are the circuit bitmap, foreground mask, surface map and recovery field. They are not pit or start-position records.

## Race lap count

`race+$28.w` is the number of laps for the event.

The race-screen setup code around main `+$65BC` / runtime `$75BC` reads `race+$2A.w` and `race+$28.w` while constructing the text:

```text
Race << ,<<  Laps
```

This is direct code proof that `+$28.w` is the race lap count.

Retail values are:

| Circuit | Laps |
|---|---:|
| Illinois | 8 |
| Indianapolis | 8 |
| New Jersey | 10 |
| West Canada | 10 |
| South California | 11 |
| East Canada | 10 |
| Michigan | 9 |
| Colorado | 10 |
| North California | 11 |
| Kentucky | 12 |

### Lap count is not the checkpoint system

The lap count controls how many completed laps make up the race.

Human lap validity and anti-shortcut behaviour remain based on the waypoint progress/checkpoint ordinal:

```text
progress = waypoint[2] & $7F
```

A valid forward lap transition is accepted when progress wraps from the high end of the route back to the beginning in the expected direction. There is no proved separate rectangular checkpoint table.

An editor must therefore continue to treat:

- **race lap count** (`race+$28.w`); and
- **waypoint progress/checkpoint order**

as two different pieces of race logic.

A stored per-circuit **best-lap/record time** has not yet been proved. Do not expose an invented "lap record time" field merely because the HUD digit graphics are known.

## Starting grid

The game does **not** store four independent per-circuit starting positions.

Instead, each race record supplies one local origin/orientation and the four cars start at fixed offsets relative to that origin.

### Per-circuit fields

```text
race+$62.l   local/world X origin, 16.16
race+$66.l   local/world Y origin, 16.16
race+$6A.w   orientation/start-direction-related control
```

`+$6A` is observed as `$0000` or `$8000` in the retail race records. Its sign affects the X transformation. Although its two states correlate strongly with circuit direction, preserve it as an orientation/start-direction field rather than reducing every use to a generic "clockwise flag".

### Fixed four-car offsets

The initial car-local offsets are:

| Slot | Driver | Local X | Local Y | Stored X | Stored Y |
|---:|---|---:|---:|---:|---:|
| 0 | HAM | -5.000 | -2.125 | `$FFFB0000` | `$FFFDE000` |
| 1 | NOZ | -5.000 | +2.125 | `$FFFB0000` | `$00022000` |
| 2 | CPU | -13.000 | +2.125 | `$FFF30000` | `$00022000` |
| 3 | LIZ | -13.000 | -2.125 | `$FFF30000` | `$FFFDE000` |

These values are 16.16 fixed-point coordinates.

### Runtime transformation

Before normal race processing, the game transforms the car-local start values approximately as:

```text
x = carLocalX

if race.orientation is negative:
    x = -x

worldX = race.originX + x
worldY = race.originY + carLocalY
```

In terms of the known state fields:

```text
car+$68.l   fixed local X
car+$6C.l   fixed local Y

race+$62.l  X origin
race+$66.l  Y origin
race+$6A.w  orientation transform
```

The resulting world/local position can be passed through the established projection at runtime `$B082` / main `+$A082` to obtain its position on the 320-pixel circuit display.

### Editor implication

A "Start Grid" editor should therefore edit the **shared race origin/orientation**, while showing all four derived car positions live.

Dragging one car independently and silently storing four new positions would not represent the original format.

A useful implementation is:

1. show all four cars using graphics ripped from resource `$38`;
2. allow the grid origin to be dragged;
3. preserve the four fixed local offsets;
4. show the effect of the orientation field;
5. project the four derived positions with the same `$B082` routine already used by the editor.

If an independent four-car grid becomes desirable for a future extended engine format, that should be a deliberate extension rather than a claim about the retail data.

## Pit/service records

`race+$32.l` points to a per-circuit block containing exactly four pit-slot records.

```text
record size:     $16 bytes = 22 bytes
records:         4
block size:      $58 bytes
record order:    HAM, NOZ, CPU, LIZ
```

The ten retail race records point at contiguous `$58`-byte blocks in the main image/runtime data.

### Pit-record layout

| Pit offset | Size | Proven use / safest description |
|---:|---:|---|
| `+$00` | long | primary movement/approach target X, 16.16 |
| `+$04` | long | primary movement/approach target Y, 16.16 |
| `+$08` | long | second world/local X coordinate, 16.16; used for PIT-board attendant placement |
| `+$0C` | long | second world/local Y coordinate, 16.16; used for PIT-board attendant placement |
| `+$10` | word | direct service/object display X |
| `+$12` | word | direct service/object display Y |
| `+$14` | word | pit animation/display selector; retail values observed as 0/1 |

The record deliberately contains more than one coordinate pair because different parts of pit behaviour consume them differently.

Do not collapse `+$00/+04`, `+$08/+0C` and `+$10/+12` into one friendly "pit position". The editor should preserve each pair separately until every consumer is completely named.

### Runtime/service behaviour

Route C is the CPU service/reference route. When the AI decides that service is required, the route-selection logic can switch to the third route descriptor.

Pit entry is not simply "touch the pit lane". The human player's pit state also checks speed; the known threshold is around `$0100` in the game's speed representation before the actual service state is entered.

The per-car pit record remains separate from the Route C waypoint data.

## PIT-board attendants / pit-board markers

Resource `$08` is the established **PIT-board attendant** graphics bank.

```text
resource:        $08
frames:          64
format:          standard headered race-object BOB bank
runtime graphics descriptor: $427C
main descriptor: +$327C
```

The placement path is code-proven.

For a given car, the game takes the assigned pit record:

```text
pit+$08.l   world/local X
pit+$0C.l   world/local Y
```

and calls the normal world/local-to-screen projection at `$B082`.

The projected result becomes the race object's display X/Y, and the object is assigned the `$08` graphics descriptor.

Therefore:

> **The PIT-board visual marker is a graphical representation of pit-record `+$08/+0C`, not a separate independent screen-coordinate table.**

### Editor implication

When the user drags the PIT-board marker:

1. update the corresponding pit record `+$08/+0C` world/local coordinates;
2. project them using `$B082` for display;
3. render an appropriate `$08` frame ripped from the loaded `Disk.1`.

Do not write the projected screen coordinates back over the 16.16 world/local fields.

The exact runtime frame-selection rules within the 64-frame bank can be retained separately from the position editor. A stable representative frame is sufficient for the first position-editing implementation if the complete animation selector is not yet exposed.

## Flagman

Resource `$0F` is the established flagman/starting-gun graphics bank.

```text
resource:        $0F
frames:          36
format:          standard headered race-object BOB bank
runtime graphics descriptor: $439C
main descriptor: +$339C
```

The race-object initialisation code around main `+$A100` / runtime `$B100` copies:

```text
race+$5C.w -> object X
race+$5E.w -> object Y
```

and assigns the `$0F` graphics descriptor.

These are therefore **direct screen/object coordinates**. They are not passed through `$B082`.

Retail positions are:

| Circuit | Flagman X | Flagman Y |
|---|---:|---:|
| Illinois | 201 | 176 |
| Indianapolis | 175 | 172 |
| New Jersey | 195 | 88 |
| West Canada | 191 | 102 |
| South California | 83 | 201 |
| East Canada | 269 | 119 |
| Michigan | 215 | 209 |
| Colorado | 49 | 174 |
| North California | 159 | 199 |
| Kentucky | 165 | 122 |

### Editor implication

The flagman can be a direct draggable object on the circuit.

Dragging it should write the resulting screen/object X/Y directly to:

```text
race+$5C.w
race+$5E.w
```

No world-coordinate inverse projection is required.

Use resource `$0F`, decoded from `Disk.1` at load time, for the visual marker. The externally supplied `FlagMan.iff` was useful as renderer proof but must not become a required editor asset.

## Coordinate classes the editor must keep distinct

The next editor pass should explicitly keep these coordinate types separate:

| Object/data | Stored representation | Display conversion |
|---|---|---|
| Start grid origin | 16.16 world/local | derive four car offsets, then `$B082` |
| Pit `+$00/+04` | 16.16 world/local | use according to pit/service consumer |
| Pit `+$08/+0C` | 16.16 world/local | `$B082`; drives PIT-board marker |
| Pit `+$10/+12` | direct object/service words | direct consumer; do not merge with projected pair |
| Flagman `+$5C/+5E` | direct screen/object words | none |
| Lap count `+$28` | word scalar | none |
| Waypoint X/Y | complemented six-byte route records | existing waypoint projection path |

This distinction should be represented in the editor model as data types, not merely as different marker colours.

## Writing edits back

All of the fields on this page are stored in the decrunched main image rather than inside the four per-circuit compressed graphics/mask resources.

The current editor already supports exporting a complete modified decrunched main image. The next implementation should write changes into that same editable main buffer:

- race lap count;
- race grid origin/orientation;
- pit records;
- flagman coordinates.

PIT-board marker position follows the pit-record edit automatically because it is derived from pit `+$08/+0C`.

Retail ADF recompression/repacking remains a separate later task.

## Graphics policy for the editor

The editor should not ship ripped commercial PNG assets.

On loading the user's original `Disk.1`, it should:

1. decompress the required resources in-browser;
2. decode the required race-object graphics;
3. create transient canvas/image data for the editor;
4. use those images to represent the editable race objects.

For this implementation the relevant banks are:

```text
$08   PIT-board attendants
$0F   flagman
$38   normal racing cars / car-state graphics
$15   alphanumeric/HUD glyph bank if native lap-count text is desired
```

The `$38` car bank has a special decoder described on **Race Graphics and Object Banks**; it is not a normal headered BOB bank.

## Implementation boundary for the next editor pass

The following can now be implemented without inventing data semantics:

- editable race lap count from `race+$28.w`;
- editable shared start-grid origin/orientation, with the four resulting car positions displayed;
- editable four 22-byte pit records;
- draggable PIT-board markers tied to pit `+$08/+0C`;
- draggable flagman at race `+$5C/+5E`;
- graphics for cars, PIT-board attendants and flagman ripped from `Disk.1` on load.

A stored best-lap/record-time field is **not** yet part of this safe implementation boundary.
