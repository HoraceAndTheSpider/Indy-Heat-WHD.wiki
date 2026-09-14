# Race, Car and Pit Runtime Structures

This page is the canonical offset-level reference for the principal race and car data blocks used by the Amiga version of **Indy Heat**. It is intentionally more explicit than the behavioural pages: unknown fields are retained in-place rather than omitted, so later reverse-engineering can refine the same structure without losing the surrounding layout.

For behaviour, route choice and waypoint semantics see [[Waypoint, AI and Car Behaviour]]. For circuit resources and projection see [[Track Data and Runtime Setup]].

## Evidence convention

- **Code-proven** — directly demonstrated by 68000 reads/writes and data flow.
- **Data-derived** — structure/value pattern is demonstrated across retail records but exact gameplay meaning is not yet fully traced.
- **Strong inference** — code context and/or geometry strongly constrain the meaning, but one semantic detail remains unresolved.
- **Unknown** — location/size is known but a stable semantic name has not yet been earned.

## Race/event record

The retail race table begins at:

```text
main image   $4902
runtime      $5902
record size  $82 bytes
records      11
```

There are ten unique circuits, with Indianapolis used for both the ordinary and final Indianapolis events.

### Complete `$82` layout

| Offset | Size | Status | Meaning |
|---|---:|---|---|
| `+$00` | `$0C` | Code-proven | Route A waypoint descriptor |
| `+$0C` | `$0C` | Code-proven | Route B waypoint descriptor |
| `+$18` | `$0C` | Code-proven | Route C / service waypoint descriptor |
| `+$24` | `.w` | Unknown | Race parameter; retained raw |
| `+$26` | `.w` | Unknown | Race parameter; retained raw |
| `+$28` | `.w` | Code/data-proven | Race lap count |
| `+$2A` | `.w` | Data/code-proven | Event/race ordinal |
| `+$2C` | `.w` | Unknown | Race gameplay/position parameter |
| `+$2E` | `.w` | Unknown | Race gameplay/AI parameter |
| `+$30` | `.w` | Unknown | Race gameplay/position parameter |
| `+$32` | `.l` | Code-proven | Pointer to this circuit's four-record pit/service block |
| `+$36` | `.l` | Code-proven | Background resource-directory pointer |
| `+$3A` | `.l` | Code-proven | Foreground/occlusion resource-directory pointer |
| `+$3E` | `.l` | Code-proven | Surface-map resource-directory pointer |
| `+$42` | `.l` | Code-proven | Recovery-direction resource-directory pointer |
| `+$46` | `.l` | Code-proven structure | Race-specific object/load descriptor pointer; exact higher-level role varies with setup |
| `+$4A` | `.w` | Unknown | Associated race setup parameter |
| `+$4C` | `.w` | Unknown | Associated race setup parameter |
| `+$4E` | `.w` | Unknown | Associated race setup parameter |
| `+$50` | `.w` | Code-context / data-derived | Car/upgrade/economy setup parameter |
| `+$52` | `.w` | Code-context / data-derived | Car/upgrade/economy setup parameter |
| `+$54` | `.w` | Code-context / data-derived | Car/upgrade/economy setup parameter |
| `+$56` | `.w` | Code-context / data-derived | Car/upgrade/economy setup parameter |
| `+$58` | `.w` | Code-context / data-derived | Car/upgrade/economy setup parameter |
| `+$5A` | `.w` | Code-context / data-derived | Car/upgrade/economy setup parameter |
| `+$5C` | `.w` | Code + graphics proven | Flag-man object X position |
| `+$5E` | `.w` | Code + graphics proven | Flag-man object Y position |
| `+$60` | `.w` | Unknown | Signed race parameter |
| `+$62` | `.l` | Code-proven | Race/local X origin, 16.16 |
| `+$66` | `.l` | Code-proven | Race/local Y origin, 16.16 |
| `+$6A` | `.w` | Code-proven transform | Local-X orientation control used when transforming car coordinates |
| `+$6C` | `.l` | Unknown binary/state field | Retail values are `0` or `$FFFFFFFF` |
| `+$70` | `$12` | Code/data-proven | Displayed race name / alignment text |

The earlier loose description of a pit pointer at `+$34.w` should be retired. The code performs a **longword** load from `race+$32`, so `+$32.l` is the correct field.

## Waypoint descriptor sub-structure

Each of the first three 12-byte blocks is:

```text
+00.l  runtime start pointer
+04.l  runtime end/boundary pointer
+08.w  ordinary record count
+0A.w  metadata word
```

The ordinary waypoint records referenced by these descriptors are the separately documented six-byte complemented records.

## Grid/start placement

There is **no four-position per-circuit starting-grid table**.

The four cars receive fixed race-local offsets in their car records. Those offsets are transformed using the race record's common origin/orientation:

```asm
MOVE.L  car+$68,D0
TST.W   race+$6A
BPL      .normal_x
NEG.L    D0
.normal_x:
ADD.L    race+$62,D0

MOVE.L  car+$6C,D1
ADD.L    race+$66,D1
```

The fixed retail starting offsets are:

| Logical car | `car+$68` X | `car+$6C` Y |
|---|---:|---:|
| HAM | `-5.0000` | `-2.1250` |
| NOZ | `-5.0000` | `+2.1250` |
| CPU | `-13.0000` | `+2.1250` |
| LIZ | `-13.0000` | `-2.1250` |

This means the circuit-specific grid definition is effectively:

```text
race start origin/orientation
    +
fixed four-car local slot geometry
```

rather than four unrelated per-track screen positions.

## Race values useful for editor/research validation

The following fields are especially useful when comparing circuits:

| Event | Laps `+$28` | Pit block `+$32` | Flag X `+$5C` | Flag Y `+$5E` | X origin `+$62` | Y origin `+$66` | `+$6A` |
|---|---:|---:|---:|---:|---:|---:|---:|
| Illinois | 8 | `$00005FA2` | 201 | 176 | `-$003F0000` | `-$00190000` | `$0000` |
| Indianapolis | 8 | `$000061B2` | 175 | 172 | `-$00450000` | `-$00160000` | `$0000` |
| New Jersey | 10 | `$00005FFA` | 195 | 88 | `-$00440000` | `+$00050000` | `$0000` |
| West Canada | 10 | `$00005E9A` | 191 | 102 | `-$00400000` | `+$00130000` | `$8000` |
| South California | 11 | `$00005EF2` | 83 | 201 | `-$00560000` | `-$00250000` | `$8000` |
| East Canada | 10 | `$00006052` | 269 | 119 | `-$002A0000` | `+$00090000` | `$0000` |
| Michigan | 9 | `$00005F4A` | 215 | 209 | `-$00340000` | `-$00290000` | `$0000` |
| Colorado | 10 | `$0000615A` | 49 | 174 | `-$00680000` | `-$00160000` | `$8000` |
| North California | 11 | `$00006102` | 159 | 199 | `-$00480000` | `-$00250000` | `$0000` |
| Kentucky | 12 | `$000060AA` | 165 | 122 | `-$00420000` | `+$00050000` | `$8000` |
| Indianapolis final | 12 | `$000061B2` | 175 | 172 | `-$00450000` | `-$00160000` | `$0000` |

The final Indianapolis event reuses the same circuit/pit/grid origins as ordinary Indianapolis but raises the lap count from 8 to 12. This is one of the clearest data-derived confirmations of `+$28` as laps.

---

# Car runtime record

Four persistent car records are allocated in one contiguous A6-relative area. Each is exactly:

```text
$124 bytes
```

Physical memory order is not the same as logical/pit index order.

| Physical order | A6-relative base | Tag at `+$10` | Logical index `+$30` |
|---:|---:|---|---:|
| 0 | `A6+$3DDA` | `HAM` | 0 |
| 1 | `A6+$3EFE` | `CPU` | 2 |
| 2 | `A6+$4022` | `NOZ` | 1 |
| 3 | `A6+$4146` | `LIZ` | 3 |

The `$124` stride is exact:

```text
$3EFE - $3DDA = $124
$4022 - $3EFE = $124
$4146 - $4022 = $124
```

## Known car fields

The complete record is retained as a `$124` structure even though many fields remain unnamed. The currently established fields are:

| Offset | Size | Status | Meaning |
|---|---:|---|---|
| `+$00..+$0F` | `$10` | Unknown | Runtime car state/pointers |
| `+$10` | `.l` | Code-proven | Four-byte literal identifier (`HAM\0`, `NOZ\0`, `CPU\0`, `LIZ\0`) |
| `+$14..+$17` | `$04` | Unknown | Runtime state |
| `+$18` | `.w` | Code-proven write; semantic open | Per-car initial parameter |
| `+$1A..+$1F` | `$06` | Unknown | Runtime state |
| `+$20` | `.l` | Code-proven write; semantic open | Per-car pointer/address-like initial value |
| `+$24..+$25` | `$02` | Unknown | Runtime state |
| `+$26` | `.w` | Code-proven consumer | Car state which can suppress Route-C substitution when equal to `$000D` |
| `+$28` | `.l` | Code-proven write; semantic open | Per-car pointer/address-like initial value |
| `+$2C` | `.l` | Code-proven for human cars; semantic open | Per-car pointer/address-like initial value |
| `+$30` | `.w` | Code/data-proven | Logical car index `0..3`; this is not physical memory order |
| `+$32..+$33` | `$02` | Unknown | Runtime state |
| `+$34` | `.w` | Code-proven | Turbo stock/inventory consumed by AI Turbo use |
| `+$36..+$4F` | `$1A` | Unknown/partially consumed | Runtime driving/service state |
| `+$50` | `.w` | Initialised for human car records | Presentation/state parameter, exact role open |
| `+$52` | `.w` | Initialised for human car records | Presentation/state parameter, exact role open |
| `+$54..+$55` | `$02` | Unknown | Runtime state |
| `+$56` | `.w` | Code-proven write; likely presentation-related | Human/CPU values form a regular sequence; exact role open |
| `+$58..+$59` | `$02` | Unknown | Runtime state |
| `+$5A` | `.w` | Code-proven write; likely presentation-related | Values increment regularly across cars; exact role open |
| `+$5C` | `.w` | Written for human cars | Strong HUD/presentation candidate; CPU is treated differently; not yet promoted to final semantic name |
| `+$5E..+$67` | `$0A` | Unknown | Runtime state |
| `+$68` | `.l` | Code-proven | Race-local X position / starting-grid offset, 16.16 |
| `+$6C` | `.l` | Code-proven | Race-local Y position / starting-grid offset, 16.16 |
| `+$70..+$89` | `$1A` | Partially structured | Runtime / upgrade-family area |
| `+$8A` | `.w` | Code/data-proven family | Upgrade value 1 |
| `+$8C..+$9F` | `$14` | Partially structured | Upgrade-family block |
| `+$A0` | `.w` | Code/data-proven family | Upgrade value 2 |
| `+$A2..+$B5` | `$14` | Partially structured | Upgrade-family block |
| `+$B6` | `.w` | Code/data-proven family | Upgrade value 3 |
| `+$B8..+$CB` | `$14` | Partially structured | Upgrade-family block |
| `+$CC` | `.w` | Code-proven | MPG upgrade value |
| `+$CE..+$E1` | `$14` | Partially structured | Upgrade-family block |
| `+$E2` | `.w` | Code/data-proven family | Upgrade value 5 |
| `+$E4..+$123` | `$40` | Structured continuation / AI profile area | Several fields continue with a `$16` stride; individual meanings remain under investigation |

The sequence `+$8A,+$A0,+$B6,+$CC,+$E2` is separated by an exact `$16` stride. The shop strings identify the upgrade categories as Turbo, Brakes, Tyres, Crew, MPG and Engine, but only fields with direct consumers should be assigned a specific category in the offset table. `+$CC = MPG` is already code-proven.

## Initial per-car writes relevant to layout

The retail setup explicitly writes:

```text
HAM  +$30 = 0   +$68 = -5.0    +$6C = -2.125
NOZ  +$30 = 1   +$68 = -5.0    +$6C = +2.125
CPU  +$30 = 2   +$68 = -13.0   +$6C = +2.125
LIZ  +$30 = 3   +$68 = -13.0   +$6C = -2.125
```

This provides a clean distinction between **logical car index** and **physical memory order**.

---

# Pit/service block

`race+$32.l` points to a circuit-specific block of exactly:

```text
$58 bytes = 4 × $16-byte records
```

Indianapolis and the final Indianapolis event deliberately share the same block.

## `$16` pit-slot record

| Offset | Size | Status | Meaning |
|---|---:|---|---|
| `+$00` | `.l` | Code-proven | Primary pit movement target X, 16.16 |
| `+$04` | `.l` | Code-proven | Primary pit movement target Y, 16.16 |
| `+$08` | `.l` | Code-proven coordinate type | Secondary pit world/local X, 16.16; exact gameplay role still open |
| `+$0C` | `.l` | Code-proven coordinate type | Secondary pit world/local Y, 16.16; exact gameplay role still open |
| `+$10` | `.w` | Code-proven object position | Direct service/display X |
| `+$12` | `.w` | Code-proven object position | Direct service/display Y |
| `+$14` | `.w` | Code-proven selector use | Binary service graphics/animation selector; exact side/orientation meaning still open |

The primary pair is used as a genuine movement target: the service controller repeatedly closes distance towards it and ultimately snaps to it.

The secondary pair is separately passed through the established `$B082` world/local projection routine. This proves it is another world/local point, but it should **not yet** be labelled "pit exit", "crew position" or similar without the remaining consumer trace.

`+$10/+12` are copied directly into object coordinates rather than being passed through the world projection.

## Pit slot → car mapping

The runtime uses the logical car index to select the `$16` record, establishing:

```text
slot 0  HAM
slot 1  NOZ
slot 2  CPU
slot 3  LIZ
```

This mapping follows `car+$30`, not physical car-record memory order.

---

# AI/controller state is a separate structure

Do not merge A5-relative AI/controller fields into the `$124` car record. The game keeps a separate current-car/controller state block.

Useful established A5-relative fields include:

| Offset | Status | Meaning |
|---|---|---|
| `+$232.l` | Code-proven | Pointer to the current `$124` car record |
| `+$246.w` | Code-proven consumer | Movement/speed scalar used by recovery/vector logic |
| `+$250.l` | Code-proven | Transformed/current local X used by AI/physics |
| `+$258.l` | Code-proven | Transformed/current local Y used by AI/physics |
| `+$2D2` | Code-proven service consumer | Second depletion/condition meter; exact player-facing semantic still open |
| `+$2DE` | Code-proven flags | Contains the state bit which selects Route C / service behaviour |
| `+$2E4` | Code-proven | Fuel/range accumulator tied to MPG behaviour |

The relationship is therefore:

```text
persistent car record (`car+...`)
        ↓ current-car pointer
AI/controller state (`A5+...`)
        ↓ race origin/orientation transform
current race/physics coordinates
```

Keeping those structures separate avoids misleading names such as treating `A5+$250` as another copy of `car+$68`.

## Remaining structure work

The open items are deliberately narrow:

- name the exact semantic role of pit `+$08/+0C`;
- name the binary pit selector at `+$14`;
- resolve more of the `$124` car record, especially the structured `$16`-stride region;
- close the `car+$26 == $000D` Route-C suppression case;
- identify the second service/depletion meter at `A5+$2D2` precisely.

These should update this page in-place rather than creating parallel research logs.
