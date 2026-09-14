# Further Investigation

This is the **single** wiki page for unresolved reverse-engineering work. Closed findings belong on the relevant technical page and should be removed from this ledger rather than repeated here.

The collision-recovery `+3` field is no longer an open interpretation item: its class-1 surface gate, 40×28 indexing and 256-step angle convention are now documented in [[Track Data and Runtime Setup]].

## Priority 1 — start grid and race ordering

Trace the pre-race writes that initialise each car's position and heading.

Resolve separately:

- the circuit-specific grid-slot geometry;
- the number/order of stored or generated slots;
- the rule assigning the four cars to those slots;
- any relationship between the grid and the race `+$62/+$66/+$6A` coordinate/orientation fields.

Do not infer starting order merely from record order without tracing the assignment code.

## Priority 2 — pit/service slot records

Four circuit-specific service-slot records, approximately 22 bytes each, are already established.

Complete the field map and prove:

- each world/local target coordinate;
- each direct screen/service-position coordinate;
- any animation/state fields;
- slot index → car/team mapping;
- the precise human and AI consumers.

Also close the remaining Route-C service questions:

- exact semantics of the second service/depletion meter;
- why car state `+$26 == $000D` suppresses Route-C substitution.

## Priority 3 — start/finish presentation furniture

Trace the creation/draw setup for track-specific race furniture around the start/finish area:

- lap counter position;
- flag-waver position;
- relationship, if any, to the start grid or race descriptor fields.

Keep these separate from lap-validation logic, which is already based on waypoint Sequence/progress.

## Priority 4 — fixed HUD layout

Locate the global screen coordinates and draw routines for:

- speedometer;
- fuel display/bar;
- Turbo display/bar.

These appear visually fixed across circuits and should be treated as **global HUD layout** unless code proves a track-specific dependency.

Long-term editor support can then expose these coordinates separately from circuit furniture.

## Priority 5 — Route A/B strategy

A and B are established as alternative normal AI racing lines. Complete the exact conditions that cause the AI to choose or swap between them, including any traffic, avoidance, randomness or state-dependent behaviour.

Do not reopen Route C or the AI Turbo-marker interpretation unless contradictory code/runtime evidence appears.

## Priority 6 — remaining packaging / game injection work

The browser editor can modify decompressed resources, but the retail ADF still requires a safe game-side injection or rebuild route.

Continue with:

- WHDLoad development loading of edited external resources;
- validation of edited Surface/Foreground/Recovery data in-game;
- eventual File Imploder recompression / ADF rebuilding if original-format output is required.

## Research discipline

For each item above, move confirmed results into the appropriate canonical page as soon as they are proved. This page should contain only unresolved work and should not become a second copy of the findings pages.
