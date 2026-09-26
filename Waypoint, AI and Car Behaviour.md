# Waypoint, AI and Car Behaviour

Updated: 26 September 2026

This page is the canonical route/waypoint data reference. The six-byte encoding, explicit link topology and progress/sequence behaviour are settled findings and should not be re-researched without contradictory runtime or source evidence.

## Six-byte waypoint record

Stored bytes are complemented:

```text
runtime byte = stored byte XOR $FF
```

Decoded runtime record:

```text
+0.w  signed X
+2.b  low 7 bits = progress/sequence
      high bit   = separate proved AI Turbo marker
+3.b  signed Y
+4.w  signed Link Delta
```

Equivalent encoding view:

```text
runtime: [ Xhi  Xlo  progress  Y  linkHi  linkLo ]
stored:  [~Xhi ~Xlo ~progress ~Y ~linkHi ~linkLo]
```

or by field:

```text
X        NOT.W
progress NOT.B
Y        NOT.B
link     NOT.W
```

The Link Delta is the explicit signed displacement from the current record's runtime address to the next node:

```text
nextRuntimeAddress = currentRuntimeAddress + linkDelta
```

Physical `+6` succession is therefore **not** equivalent to the route link. Branches and backward links are genuine topology.

## Route descriptors and boundary records

Each race has three route descriptors. The descriptor start/end arithmetic defines the ordinary six-byte records plus an explicit boundary record at the descriptor end.

The parsed structure is therefore represented as:

```text
points[]       ordinary editable records
boundaryPoint  explicit record at descriptor end
```

The boundary record is not silently treated as another ordinary point. Retail descriptor ends can alias the next descriptor start, so ordinary records take address-resolution precedence where those addresses overlap.

Test-34 custom routes do **not** require the retail A/B or B/C shared-boundary alias: each authored route retains its own point 0 and explicit boundary in the custom route arena.

## The three route sets are not three simple standalone lanes

Older project shorthand described:

- Route A as the principal AI route;
- Route B as an alternate normal AI route;
- Route C as the service/pit route.

That wording is too simple and should not be used as a structural rule.

Retail inspection now confirms that **all three route sets contain ordinary lap-chain records plus appended branch/rejoin records**. These appended records can carry repeated sequence values and non-linear/backward links. Pit-related topology is therefore represented through the waypoint graph/branches rather than by treating Route C as one complete standalone pitlane.

Route A/B/C remain useful identities because the game has three descriptors and route-local data, and Route C has clear service/pit relevance. However:

```text
Route C != "all pitlane points"
Route A/B != "main circuit only"
```

When diagnosing pit entry, lap progression or route switching, inspect the actual link graph and progress values within the active route set rather than assuming physical record order or route letter alone defines the lane.

Stock route-count fingerprints remain:

| Circuit | A | B | C |
|---|---:|---:|---:|
| Illinois | 46 | 46 | 45 |
| New Jersey | 55 | 61 | 49 |
| West Canada | 56 | 67 | 47 |
| South California | 63 | 67 | 66 |
| East Canada | 76 | 77 | 53 |
| Indianapolis | 68 | 70 | 54 |
| Michigan | 71 | 77 | 71 |
| Colorado | 77 | 73 | 71 |
| North California | 49 | 46 | 42 |
| Kentucky | 82 | 80 | 77 |

Current WHDLoad test 47 still uses these fingerprints only as a legacy fallback when a `circuit_10+` package lacks `template.bin`. Current editor packages normally carry `template.bin`. This structural-host mechanism is now considered temporary implementation scaffolding: the planned no-inheritance pass removes the requirement for a custom circuit to identify any retail parent/template.

## Progress/sequence values

The low seven bits of `+2.b` are gameplay progress/sequence data, not display-only point numbers.

Retail routes contain:

- duplicated sequence values;
- route-local gaps;
- appended branch/rejoin runs;
- values that align approximately across A/B/C rather than simply matching physical record indices.

Consequently, “cleaning” route data must not blindly renumber every physical point.

The retail data shows that sequence gaps can be meaningful across routes: a sequence ordinal should not be assumed redundant merely because one route does not use it. Independent per-route compaction remains a runtime-test item on [[Further Investigation]].

## AI Turbo marker

The high bit of `+2.b` is a separate proved **AI Turbo** marker used by the AI path. It is route-specific data.

## Human lap validation

Human lap counting is waypoint/progress based. It is not triggered by crossing the displayed flag position, the start-grid origin or the newly discovered pit-pickup rectangle.

The core runtime path around `$A494..$A4C8` does the following:

```text
car+$2FC.l -> current waypoint record
current progress = waypoint+$2.b & $7F
previous progress = car+$316.b
car+$316.b = current progress
```

The helper around `$A4CC..$A4E6` treats a new progress value in the low wrap range as a possible lap transition:

```text
new progress < 4
```

It then applies a route-specific safety setting before accepting the forward wrap. `car+$2F2` is the currently active `$0C`-byte race route descriptor, so its `+$0A.b` is exactly:

```text
Route A = race+$0A.b
Route B = race+$16.b
Route C = race+$22.b
```

The game arithmetic-shifts that byte right once and compares the previous sequence against the result. In plain terms the setting means:

> Only count a return to sequence 0–3 as a lap if the car had previously reached at least this sequence.

For example, with a minimum previous sequence of `30`:

```text
12 -> 2   not a lap
35 -> 2   can be a lap
```

All 33 retail route descriptors store zero, so the stock game normally accepts the low-range transition without an additional late-sequence minimum. The stored descriptor byte is twice the displayed setting; a human-facing value of `30` is stored as `$3C`. The useful authored range is `0..63`.

Sequence `0` is not uniquely required. The lap helper recognises any new sequence `0`, `1`, `2` or `3`. A route with no `0..3` value at all will therefore not generate a normal lap wrap, and the minimum-previous-sequence setting cannot substitute for that missing low-range value.

A valid forward wrap increments:

```text
car+$318.w
```

The same helper is then used with the old/new values exchanged so a valid reverse wrap can reject/decrement progress rather than granting a lap.

Therefore a working start/finish topology must provide a coherent **late-sequence -> 0/1/2/3** transition through every branch the human car can actually follow.

This is especially important around pit branches. A branch can physically cross the same area as the main circuit yet behave differently for lap counting if its sequence history reaches the low values through a different link/progress path.

Editor v0.113 exposes this per route as **Minimum previous sequence for lap**. `0` preserves retail behaviour. The editor persists the three values explicitly in `route_settings.bin`. WHDLoad `1.3 test 47` now requires and applies that sidecar for `circuit_10+`; the three descriptor guard bytes no longer inherit from a retail structural host.

### Pit-pickup region is separate

A rectangular positional test does now exist in the race code, but it is for pit pickup:

```text
race+$2C/+2E/+30
```

It must not be confused with a start/finish checkpoint. See [[Race, Car and Pit Runtime Structures]].

## Custom circuit 14 relevance

The current `circuit_14` retains Illinois route shape and many sequence/link semantics but has moved physical waypoint coordinates.

Its earlier development packages used Illinois-derived Pitlane values, and that pickup rectangle overlapped several appended Route-A/B/C records near the low/high sequence transition. This made two previously confusing symptoms compatible rather than contradictory:

1. the main road could activate genuine pit behaviour because it lay inside that race-level pit region;
2. lap counting could differ between the normal-road and pit branch because the human lap state follows the actual waypoint link/progress sequence traversed.

Current `$70` package exports carry the Pitlane values explicitly and test 47 consumes them; this is therefore historical evidence about the geometry/value choice, not a current runtime inheritance requirement.

The successful CPU lap count does not prove the human branch is correct: AI route/state selection can follow a different graph path from the human car.

## Relocation history: tests 16, 17 and the test-34 resolution

This history is retained because it explains why earlier conclusions must not be reapplied out of context.

### Test 16 — failed private relocation

The user's edited `circuit_12` retained Illinois topology `46/46/45`. Modest coordinate edits around sequence 10–20 were structurally valid.

Test 16 relocated waypoint/pit structures into slave-local storage. Cars immediately drove incorrectly and laps could not validate.

That experiment proved that simply copying records to arbitrary private storage without reproducing the game's full descriptor/link/runtime contract was unsafe.

### Test 17 — original-address proof

Test 17 wrote the package's stored/complemented records into the **original Illinois waypoint addresses**. Runtime behaviour then worked correctly.

This proved the package stored-byte encoding was valid and isolated the test-16 relocation implementation as the fault.

### Test 34 — current custom route arena

The current architecture no longer depends on patching every custom route back into the original retail spans.

Test 34:

```text
loads IHWP at $94000
validates and decodes complemented records
compacts/rebuilds the route runtime layout
rebuilds relative links
repoints the three active route descriptors
retains each route's own point 0 and boundary
applies the three authored lap guards from mandatory `route_settings.bin` for `circuit_10+`
clears the adjacent currently unconsumed descriptor-tail bytes rather than inheriting them
```

This is the current custom-route model. Therefore the old statement “arbitrary waypoint relocation is impossible” is too broad; the actual lesson is that relocation must reproduce the complete runtime descriptor/link semantics.

One race-level route-selection field remains inherited in test 47: `race+$6C.l`, the Route A/B Y-sign polarity selector. It is not part of the three route descriptors themselves. Its meaning is settled on [[Race, Car and Pit Runtime Structures#Route A/B Y-sign polarity selector]] and it is scheduled to become explicit custom package data in the next no-inheritance pass.

## Normal driving direction versus Recovery direction

The `+3` track resource is a 40×28 recovery/collision heading field. It is **not** the normal `$38` racing-car rotation source.

Normal car presentation uses the vehicle/driving heading, quantised through the established 32-step `$38` formula, with perspective selected from projected screen Y. See [[Race Presentation and Graphics Resources]].
