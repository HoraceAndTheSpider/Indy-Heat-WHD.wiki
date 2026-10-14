# Stage 3B Pass 33 — Original Pit Commitment and Box Movement

**11 October 2026. Accepted on Amiga for original pit-box arrival only.**

The owner's Pass 32 test printed `PASS: Route C and pickup reached` and `PIT: original pickup approach activated`. Yellow visibly entered the pitlane, but then circled without settling at its pit position. Facing was somewhat improved but remained erratic. Pass 32 therefore achieved the bounded Route C/pickup test, not a complete pit stop.

## Source-backed cause

In the retail program, `$A9D2..$AA1B` decrements `car+$2FA` and, when the timer, speed, pickup-band and selected-pit-X conditions agree, executes `BSET #2,car+$2DE` at `$AA14`. That bit means the car has committed to the pit-box state. Pass 32's live host set bit 2 on every frame as a generic "live" marker. The original routine explicitly skips a car whose bit 2 is already set, so the retail commitment could never be observed. The original `$A218` initializer also seeds the countdown word to `$0190`; the prior host did not reproduce that seed.

Pass 33 removes the host's per-frame bit-2 write, clears it on live admission, applies the original `$0190` timer seed, and calls the exact 74-byte original `$A9D2..$AA1B` leaf after normal live movement. This is a genuine original service-state transition, not a host write to the Route C descriptor or pit pointer. P remains only a diagnostic injection into the original bit-7 request input.

After bit 2 is set, the task temporarily leaves the road-physics/waypoint path. It executes the exact original `$A53E` speed-zeroing pair, exact `$A55E..$A57D` 16.16 quarter-step toward `car+$2EA`'s service coordinates, and exact `$A58A..$A59F` snap/velocity clear when both movement steps become zero. The host yields once per iteration in place of the retail `$A6E6` nested timing callback. This bounds the extraction without approximating the position arithmetic. The remaining `$A53E` flag/service callback prelude and `$A6E6` closure are **not** claimed as executed.

## Test meaning

The PIT line now differentiates four checkpoints: P delivery, Route C selection, pickup approach, original bit-2 commitment, and arrival at the selected pit box. `$RC=0` and `PASS` require all five after P. A car reaching the box is not yet repaired, refuelled, released or rejoined to A/B. The diagnostic reports "service pending" explicitly.

The original `$A9D2` alignment condition is strict: speed under `$0100` (unless another original state bypasses it), vertical pickup-band bit 1 set, and integer X within fewer than three units of the selected pit service X. The initial `$0190` timer can defer commitment, so the owner should allow yellow to continue after pressing P before exiting. If the status remains "pickup seen, service not committed", that is actionable evidence that original alignment/timing or the host-published pickup state still differs from retail.

The local mechanical builder verifies the extracted original byte slices and emits a normal Amiga HUNK candidate. It does not validate Amiga execution. Retained original scheduler, A/B/C waypoint code, steering, movement, Illinois graphics, `$38` frames and `$3A` masking remain. Host-owned screen setup, `$18EC` cadence timebase, P request, input mailbox, pickup projection, bounded waypoint arrival and unresolved service/return callbacks remain. Full `$AE10..$AE46` switching, actual repair/refuel and A/B rejoin are future work. GitHub and Dropbox were not modified.

Address correction to the carried Pass 32 notes: the 22-byte retail engine-cap slice begins at `$A262`, not `$A260`, and ends at `$A277`. Pass 33's code and builder use the verified address. Its instruction bytes and runtime behaviour are otherwise unchanged from Pass 32.

## Owner's accepted Pass 33 Amiga result (11 October 2026)

```text
Stage 3B P33 PASS: original pit box reached
Stage 3B P33 PIT: original pit box reached, service pending
```

Yellow reached its selected pit box; it had no exit option. Movement/heading remained jittery. These observations supersede the earlier pending candidate wording, but do not establish original repair, refuelling, or a full pit stop.
