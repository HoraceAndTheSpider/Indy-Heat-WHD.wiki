# Race Presentation and Graphics Resources

## Total-laps display

Gasoline Alley reads `race+$28` directly.

Test 13 proved direct writes to the retail frame-0 total-lap payload. Test 14 proved arbitrary two-digit composition through the original on-track renderer.

The accepted custom path hooks at `$66C2`, composes into the retail `$4270` frame-0 payload, then resumes the untouched renderer.

## Current-lap glyph table

Runtime `$6EA4` contains 16 eight-byte slots:

```text
0 1 2 3 4 5 6 7 8 9 10 11 12 F solid blank
```

Visible glyphs are seven rows plus one padding byte.

Retail 10/11/12 are pre-composed seven-pixel glyphs. Their exact construction proves:

```text
double_digit_row = $40 OR (single_units_digit_row >> 1)
```

This extends naturally through 13–19 without widening the tower.

## Shared renderer

`$6B02` is shared by both timer and current-lap display.

Proved paths:

```text
Timer:
$6A22 -> $6B02

Current lap:
$69B8 ... $69C8/$69CC -> $6B02
```

Do not patch `$6B02` globally for lap extension.

The shared renderer saves/restores **A5-A6**:

```asm
$6B02  MOVEM.L A5-A6,-(SP)
...
$6B72  MOVEM.L (SP)+,A5-A6
```

## Failed intermediate tests

Test 20 patched inside the shared renderer. Runtime symptoms included +2-looking lap progression and timer corruption.

Test 21 moved the patch to the lap path but reproduced the save/restore contract incorrectly as D1-D2, corrupting A5/A6. The next pass faulted at `$69BC`. It also double-applied the custom glyph offset.

Both tests are rejected.

## Test 22 — runtime-proven

Test 22 patches only the lap-specific tail-call.

Display contract:

```text
0–12   original retail renderer/tables
13–19  extended glyphs using the exact retail double-digit rule
20     original retail F
100    relocated custom finish -> F
101    relocated secondary state -> solid
other  blank fail-safe
```

The timer remains completely on the retail path and works normally.

This is the current authoritative lap-tower implementation.
