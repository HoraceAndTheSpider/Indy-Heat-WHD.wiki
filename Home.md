# Indy Heat Amiga reverse-engineering wiki

This wiki is the canonical, topic-led reference for the Amiga version of **Indy Heat** and the circuit editor built from the reverse-engineered data.

The aim is to document what the game stores, how the 68000 code uses it, and what that means in plain language. Technical offsets, field layouts and code behaviour are retained where they are needed for accuracy or editing, but completed findings are consolidated into the relevant subject page rather than left as a chronological research diary.

## Core pages

- [[Track Data and Runtime Setup]] — disk/resource structure, circuit resource groups, foreground mask, surface map, collision-recovery field and coordinate projection.
- [[Race, Car and Pit Runtime Structures]] — the canonical offset-level maps for the `$82` race record, `$124` car records, pit/service records and separate AI/controller state.
- [[Waypoint, AI and Car Behaviour]] — waypoint records, route A/B/C behaviour, sequence/lap progress, AI Turbo markers, route links and service behaviour.
- [[Race Presentation and Graphics Resources]] — flag man, pit-crew/PIT-sign graphics, object/frame-bank structure and the continuing car/lap-number graphics search.
- [[Circuit Editor Operations]] — how to use the current editor modes and editing controls. This page cross-references the technical findings rather than duplicating them.
- [[Further Investigation]] — the single ledger for unresolved reverse-engineering work.

## Evidence convention

Findings should be described according to the strongest evidence available:

- **Code-proven** — directly demonstrated by the 68000 instructions and their data flow.
- **Debugger-proven** — observed in live runtime state.
- **Data-derived** — strongly demonstrated by the retail data across one or more circuits.
- **Editor visualisation** — a representation used to inspect proved data; not automatically proof of gameplay meaning.
- **Hypothesis** — plausible interpretation still requiring proof.

Once a question is closed, its result belongs on the relevant technical page and should be removed from [[Further Investigation]].

## Circuit resources at a glance

Each normal circuit is built from four principal resources covering the same gameplay area:

```text
background   320×256, 5 bitplanes   artwork
+1           320×256, 1bpp          foreground / occlusion
+2           160×112, 2bpp          surface behaviour at 2×2 pixels per cell
+3            40×28, 8-bit          collision-recovery direction at 8×8 pixels per cell
```

Waypoint, race-control, car, pit and presentation-object data are separate structures in the decompressed main game image. See the structure and presentation pages above for the current proved layouts.

## Current editor-facing foundation

The editor already has stable editing support for:

- Waypoints;
- Surface;
- Foreground;
- Recovery directions.

The next presentation/editor strand is intentionally being held until its supporting race furniture and graphics are sufficiently decoded. Grid geometry and flag-man placement are now structurally understood; pit crew graphics are identified; racing-car and lap-number graphics remain under investigation.
