# Indy Heat Amiga reverse engineering

This wiki records the source-proven and runtime-proven state of the Amiga **Indy Heat** reverse engineering, HTML5 circuit editor and WHDLoad custom-circuit work.

**Authority:** current GitHub master, checked-in tests, current wiki, then the latest runtime-tested handover. Live Amiga/FS-UAE behaviour is the acceptance result where static assumptions disagree.

## Current milestone — 18 September 2026

Latest runtime-proven development slave: **1.3 test 22**.

Test 22 proves together:

- `CUSTOM2=1` custom runtime remains stable;
- playlist v2 can select `circuit_10+`;
- `circuit_12` works as an Illinois-derived custom circuit;
- editor-exported waypoint edits work when written into the original retail waypoint locations;
- the test-16 private waypoint relocation model is rejected;
- gameplay can exceed the retail 12-lap ceiling;
- current-lap tower displays `1..19`, then retail `F` for the final lap;
- timer/shared glyph renderer remains untouched;
- total-lap presentation remains on the previously proved compositor path.

The current complete custom race-length contract is deliberately **1–20 laps**. Earlier work proved two-digit total-lap composition up to 99, but the current-lap tower is the limiting presentation/gameplay constraint.

## Pages

- [[Track Data and Runtime Setup]]
- [[Waypoint, AI and Car Behaviour]]
- [[Race, Car and Pit Runtime Structures]]
- [[Race Presentation and Graphics Resources]]
- [[Editor and Track Package Workflow]]
- [[WHDLoad Runtime Overrides and Custom Track Loading]]
- [[Further Investigation]]

## Do not repeat settled work

Do not restart Disk.1/resource/decompression, stock resource-group discovery, event selector/Indianapolis reuse, racing-car graphics location, playlist-v1 remapping, or the current-lap 0–12/F glyph-table investigation unless current code/data contradicts the documented result.
