# Suggested additions to `Waypoint, AI and Car Behaviour.md` (append within AI/route sections)

> **Merge with the latest pushed page; DO NOT replace it wholesale.** Round 3 corrects two previous descriptive inaccuracies and adds only proven source-level facts.

## Original nearest-waypoint selection is NOT link traversal

The source at `$B0C0..$B105` scans `route+$08.w` *ordinary* six-byte records contiguously from `route+$00.l`, after passing through a `DBRA` **before** checking the first candidate. It does **not** scan the appended boundary as one extra record. In Illinois, the physical candidate indices are A 0–45, B 46–91, C 92–136; the boundary records at 46,92,137 remain valid **link** targets but are not independently eligible as nearest candidates. A previous Pass 58 comment describing the scan as 'ordinary plus boundary' is incorrect.

The original scan first requires Manhattan distance `abs(dx)+abs(dy) <= 48`, then minimises squared distance `dx²+dy²`. Equal-distance ties retain the first **physically stored** ordinary point. This order is different from the waypoint's explicit signed-link traversal. If nothing lies within the bound, the search returns the initial descriptor A0 unchanged, not NULL or a fallback point; caller `$A4FE` still treats it as a record, creating a malformed-target risk with sparse custom graphs.

`$A4FE` always updates selected descriptor `car+$2F2`, but only refreshes closest node `+$2FC` and linked next node `+$300` when `(A6+$18EC & 3)==car+$278`. Instrument candidate/descriptor/next node separately when validating A/B swaps or pit departure.

## Generated CPU mode increases turning authority as well as bend tolerance

`$A854` writes Tyres-derived `car+$248.w`, 50% larger in generated mode (`car+$2DE` bit 0). `$A412` compares scaled heading error against this value when deciding whether to retain acceleration. **Separately, `$A8A0` uses exactly the same `+$248.w` as the signed increment/decrement applied to `car+$272.w` for steering bits 1 and 3** (subject to global steering gate `$42A4`). Thus CPU mode changes both willingness to accelerate during turns and per-update angular steering step; the earlier note implying it does not directly alter heading is superseded. These are mode-dependent effects, not a yellow-only numeric 'skill'.
