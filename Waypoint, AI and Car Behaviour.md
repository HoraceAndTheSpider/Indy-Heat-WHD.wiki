# Waypoint, AI and Car Behaviour

This page records the established waypoint/path model and the current editor interpretation.

## Three descriptors per race

The first `$24` bytes of each race descriptor contain:

```text
Route A = race +$00
Route B = race +$0C
Route C = race +$18
```

### Route A

Normal AI racing line.

### Route B

Alternative normal AI racing line.

Game code can change between A and B during ordinary AI racing.

The exact relationship to traffic, overtaking, avoidance or AI skill remains unresolved.

### Route C

CPU service/pit behaviour is proven to select the third route descriptor.

However, the complete purpose of Route C is not established.

Observed geometry shows it often acts as a central/reference path, while around pit-entry areas it can diverge and converge in ways compatible with both service routing and logical progress checking.

For this reason the editor calls it:

```text
Route C — reference/service
```

until its human-progress role is traced directly.

## Six-byte record

Each route uses six-byte records.

### Stored form

```text
stored byte = decoded byte XOR $FF
```

### Decoded/runtime form

```text
+0.w  signed circuit-local X
+2.b  logical sequence/progress + independent high bit
+3.b  signed circuit-local Y
+4.w  signed relative byte displacement
```

## Illinois example

Stored first Route A record:

```text
00 3E FF 1C FF F9
```

Decoded:

```text
FF C1 00 E3 00 06
```

Meaning:

```text
X        = -63
Sequence = 0
Y        = -29
Link     = +6 bytes
```

## Physical waypoint identity

A physical waypoint is one six-byte record.

The editor labels these independently within each descriptor:

```text
A00 A01 A02 ...
B00 B01 B02 ...
C00 C01 C02 ...
```

This identity reflects the record itself.

It is **not** the lap/checkpoint sequence.

## Logical Sequence

Normal game code uses:

```text
sequence = point[2] & $7F
```

The editor previously called this progress/checkpoint ordinal; **Sequence** is now the normal UI term.

The high bit:

```text
point[2] & $80
```

is separate metadata and remains unnamed.

## Duplicate sequence values

Multiple physical records can legitimately share one Sequence value.

For example, geometrically separate points around route alternatives or pit entry may all represent the same logical race-progress step.

Therefore:

```text
physical record count != logical lap-sequence length
```

and:

```text
record storage order != logical Sequence
```

The game finds nearby physical points and derives race progress from the Sequence value stored in those points.

## Sequence Groups overlay

Editor v0.11 can display a yellow Sequence Groups layer.

It joins geographically related visible waypoints that share a Sequence value.

The purpose is to show:

```text
different physical locations
        ↓
same logical progress step
```

These yellow lines are **not encoded game route links**.

They should never be confused with the `+4.w` topology.

## Relative Link

At runtime the AI consumes `+4.w` directly:

```asm
ADDA.W 4(A0),A0
```

Thus:

```text
target = current_record_address + signed_link
```

Live Illinois evidence:

```text
record $1F96
link   $0006
target $1F9C
```

Examples observed:

```text
$0006 = +6 bytes   = +1 record
$FF3A = -198 bytes = -33 records
$0036 = +54 bytes  = +9 records
$0018 = +24 bytes  = +4 records
$FFE8 = -24 bytes  = -4 records
```

This is genuine graph/topology information.

A route link is not necessarily a literal straight driving segment. It may act as a look-ahead or branch target.

## Route-local display

Editor v0.11 resolves displayed Route Links against the originating A/B/C descriptor.

This prevents ambiguous descriptor-boundary aliases from being rendered as accidental A↔B↔C links.

This is currently an **editor presentation safeguard**.

Whether the retail engine ever intentionally allows a valid `+4.w` target to cross a descriptor boundary remains an open research question and should be checked before route resizing/compiler work.

## Nearest-waypoint search

Runtime `$B0C0`:

- reads a descriptor start pointer;
- examines physical six-byte records;
- compares waypoint X/Y to the car's circuit-local coordinates;
- advances in six-byte strides;
- returns the selected physical record pointer.

Subsequent AI logic then follows the record's relative Link.

This is why physical waypoint storage and logical Sequence can be independent.

## Human lap/checkpoint validation

Human-controlled cars also undergo nearest-waypoint/progress processing even though they do not use AI steering in the normal way.

The game's lap logic uses Sequence.

A normal forward wrap is approximately:

```text
new sequence < 4
AND
old sequence >= half of route maximum
```

Opposite-direction wraps can reject/reduce progress.

No separate rectangular checkpoint table or checkpoint bitmap has been established.

Sequence is therefore gameplay-critical and not cosmetic editor metadata.

## Physical route sizes

Physical record counts vary substantially:

| Circuit | A | B | C |
|---|---:|---:|---:|
| Illinois | 46 | 46 | 45 |
| Indianapolis | 55 | 61 | 49 |
| New Jersey | 56 | 67 | 47 |
| West Canada | 63 | 67 | 66 |
| South California | 76 | 77 | 53 |
| East Canada | 68 | 70 | 54 |
| Michigan | 71 | 77 | 71 |
| Colorado | 77 | 73 | 71 |
| North California | 49 | 46 | 42 |
| Kentucky | 82 | 80 | 77 |

Therefore a new physical point must **not** automatically require companion points on the other two routes.

Illinois's observed logical sequence of approximately `0–33` is not evidence for only 34 physical waypoints; many physical records share logical sequence values.

Whether every retail A/B/C descriptor shares the same complete sequence range must still be catalogued before the editor enforces that as a hard invariant.

## Descriptor ranges

| Circuit | Route | Start | End | Count |
|---|---|---:|---:|---:|
| Illinois | A | `$1F96` | `$20AA` | 46 |
| Illinois | B | `$20AA` | `$21BE` | 46 |
| Illinois | C | `$21BE` | `$22CC` | 45 |
| Indianapolis | A | `$3946` | `$3A90` | 55 |
| Indianapolis | B | `$3A90` | `$3BFE` | 61 |
| Indianapolis | C | `$3BFE` | `$3D24` | 49 |
| New Jersey | A | `$22CC` | `$241C` | 56 |
| New Jersey | B | `$241C` | `$25AE` | 67 |
| New Jersey | C | `$25AE` | `$26C8` | 47 |
| West Canada | A | `$1108` | `$1282` | 63 |
| West Canada | B | `$1282` | `$1414` | 67 |
| West Canada | C | `$1414` | `$15A0` | 66 |
| South California | A | `$15A0` | `$1768` | 76 |
| South California | B | `$1768` | `$1936` | 77 |
| South California | C | `$1936` | `$1A74` | 53 |
| East Canada | A | `$26C8` | `$2860` | 68 |
| East Canada | B | `$2860` | `$2A04` | 70 |
| East Canada | C | `$2A04` | `$2B48` | 54 |
| Michigan | A | `$1A74` | `$1C1E` | 71 |
| Michigan | B | `$1C1E` | `$1DEC` | 77 |
| Michigan | C | `$1DEC` | `$1F96` | 71 |
| Colorado | A | `$3418` | `$35E6` | 77 |
| Colorado | B | `$35E6` | `$379C` | 73 |
| Colorado | C | `$379C` | `$3946` | 71 |
| North California | A | `$30E2` | `$3208` | 49 |
| North California | B | `$3208` | `$331C` | 46 |
| North California | C | `$331C` | `$3418` | 42 |
| Kentucky | A | `$2B48` | `$2D34` | 82 |
| Kentucky | B | `$2D34` | `$2F14` | 80 |
| Kentucky | C | `$2F14` | `$30E2` | 77 |

For each normal descriptor:

```text
end - start == count * 6
```

The exact `DBF` count/end ownership issue remains unresolved.

## Route A/B behaviour

A and B form alternative normal AI paths.

Their geometric separation could contribute to different racing behaviour, but there is currently no proof of a simple relationship such as:

```text
A = easy
B = hard
```

Do not expose AI-skill labels in the editor until code proves them.

## Pit/service behaviour

CPU service logic explicitly uses Route C.

Four pit/service-slot records also exist per circuit, approximately 22 bytes each.

They include local/world service targets and direct screen/service-position information.

For the human player, simply crossing pit geometry does not enter service. A speed condition around `$0100` is also involved.

CPU service demand is influenced by at least:

- a fuel-like value initialised around `$7FFF`;
- a condition/damage-like value initialised around `$0200`.

## Circuit direction

| Circuit | Direction |
|---|---|
| Illinois | Anticlockwise |
| Indianapolis | Anticlockwise |
| New Jersey | Anticlockwise |
| West Canada | Clockwise |
| South California | Clockwise |
| East Canada | Clockwise |
| Michigan | Anticlockwise |
| Colorado | Clockwise |
| North California | Anticlockwise |
| Kentucky | Clockwise |

This agrees with the observed race-orientation states, but the actual `+$6A` field should remain preserved rather than replaced by a derived clockwise flag.

## Current editor logical model

For each ordinary waypoint:

```text
storedBytes[6]
runtimeAddress
route
physicalIndex

x
sequenceByte
sequence = sequenceByte & $7F
sequenceFlag = sequenceByte & $80

y
link
linkTarget
```

The editor:

1. reads stored bytes;
2. complements them;
3. edits decoded logical fields;
4. validates them;
5. complements them again on write/export.

## Current validation

v0.11 can validate or warn about:

```text
XOR encode/decode round trip
link alignment to six-byte boundaries
route-local displayed link resolution
sequence 0..127
separate preservation of bit 7
sequence gaps
different A/B/C sequence ranges
descriptor boundaries/special records
```

Different physical route counts are valid.

Sequence-range differences remain warnings until the retail invariants are fully catalogued.
