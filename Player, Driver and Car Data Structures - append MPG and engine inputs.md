<!-- APPEND to the existing `## 4. Connecting a player record to the active vehicle` or near the upgrade-family table; do not duplicate the settled eight-descriptor layout. -->

### Bounded MPG and engine input semantics (source audit, 13 October 2026)

The MPG descriptor at `player+$CC.w` is consumed by the original fuel routine `$A7D2`: the instruction sequence `MOVEQ #$0B,D1; SUB.W $CC(A4),D1; MOVE.L $244(A5),D0; BMI.S; SWAP D0; MULU.W D1,D0; LSR.W #1,D0; SUB.W D0,$2E4(A5)` uses **car+$244 commanded acceleration/braking delta**, not car+$246 forward speed, as the multiplication input. A nonnegative `+$244` decreases fuel, a negative value bypasses this decrement. For ordinary low positive values, factor is `(11−MPG)/2` in integer steps. Large invalid inputs must follow exact 68000 low-word semantics, not a floating-point reimplementation.

The already-proven Engine descriptor at `player+$E2` still seeds `car+$24A` and `+$24C` using `(amount+12)<<4` via `$A262..$A277`. In current standalone P58, the complete original retail player-upgrade initializer has **not** been run: instrument the actual supplied `+$CC/+$E2` in the standalone host before diagnosing late-game-like speed or fuel endurance. `car+$2D2` collision damage and `+$2E4` fuel are different reserves and different mechanisms. See [[Stage 3B - Fuel Operand and Pit Gate Source Audit]].
