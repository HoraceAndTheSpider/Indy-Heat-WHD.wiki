# Race, Car and Pit Runtime Structures

## Race record

Native record size: `$82`.

Important established fields:

```text
A6+$3DD6         active race pointer
race+$00/$0C/$18 waypoint descriptors A/B/C
race+$24/+26     current-lap tower origin
race+$28         total laps
race+$2A         event/race ordinal
race+$32         pit-slot pointer
race+$36         structural track/resource relationship
race+$46         preview/minimap descriptor
race+$4A/+4C/+4E regional marker data
race+$5C/+5E     flag-man position
race+$62/+66/+6A start/grid data
```

## Pit/service data

Four pit records occupy `$58` bytes in the compact package. AI service selection is influenced by fuel-like and damage/condition-like state. Human pit servicing also has a speed gate; simply entering pit geometry is not sufficient.

## Retail and custom lap states

Retail gameplay uses values immediately above the 12-lap range as states:

```text
13  finished/terminal
14  secondary reserved state
```

Custom mode relocates these to `100` and `101`. Test 22 retains this model and supports a 20-lap race.

## Average MPH — resolved

The game contains the literal help text:

```text
MPH is average speed
```

It is **not** final race time divided by laps.

During a race, the speed-stat path maintains:

```text
+$3C.l  accumulator
+$40.w  sample count
```

The update path adds the sampled quantity to `+$3C` and increments `+$40`.

At race completion, runtime code around `$A324–$A330` performs:

```asm
D1 = stat+$40
D0 = stat+$3C
DIVU D1,D0
stat+$42 = D0
stat+$44 += D0
```

Therefore:

- `+$42` is the calculated **per-race average**;
- `+$44` is a running sum of race averages.

At championship completion, code around `$8EC4–$8ECC` does:

```asm
D0 = stat+$44
DIVU #11,D0
```

which matches the 11-race championship.

### Persistence

No 11-entry array/history of individual race MPH values has been found.

The proved model is:

1. collect speed samples during the race;
2. calculate one race average;
3. add it to the championship running total;
4. later calculate championship average as total / 11.

The most recent race average exists in the runtime statistics state, but individual historical race averages are not evidenced as separately saved values.

### Effect of custom laps

Test 22 does not patch the MPH accumulator, sample count, race-average division or championship-average division. There is no code evidence that the 20-lap implementation breaks Average MPH; a longer race simply supplies more normal samples before the same average calculation.
