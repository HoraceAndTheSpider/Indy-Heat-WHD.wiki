# Stage 3B Pass 31 — original handling and Route C probe

**11 October 2026. Native Amiga candidate; owner runtime acceptance pending.**

The owner rejected Pass 30: visually unchanged erratic facing, main line
`FAIL: original route state absent`, PIT line `P received, original state
unchanged`. Those are authoritative observations. Pass 31 increments the
version as requested even if the previous candidate was unsuccessful.
Pass 27 remains the last accepted baseline.

## Source-backed diagnosis

The Pass 30 live test retained a fixed `car+$248.w = $0800` value from a
bounded steering test. In the retail update, `$A6FE` calls `$A854` immediately
before `$A87E`. Retail `$A854..$A87D` computes `+$248` from the player's
Tyres field `player+$A0.w`, with a `$0280` base, optional CPU-mode multiplier,
and final right shift. The exact 42-byte instruction block is embedded in
Pass 31 and compared byte-for-byte by the mechanical builder. The live task
now executes it before `$A87E` each update, and live admission calls it before
the first host control feed. This restores an original steering magnitude;
it is **not proof** that the visible facing issue is resolved. The accepted
bounded preflight tests retain their own fixed test value.

Pass 30's P handler only incremented an event counter and changed a host
boolean that no car-update path read. The absence of a route transition was
therefore expected, independent of the Amiga keyboard. Pass 31 deliberately
uses P as a *test injection*: for the yellow car only, after the P event,
the host sets original `car+$2DE` bit 7 before invoking original `$A3A2`.
This is the original branch input, but **not** the retail fuel/damage/service
demand producer. No host code writes `car+$2F2`, `+$2FC`, `+$300`, `player+$26`
or a Route C descriptor on P. The original `$A3A2→$A4FE/$B0C0` path must
select the route if its conditions are met.

The new `visualCSelections` event counts only a post-P active descriptor
change for the yellow car to `race+$18` (Route C). Other A/B switches no
longer satisfy the PIT diagnostic or success gate. The pickup/approach count
is likewise yellow-only and post-P. Its preconditions are checked before
the A/B-versus-active-route branch: when C is active, that branch would
otherwise bypass an approach counter placed only under a stable A/B route.
P auto-repeat does not restart the test.

## Expected Amiga interpretation

- If facing materially improves, the fixed `$0800` handling seed was a real
  contributor. Remaining erratic facing would still implicate target/link
  progression, speed/heading integration, or other host seams.
- `P received, Route C not selected` means the key event and diagnostic bit
  injection occurred, but original `$A3A2/$A4FE` did not write the C
  descriptor. This is a route-state failure, not a keyboard failure.
- `Route C selected, pickup not reached` proves the original descriptor
  choice occurred after P, but says nothing about complete pit entry.
- `original pickup approach activated` means the original `$A3A2` pickup
  steering branch was invoked in the host-published pickup rectangle.

`$RC=0` requires Route C selection plus yellow pickup approach after P.
Even then it means only that those **bounded test conditions** passed; it
does not certify service commitment, repair, release, or rejoin. A nonzero
result must not print PASS. A genuine live control or rendering failure has
its separate main status line.

## Original code retained and host adapters

Pass 31 retains the accepted original scheduler, car tasks, `$A1B6..$A1DF`
A/B initializer, `$A3A2..$A491` CPU control and progression sections,
`$A492..$A53D` lap/cadence/acquisition, `$A87E..$A98B` input/steering,
`$AA5A..$AB21` physics/movement, `$B042..$B065` vector lookup,
`$B082..$B0BF` projection, `$C878..$C8D1` direction lookup and table,
original `$38` frames, `$3A` masking and `$39` Illinois backdrop. The
newly live `$A854..$A87D` block is byte-exact retail code.

Still host-owned: screen/resource setup, fixed pacing, P key mapping,
the diagnostic bit-7 injection, projection/pickup-band publication,
original-format input mailbox, ±4-world-unit waypoint-arrival bridge,
`$AEBA` opponent callback, unresolved nested `$A99E/$A98C` services,
and finish/cleanup callbacks. Retail `$AE10..$AE46` route-switch closure,
`$A53E..$A59E` service commitment, fuel/damage producer and completed
service/exit remain unextracted. Bit 7 also participates in retail task
suspension; a yellow car that stops after P is important evidence of this
missing closure, **not** a successful pit stop.

Route C remains a legitimate lap-chain plus branch/rejoin graph and is not
reduced to an isolated pitlane. GitHub and Dropbox were read-only.

Run `tests/Stage_3b_Pass31` from `tests/`, press P once while the window is
active, right-click to close, and report both status lines, `Echo $RC`,
whether yellow moves after P, and whether facing changed visibly.
