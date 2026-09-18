# Further Investigation

This is the **only** wiki page for open work. Other pages should contain settled findings.

## Next milestone — complete multi-event custom championship

The strongest next milestone is to turn the single-custom-circuit proof into a robust multi-event editor-to-runtime workflow.

### 1. Reconcile editor with test 22

- authored lap maximum 20;
- preview `1..19,F`;
- preserve total-lap compositor internally;
- warn about unsupported same-template custom combinations.

### 2. Prove all eight package components together

For at least one custom circuit, runtime-test:

- background;
- foreground;
- surface;
- recovery;
- preview;
- waypoints;
- race setup including starts/pits/flag;
- presentation/regional map.

### 3. Solve same-template custom-event isolation

Do not revive the failed test-16 arbitrary relocation.

Investigate applying custom waypoint/pit/package data at event/race setup time while keeping the stock runtime addresses. Then prove two different `circuit_10+` packages derived from the same retail template in one playlist.

### 4. Prove a mixed 11-event championship

Target:

- stock + custom circuits;
- repeated structural templates;
- different lap totals up to 20;
- regional maps/markers;
- correct race progression;
- correct standings and Average MPH.

## Average MPH — low-priority follow-up only

Core behaviour is now resolved:

- race average = sampled accumulator / sample count;
- each race average contributes to a running championship total;
- championship average = running total / 11;
- no 11-entry per-race MPH history has been found.

Optional FS-UAE watchpoints could label the exact speed units and sampling cadence, but this is not a blocker.

## Other checks

- confirm all player colours for tower values 13–19;
- confirm retail-length races remain visually identical under `CUSTOM2=1`;
- confirm human and AI finish cleanly at 20 laps;
- check for any remaining post-race UI assumptions tied to the retail 12-lap maximum.
