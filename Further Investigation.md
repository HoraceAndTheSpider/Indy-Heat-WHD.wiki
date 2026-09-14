# Further Investigation

This is the **single** wiki page for unresolved reverse-engineering work. Closed findings belong on the relevant technical page and should be removed from this ledger rather than repeated here.

The starting-grid structure, pit-block ownership, logical pit-slot mapping, flag-man position and the pit-crew/flag-man graphics banks are no longer open interpretation items. Their current findings are documented in [[Race, Car and Pit Runtime Structures]] and [[Race Presentation and Graphics Resources]].

## Priority 1 — finish pit/service record semantics

The circuit owns four exact `$16` pit records through `race+$32.l`, one per logical car index.

Still resolve:

- exact gameplay role of pit `+$08/+0C`, the secondary projected world/local coordinate pair;
- exact meaning of pit `+$14`, the binary graphics/animation selector;
- any relationship between those fields and approach, stopping, service, departure or pit-side orientation;
- the precise human and AI consumers if more than one service controller path is involved.

A small live-memory test is acceptable here if static code cannot distinguish the remaining alternatives. Any requested test should specify one address/field, read/write/freeze type and the expected observable difference.

## Priority 2 — finish the `$124` car record

The car record size, physical bases, literal tags, logical index, Turbo inventory and grid coordinates are established.

Continue resolving the remaining fields in-place, especially:

- the structured `$16`-stride family through the upper half of the record;
- exact mapping of the shop/upgrade categories to the remaining stride fields;
- presentation/HUD-related candidates around `+$50..+$5C`;
- semantics of `car+$26`, including why value `$000D` suppresses Route-C substitution.

Keep the `$124` car record separate from A5-relative AI/controller state.

## Priority 3 — racing-car graphics

The graphics search is now constrained but incomplete.

Established:

- resource `$08` is the 64-frame pit-crew/PIT-sign bank;
- resource `$0F` is the 36-frame flag-man bank;
- resource `$06` is not a plausible complete car bank;
- resource `$07` is not the lap-digit bank;
- resource `$10` is an exact 44-frame, 5-plane self-describing bank;
- resource `$11` has the same decompressed size/frame count as `$10` and appears paired.

Next:

- complete visual extraction of `$10/$11`;
- trace `car+$20/+28/+2C` and the race object draw path to identify the actual car graphics without relying only on appearance;
- identify per-car palette/variant selection and frame-to-heading mapping.

Do not start grid/car editor rendering until this is stable enough to reproduce the in-game cars accurately.

## Priority 4 — lap-number graphics and lap-counter placement

Resource `$07` has been eliminated as the simple `0-9 + extra` digit bank.

Trace the lap-counter draw routine to identify:

- the number/glyph resource;
- frame/glyph encoding;
- circuit-specific versus global screen coordinates;
- whether the display uses individual digit objects or a precomposed counter bank.

This should be completed before adding movable lap-counter furniture to the editor.

## Priority 5 — second service meter and Route-C exception

Close the remaining service-state questions:

- exact player-facing semantic of A5 `+$2D2`;
- why `car+$26 == $000D` suppresses Route-C substitution;
- whether either is directly represented by a HUD graphic or indicator.

## Priority 6 — fixed HUD layout

Locate the global screen coordinates and draw routines for:

- speedometer;
- fuel display/bar;
- Turbo display/bar.

These appear visually fixed across circuits and should be treated as **global HUD layout** unless code proves a track-specific dependency.

Long-term editor support can expose these separately from circuit furniture.

## Priority 7 — Route A/B strategy

A and B are established as alternative normal AI racing lines. Complete the exact conditions that cause the AI to choose or swap between them, including any traffic, avoidance, randomness or state-dependent behaviour.

Do not reopen Route C or the AI Turbo-marker interpretation unless contradictory code/runtime evidence appears.

## Priority 8 — game injection / rebuild

The browser editor can modify decompressed resources, but the retail ADF still requires a safe game-side injection or rebuild route.

Continue with:

- WHDLoad development loading of edited external resources;
- validation of edited Surface/Foreground/Recovery and later race-furniture data in-game;
- eventual File Imploder recompression / ADF rebuilding if original-format output is required.

## Research discipline

For each item above, move confirmed results into the appropriate canonical page as soon as they are proved. This page should contain only unresolved work and should not become a second copy of the findings pages.
