# Track Data and Runtime Setup

## Physical templates

| ID | Circuit | Direction |
|---:|---|---|
| 1 | Illinois | Anticlockwise |
| 2 | New Jersey | Anticlockwise |
| 3 | West Canada | Clockwise |
| 4 | South California | Clockwise |
| 5 | East Canada | Clockwise |
| 6 | Indianapolis | Anticlockwise |
| 7 | Michigan | Anticlockwise |
| 8 | Colorado | Clockwise |
| 9 | North California | Anticlockwise |
| 10 | Kentucky | Clockwise |

Event 11 reuses Indianapolis.

Native championship records start at `A6+$5902`, advance by `$82`, and use the established `$5E98` sentinel/end area. Active race pointer: `A6+$3DD6`.

## Track resources

Canonical base IDs:

```text
39 3D 41 45 49 4D 5A 5E 62 66
```

Each physical template has:

- `+0`: 320×256 5-plane background;
- `+1`: foreground/occlusion bitmap, normally `$2800` bytes;
- `+2`: `$1180` packed 2bpp surface map = 160×112 logical cells;
- `+3`: `$0460` recovery-heading field = 40×28 bytes.

`+2` cells cover 2×2 gameplay pixels. `+3` supplies the proved recovery/collision heading value per 8×8 gameplay cell.

## Compact race setup

The package `race_setup.bin` is `$68` bytes and carries selected race data including:

```text
race+$28          laps
race+$5C/+5E      flag position
race+$62/+66/+6A  start/grid origin/orientation
race+$32          four pit slots, $58 bytes total
```

## Regional maps

Runtime replacement is proved through resource `$16`, frame payload at `+$177C`, size `$093A`. Test 5 proved selecting Europe/map ID 4 displayed Europe in game.

## Lap range

Retail live states immediately above lap 12 are special states. Custom mode relocates those states and test 22 defines the supported complete range as:

```text
1–19  numeric current lap
20    final lap shown as F
```

Do not advertise 21–99 as gameplay-supported merely because the total-lap BOB can render two digits.
