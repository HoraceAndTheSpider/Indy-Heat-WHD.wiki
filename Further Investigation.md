# Further Investigation

This is the **only** wiki page for unresolved work. Settled findings belong on their subject pages.

## WHDLoad 1.3 release validation

Test 33 is the current working candidate, but complete release validation should still cover:

- several consecutive custom races, not only the previously failing race-2 case;
- two custom circuits sharing the same retail structural template;
- transitions custom → custom, custom → retail and retail → custom;
- all four main graphical resources changing between events;
- MiniMap, circuit name, regional map, race setup, pits and routes together;
- `MemConfig=1` with `CUSTOM2` off: retail should run with the original `$80000` footprint;
- `MemConfig=1` with `CUSTOM2=1`: should abort cleanly with the intended memory message;
- final removal or retention decision for the `$95F00` diagnostic page before release 1.3.

Do not reopen the old `$75A90/$75AE8`, `$7E000` or deferred-background schemes unless new runtime evidence contradicts test 33.

## Variable championship length

IHPL already contains a count word and the editor parser/serializer is structurally count-driven.

The runtime still requires exactly 11 events.

Future work, only if wanted, is to make native progression/end-of-championship logic use the playlist count rather than the fixed retail 11-event contract.

## Route-count expansion

The current editor does not add or remove waypoint records.

Future variable-route-count authoring may need:

- point insertion/removal;
- boundary/shared-start maintenance;
- stronger topology validation;
- package import/export rules for non-retail route shapes.

This is separate from the now-settled bytewise-complement decode.

## Race structure semantics

Two fields remain intentionally unresolved:

- the broader semantic meaning of `race+$6A.w` beyond its proven grid-X mirror effect;
- pit record `+$14.w`.

Trace their consumers only when an editor/runtime feature genuinely needs those meanings.

## Editor backlog

The user expects several further **small editor changes**.

Treat each as a targeted task under `AGENTS.md`. Do not convert each request into a new project-wide investigation or documentation pass.
