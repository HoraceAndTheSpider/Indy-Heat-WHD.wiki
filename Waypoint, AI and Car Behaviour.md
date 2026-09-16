# Waypoint, AI and Car Behaviour

This page documents the route records, race progress/checkpoint logic, world-to-screen projection and related car behaviour that are sufficiently understood for editor use.

See [[Track Data and Runtime Setup]] for physical track resources and packaging, [[Race, Car and Pit Runtime Structures]] for the `$82` race record, and [[Race Presentation and Graphics Resources]] for authentic car/race graphics.

## Three route descriptors per race

The first `$24` bytes of each `$82` race/event record contain three 12-byte route descriptors:

```text
+00.l  start pointer
+04.l  end pointer
+08.w  count
+0A.w  metadata
```

They occur at race-record offsets:

```text
+$00  Route A
+$0C  Route B
+$18  Route C
```

For the main spans:

```text
end - start == count × 6
```

which proves six-byte route records.

## Stored/runtime waypoint conversion

Live runtime comparison proved that the six-byte records in the decompressed main image are complemented byte-for-byte before normal runtime use:

```text
runtime byte = stored byte XOR $FF
```

Decoded runtime record:

```text
+0.w  signed X
+2.b  progress/checkpoint byte
+3.b  signed Y
+4.w  signed relative byte displacement to another six-byte record
```

The editor must preserve this conversion exactly when writing a route record back to the main-image representation.

## Progress/checkpoint byte and AI Turbo marker

The game uses:

```text
progress = point[2] & $7F
```

The low seven bits are the logical progress/checkpoint sequence. Physical waypoint index and logical progress value are not interchangeable; duplicate logical sequence values can legitimately occur.

Bit 7 is now **code-proven as the AI Turbo marker**. AI control logic tests that flag and can assert the same Turbo-use control consumed by the normal Turbo routine, subject to its internal cooldown/state checks. The Turbo consumer in turn verifies available Turbo count and decrements it on activation.

The editor should therefore expose the byte as two independent authored values:

```text
low 7 bits   progress / checkpoint sequence
bit 7        AI Turbo marker
```

Changing the Turbo marker must not alter the sequence value, and vice versa.

## Link field

At runtime `+4.w` is a signed relative byte displacement to another six-byte record. An ordinary next-record link is `$0006`.

Editor topology and validation must resolve links **within their own route**. Route A links must not be joined to Route B/C records merely because an address/value coincides, and likewise for B and C.

Descriptor-end boundary records/sentinels are protected from ordinary editing unless their purpose is specifically understood.

## Route roles

Current code/runtime interpretation:

- **Route A** — normal AI racing line.
- **Route B** — alternate normal AI racing line.
- **Route C** — AI pit/service diversion route; it still participates in the same route/progress machinery and should not be reduced to a decorative “pit line”.

When the AI decides it requires service, route selection explicitly changes to the third route descriptor at race `+$18`. Fuel exhaustion is one code-proven service-request setter. A second service/condition trigger exists but its exact state name remains unresolved.

This explains why A/B need not physically enter the pit lane on every track.

## Human lap/checkpoint validation

There is no evidence that the game needs a separate rectangular checkpoint table or checkpoint bitmap. Human-controlled cars still use nearest-route/progress processing even though they skip AI steering.

A forward lap is accepted when the progress value wraps from the latter part of the circuit back to the beginning, approximately:

```text
new progress < 4
and
old progress >= half of route maximum
```

The reverse-direction wrap can decrement/reject progress.

Consequently the route progress values are critical authored race data. A visually plausible new circuit with incorrect progress sequencing can fail lap validation.

## World/local to surface projection

Runtime `$B082` / main `$A082` is the code-derived projection used to map the car/world coordinate representation into circuit/surface coordinates.

The editor uses this rather than the superseded early affine guesses. Manual scale/offset controls are research aids only and are not part of the file format.

For 16.16 X/Z values with the vertical coordinate zero, the current specialised form used by race/grid/pit tooling is equivalent to:

```text
x6 = x >> 10
z6 = z >> 10
denominator = $3200 + ((z6 * $31) >> 6)
screenX = $168 + (x6 * $200) / denominator
screenY = $80  - (z6 * $140) / denominator
```

Integer/truncation behaviour follows the original 68000 path.

## Start grid positions

The game derives four initial car positions from the track's start/grid origin rather than storing four independent absolute positions.

Current code-derived local 16.16 offsets are:

```text
Car 1  X -5   Y -2.125
Car 2  X -5   Y +2.125
Car 3  X -13  Y -2.125
Car 4  X -13  Y +2.125
```

When `race+$6A` is negative, the local X component is mirrored before the origin is added.

The editor can therefore calculate the four grid positions from one origin plus orientation.

## Pit/service target behaviour

Each track has four `$16` pit records; their detailed layout is documented in [[Race, Car and Pit Runtime Structures]].

The human player does not enter serviced state merely by touching pit geometry. A speed threshold also applies; service entry occurs only at approximately or below `$0100` in the game's speed representation.

AI service requests can divert the car to Route C. Fuel exhaustion is a proved trigger; a second condition/damage-like trigger remains to be named exactly. The per-car pit target data remains separate from the Route C route records.

A still-unresolved special case suppresses Route-C selection when `car+$26 == $000D`; do not assign a friendly semantic to that state until its consumer is finished.

## Surface response and recovery

The car movement/collision path consumes the track's +2/+3 resources:

- surface class 0 — ordinary response;
- class 1 — collision/edge correction and +3 recovery-heading lookup;
- class 2 — stronger slowdown;
- class 3 — weaker slowdown.

The +3 byte field is indexed at 8×8 gameplay-pixel granularity and supplies a corrective direction when the car is on class 1.

## Authentic racing-car graphics

The actual racing cars are **not** generic editor polygons or hardware sprites.

The current graphics investigation has located the normal racing-car graphics in resource `$38`. It contains an external frame table with **337 records / 336 drawable frames**, organised across heading and depth/size bands. The normal car set supports **32 heading directions** and three principal Y/depth size bands. Proven/reviewed rotation ranges include:

```text
40–71
152–183
264–295
```

The source graphics use two planes with runtime colour/recolour handling, rather than four separate hand-drawn editor car icons.

The current Race-mode editor still draws `drawCarFootprint()` placeholder shapes for grid and pit cars. That is an implementation gap: finished Race mode should select and render authentic `$38` car frames using the real heading/depth and player-colour rules.

Do not infer car identity from a frame count or resemblance alone; the `$38` result comes from the dedicated graphics/consumer investigation.

## Standalone waypoint package component — design

The current editor writes waypoint changes directly into its in-memory decompressed main image and can export a full modified `main.bin` or a JSON edit patch. That is useful for research but is not the preferred end-user workflow.

A finished track package should include:

```text
trackNN_waypoints.bin
```

containing the complete current A/B/C route state for that physical track, not merely the modifications made since the editor was opened.

Import should:

1. identify the physical track from the package/filename;
2. write the route payload into the in-memory model or a package-owned route model;
3. rebuild/repoint descriptors if the versioned format permits changed route lengths;
4. reparse and validate route links/progress;
5. redraw immediately.

The first implementation may preserve retail route lengths. A later format can support relocated/larger route blocks for genuinely new tracks. Unknown bytes and descriptor metadata must be preserved until proved.

For the user-facing save/import model built on these structures, see [[Editor and Track Package Workflow]].
