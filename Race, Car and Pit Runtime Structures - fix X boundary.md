# Targeted edit for existing `Race, Car and Pit Runtime Structures.md`

**Only replace the strict horizontal comparison statement in `## Pit-pickup region and activation / ### 1. Enter the pickup band`; preserve the remaining source data, table, site notes and current Wiki revisions.**

**Existing outdated wording:**

```text
abs(car screen X - pickup centre X) < pickup half-width
The horizontal comparison is strict: equality with the half-width is outside the region.
```

**Corrected retail-code-supported wording:**

```text
abs(car screen X - pickup centre X) <= pickup half-width
```

The original `$A3C8` instruction is `CMP.W $0030(A0),D0`, followed at `$A3CC` by `BGT.S` (retail bytes `$6E0C`). Only a signed X separation **greater than** the half-width triggers the ordinary-route branch. Equality therefore reaches the pit/service approach target in `$A3CE`. This describes the **CPU pit approach horizontal gate**; it is not the speed/position gate for final pit-box commitment (`car+$246 < $0100` and `abs(integer(worldX)-serviceX) <3`) and is not sufficient without request bit 7 and pickup-band bit 1. The Y condition `top <= screenY < top+30` remains unchanged.

At Illinois centre 160 and half-width 78, X=82 and X=238 qualify when flags/Y permit; X=81 and X=239 do not. See [[Stage 3B - Fuel Operand and Pit Gate Source Audit]] for original opcode evidence and separate pass tests.
