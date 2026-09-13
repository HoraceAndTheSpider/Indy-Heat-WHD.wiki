# Indy Heat v0.11 implementation / research notes

The project wiki remains the canonical reverse-engineering reference. These notes capture the assumptions and code-proven findings directly relevant to the current editor build.

## Waypoint runtime record

Waypoint records are stored bytewise complemented in the decrunched main image:

```text
runtime byte = stored byte XOR $FF

+0.w  signed X
+2.b  low 7 bits = Sequence/progress
      bit 7     = AI Turbo marker
+3.b  signed Y
+4.w  signed relative Link Delta
```

The Link target is `current waypoint address + signed Link Delta`. Static tracing proves that runtime traversal performs the relative add directly; `+6` is the ordinary next physical record because records are six bytes.

## Route roles

- Route A — normal AI racing line.
- Route B — alternate normal AI racing line.
- Route C — AI service route.

Static tracing proves that normal A/B selection is overridden with race descriptor C (`race +$18`) when the AI service-request state is active. Fuel exhaustion is one proved setter. A second pit/service condition is present and remains to be named exactly; game text associates pit stops with being “out of gas or on fire”.

## AI Turbo marker — code proven

The waypoint `+2` high bit is consumed by AI control logic. When the flag is set, the AI can assert the same control input consumed by the Turbo-use routine, subject to its internal cooldown. The Turbo consumer checks available Turbo count and decrements it when activated.

The editor therefore labels the flag **AI Turbo marker**. In Waypoint mode, right-clicking a visible waypoint toggles that bit only. The advanced field retains `(bit 7)` so the binary representation remains explicit.

## Pit/service data — established structure, field naming still incomplete

Earlier static/runtime investigation established four circuit-specific service-slot records, one per car, approximately 22 bytes each. They include world/local target coordinates and direct screen/service-position coordinates. The exact field map and the mapping from slot index to team/car remain a priority for the next trace.

## Current targeted investigation

Continue static analysis without redesigning the UI, prioritising:

1. start/grid slot coordinates and the rule that assigns car order to those slots;
2. complete four-record pit/service-slot layout and team/car mapping;
3. track-specific lap-counter placement, if data-driven;
4. flag-waver placement and its relation to start/finish/grid data;
5. fixed HUD coordinates for speedometer, fuel and Turbo displays, separating hard-coded screen layout from circuit data;
6. the exact second service trigger and the `car+$26 == $000D` Route-C suppression case.

Do not promote guessed field names until their consumers are traced.
