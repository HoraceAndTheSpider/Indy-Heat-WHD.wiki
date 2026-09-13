# Further Investigation

This page contains **open questions and future work only**.

Stable findings belong in the other pages.

## 1. Establish Route C's complete role

This is now one of the highest-value behavioural traces.

It is proven that CPU pit/service behaviour selects Route C.

What is not known is whether Route C also serves as the primary human/reference progress path.

The next targeted trace should answer:

```text
When a human-controlled car performs nearest-waypoint /
Sequence progress processing, which race descriptor is passed?
A, B or C?
```

This could settle whether Route C is simultaneously:

- a CPU service route;
- a central reference/checkpoint route;
- or both.

Do not return to broad waypoint investigation before attempting this focused pointer trace if route semantics become the next research priority.

## 2. Route A/B switching and AI skill

A/B are alternative normal AI routes.

Determine exactly what selects or switches between them:

- traffic/nearby cars;
- overtaking;
- avoidance;
- collision/recovery;
- random variation;
- difficulty/AI skill;
- other strategic state.

The current geometry does **not** justify labelling one route easy and the other hard.

## 3. Catalogue Sequence invariants across all retail circuits

The editor now distinguishes physical records from logical Sequence and can report route ranges.

Establish from the retail disk:

- minimum and maximum Sequence for every A/B/C route;
- whether all three routes of a circuit always cover the same range;
- whether every integer in the range is represented;
- how many duplicate physical records exist for each Sequence;
- whether repeated Sequence patterns concentrate around junctions, pits or line changes;
- whether final/start values always follow the same wrap structure.

Until this is complete:

- sequence gaps and A/B/C range differences should remain warnings;
- adding one physical waypoint must not imply creating companions on other routes;
- the editor should not automatically invent Sequence values.

## 4. Determine the meaning of duplicate Sequence groups

Duplicate Sequence values are established data.

Their likely interpretation is that multiple geometric positions represent the same logical race-progress step.

Confirm how game code behaves when the nearest physical point changes between duplicate-Sequence alternatives.

Particular focus:

- pit entry/exit;
- Route A/B width changes;
- Route C divergence;
- three-way duplicate groups such as the observed Illinois pit area.

The editor's yellow Sequence Group lines are currently visualisation only.

## 5. Check cross-descriptor Link semantics

Editor v0.11 deliberately displays Route Links only within their originating descriptor to avoid accidental A↔B/C alias lines.

The engine itself consumes a signed relative byte displacement.

Before a compiler enforces route-local links, establish whether any valid retail `+4.w` value intentionally targets:

- another A/B/C descriptor;
- a shared descriptor endpoint;
- a special boundary record.

If none do, route-local linking can become a format constraint rather than merely a UI safeguard.

## 6. Resolve descriptor count/end semantics

Every normal descriptor satisfies:

```text
end - start == count * 6
```

But consumers load `count` and use `DBF`, apparently implying `count + 1` visits.

Establish:

- inclusive versus exclusive end;
- shared endpoint ownership;
- whether the first record of the following descriptor is deliberately borrowed;
- treatment of final Route C;
- whether `+8` changes before use.

Do not permit route resizing or physical record insertion/deletion until this is understood.

## 7. Final zero sentinel / decode scope

Indianapolis Route C ends near runtime `$3D24`, where the stored image contains a six-byte zero value.

Establish:

- whether this slot is complemented;
- whether it is outside the decode range;
- whether it is a terminator/reset structure;
- whether non-route data exists inside the apparent contiguous waypoint region.

Special/boundary records should remain protected until resolved.

## 8. Locate the exact pre-race complement routine

The ordinary storage conversion is already known and implemented.

Finding the exact writer is now documentation/completeness work rather than an editor blocker.

Known timing:

```text
$6230 early startup      stored
calls through $D14A      stored
pre-race/menu processing
$58A6 track setup        decoded
```

Trace backwards from the `$65AC -> $58A6` race-setup path if this becomes relevant to future runtime injection.

## 9. Name waypoint byte +2 bit 7

The low seven bits are Sequence.

The high bit is separate structured metadata.

Trace all uses of bit 7 and determine its gameplay role.

Until then it must remain independently editable/preserved, with no invented semantic name.

## 10. Finish waypoint projection wrapper

`$B082` is code-proven as the perspective-like world/local-to-surface projection routine.

The current editor's mapping is strongly validated visually and against surface data.

Still document the exact authored-waypoint input preparation:

- D0;
- D1;
- D2;
- fixed-point shifts;
- race origin;
- orientation;
- any height/depth term.

This is primarily required for exact engine documentation and future compiler/reconstruction work.

## 11. Locate/document the original palette source

The exact 32-colour Illinois palette is known from the original `r1.iff` and is implemented in the editor.

Still establish:

- exact address/resource from which the original game loads it;
- whether all circuits use the same palette;
- whether selected colours are changed dynamically;
- Copper/register loading mechanism.

This no longer blocks correct Illinois-colour rendering.

## 12. Complete pit/service structures

Decode the four approximately 22-byte pit records completely:

- service target;
- direct screen position;
- orientation;
- car/slot selection;
- pit activation geometry;
- service entry state;
- speed gating;
- exit/rejoin state.

This is required before pit structures become normally editable.

## 13. Controlled in-game waypoint round trip

The editor can already export a modified decrunched main image and waypoint patch data.

The next output-tool milestone should be a controlled in-game test:

1. alter one safe ordinary waypoint coordinate;
2. export the modified main;
3. load through the development WHDLoad path;
4. verify the game performs its normal complement/preparation;
5. inspect the modified runtime record;
6. confirm visible/AI behaviour;
7. repeat with one safe link or Sequence modification.

This is more valuable now than further speculative format work.

## 14. Physical waypoint insertion/deletion

The editor currently modifies existing records.

Adding/removing physical records requires:

- allocator/space strategy;
- descriptor start/end/count rewriting;
- relative-link relocation;
- preservation of neighbouring route addresses;
- handling shared endpoints and sentinel structures;
- Sequence choice and validation.

Do not implement this before descriptor ownership is resolved.

A newly added physical point must **not** automatically generate matching A/B/C points.

## 15. Surface/resource editing

Future editor output work includes:

- background bitmap import/export;
- indexed palette-safe artwork editing;
- +1 occlusion editing;
- +2 surface-class editing;
- +3 recovery-vector editing;
- pit/service editing.

Each should be developed and tested independently rather than immediately bundled into a full track compiler.

## 16. Retail ADF/compiler output

A production compiler eventually needs to coordinate:

- waypoint allocation/descriptors;
- palette;
- circuit artwork;
- occlusion;
- surface map;
- recovery field;
- pit structures;
- resource directory;
- File Imploder compression/repacking;
- raw-sector allocation.

WHDLoad external/decompressed loading remains the preferred development path until these systems are proven.

## 17. Car graphics / wider engine reconstruction

Lower-priority future research:

- car BOB resources;
- animation tables;
- colour/team handling;
- masks;
- foreground ordering;
- extraction of reusable racing engine systems;
- possible AGA expansion.

These should not distract from circuit-editor usability and output validation.

## Recommended immediate order

For the next thread:

```text
1. User UI suggestions / explanation requests
2. Clarify current editor behaviour where needed
3. Small UI refinements if requested
4. Route C human-progress trace if behavioural research resumes
5. Controlled WHDLoad output round-trip
6. Only then physical record insertion / deeper output tooling
```

Do not start another broad reverse-engineering pass unless a concrete editor/output question requires it.
