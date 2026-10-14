# Indy Heat — Stage 3B Pass 69: Pit Car Collision Object Reintegration

**Candidate built:** 14 October 2026. **Real Amiga status:** UNTESTED. **Accepted baseline:** Pass 68 (`RC=0`, `P68 CORE: retail update order executed`, `P68 AB: native A/B switch observed`, `P68 RNG: original random state advanced`). This is the **last planned executable pass before a comprehensive new-thread handover**, which must incorporate the owner's P69 test.

## Source authority and reproducibility

- User-supplied original `Disk.1`: 901,120 bytes; SHA-256 `db8c8cebf6ceb0392ababb04c503a2dab1228ea3788ec148b8ffa46adf2775a0`.
- Original File Imploder programme decoded from disk `$2C00`: **73,834 bytes**, SHA-256 `f17172dab27fa5b33fc61ee26a8efe9a0628ca5fab8806c38b0a27e967c09e1c`.
- Complete `tests/Stage_3b_Pass69.s`, `tests/build_pass69.py`, `tests/decode_disk.py`, `tests/fixtures/`, original `tests/resource_39.bin`, AmigaOS HUNK `tests/Stage_3b_Pass69`, and `tests/README_Pass69.txt` in this package. Original `Disk.1` itself remains under `whdload/data/` in the owner's repository and must be independently available next thread; its decoded main image is bundled for opcode parity.
- The owner determines native Amiga acceptance; local assembly and checksum checks **do not** establish that collisions occur in all overlapping cases.

## Diagnosis: why a car could pass through another during pit servicing

The accepted P68 TaskRound unlinked each car's original scene/collision node at the start of its tick through the already extracted `$A76E` routine. For ordinary road-going cars, its live `$A6FE` update then executed wheel geometry and **original `$AD0E` opponent traversal**, followed by original `$A73E` doubly linked object-list admission into `A6+$3DB6`.

The **committed pit** path took a separate host scheduler branch: `HostAdvanceCommittedPitBox` (original `$A53E`, `$A5A8`, `$A5F4`, `$A6A8`, `$A6D6` leaves) and **directly yielded**. Because it never called `$A73E`, the committed vehicle ceased to participate as an opponent in the original broad-phase queue. The pit movement changed native `car+$250/+$254/+$258` but skipped the equivalent AAB0 writes to the associated object node `car+$220+8/+A/+C`. These are genuine standalone host integration omissions, not defects in original collision force constants.

## Pass 69 implementation and exact source classifications

| Retail original | Bytes | P69 change / classification |
|---|---:|---|
| `$AAE6–$AAFB` | **22 newly live unique original-address bytes** | **ORIGINAL / LIVE**, identical to retail source; reuses the AAB0 object writer's `LEA car+$220` and three native X/elevation/Y word copies. The standalone leaf adds one **HOST-adapted `RTS`** to permit a call without applying AAB0 movement a second time. Fixture `Stage3B_Original_AAE6_AAFC.bin` matches the owner-supplied original programme, and the *emitted* first 22 machine-code bytes are independently compared. |
| `$AB68–$AB95` | Previously extracted | **ORIGINAL / LIVE, reused in an additional path**. Four original wheel-geometry calculations and original `$AD0E` opponent traversal now run after committed-pit movement, rather than being skipped. |
| `$AD0E–$AEB8` | Previously extracted | **ORIGINAL / LIVE, reused**. Original pair broad phase, wheel overlap selection, car-to-car separation, speed/heading and opposing-vehicle continuation are unchanged. No added impulse formula. |
| `$A73E–$A76B` | Previously extracted | **ORIGINAL / LIVE, reused**. Pit cars are re-appended to the same native collision object root as road cars after position sync and opponent checking. |
| `$AB96–$AC54` | Previously extracted | **Not added to committed-pit host branch**. Original AB96's `BTST #2,car+$2DE` gates *wall/surface* responses. The host may release the pit commitment during the same interim tick; applying wall rebound after that release could be an invented side effect. This must ultimately be settled by restoring native `$A336` coroutine scheduling. |
| P69 `PITOBJ`, `PITPAIR` probes | Host | **TEMPORARY read-only instrumentation**, not retail source. `PITOBJ` counts pit-object reinsertion ticks. `PITPAIR` records (a) an original `$AD0E/$AD6A` impact from the committed car and (b) an original `$AD6A` impact *against* a committed opponent, after original car heading modification. It does not increase an artificial collision force. |

**New distinct source verified and executed:** **22 bytes**. This should not be misrepresented as a substantial byte-count gain. The higher-impact change is that already verified original code for **all wheel geometry, opponent-pair traversal, impulse and object-list management** now executes on a previously bypassed live class of cars. The overall original scheduler is **still incomplete**. Code staged but not executed counts as zero.

## Amiga test

Copy `tests/Stage_3b_Pass69` and `tests/resource_39.bin` to one Amiga folder. Start the executable, let at least one CPU car approach and commit to the pits (leave **F off** initially), and deliberately drive manually controlled Red into or alongside a pitting car. Use **T** for manual Red, Left Shift throttle, Left/Right steering, Space/Up Turbo, **P** optional Yellow pit request, **F** non-retail all-car service and **G** comparison update toggle. Right mouse exits. Run `Echo $RC`.

New appended CLI diagnostics:

- `Stage 3B P69 PITOBJ: native pit object linked` — **at least one** committed pit task has called the original position mirror, `$AD0E` path and original `$A73E` list append. If absent, the test did not cover the new path.
- `Stage 3B P69 PITPAIR: native pit impact seen` — an original impulse was reached with either a pit car as active subject or a pit car as the opposing target. If absent, there is **no positive evidence** of an original pit-area impact; it is **not** a compile failure.

Record whether manual collisions are now observable with cars in pit approach, lift, service and departure, whether they still pass through while contact is demonstrably eligible, and whether the pit car can be bumped away from its slot. The last outcome is not guaranteed until the full retail pit task is active. Include complete CLI report and `RC`.

## Native architecture remaining for the next thread

1. **Original cooperative scheduling**: remove host tick/priority bridge; restore `CD02/CD08/CD0C` root generation, context transitions and original `A2F4 -> A336 -> A6FE` car-control sequence. Native `$A336..$A381` mode/service branch is the crucial missing lifetime boundary; do not directly call yield-based coroutines synchronously. Original preflight source for this is already in the canonical [[Live Race Memory and Vehicle Contexts]], [[Race, Car and Pit Runtime Structures]], and [[Stage 3B - Fuel Damage and Native Pit Service]].
2. **Full pit**: `A9D2` genuine human speed threshold **`<= $0100`** (CPU mode bit0 bypasses), `A336` Y-band and native A/B/C decision, `A53E` box approach, **original scheduled** `A640..A6A7` service/crew lifetimes, native `A6D6` exit, original automatic facing, early human release, pit-crew injury and collisions. Current host still compresses time/movement and does not guarantee original retail pickup/animation. No invented slowdown or pit snapping.
3. **Car collisions**: compare all four object-node links and mirrored world coordinates; retain original double-linked `A6+$3DB6` queue and original `$AD0E–$AEB8` contact routine. P69 repairs a known omission, but there may be other pass-through cases or sprite-vs-wheel collision perception differences. Preserve original contact cooldown and scheduling timing.
4. **Effects and race presentation**: original B1A8/B4A0/B520/B3EA coroutines (pit crew, debris, Turbo smoke, fire), C780/C790 task allocation and original event scheduler/render/audio. Source bytes staged is **not** executing effects. Resource banks `$05`, `$06`, `$07`, `$0A` identified; original HUD/refill/Turbo source has not been fully wired.
5. **AI**: native `$AEBA` conflict preference swap remains unobserved by dedicated `PREF` counter even though **actual A/B changes** are confirmed. Erratic CPU behaviour may resolve through scheduler/route timing. Do not replace source algorithms with tuned host logic.

## Important test history and handover condition

- **P58** accepted `RC=0`, original full four-car racing baseline, collisions, surfaces, waypoint/laps.
- **P59–P63** accepted `RC=0`, CPU mode/A-B candidates, original fuel, Turbo and pit-service leaves and compact telemetry. P63 fixed stale `P60` text in status output.
- **P64–P67** accepted `RC=0`: more native task, pit and collision-source functions. P67 completed original `$AE0E–$AEB8` two-car tail and observed an actual A/B switch.
- **P68** owner accepted `RC=0`: native car update order, original fuel RNG state advancement, red boundary stop, and again native A/B switch. Owner still observed an occasional pass-through, possibly near pit entry.
- **P69** candidate; no Amiga result yet. **After owner posts P69 result, deliver a comprehensive next-thread handover** with accepted baseline and precise file requirements. GitHub/Dropbox remain read-only; owner controls commits and tests.

**Documented TEMPORARY seams**: `HostAdvanceCommittedPitBox` service timing (still present); `HostP60InputSourceClassification` input-source switching; `Host_C7C6_EventAllocator` bounded event slot pool; manually provided pit test P; non-retail F field refuel; host G comparison; placeholder audio/rendering; interim source-exact pit-object mirror with synthetic independent RTS. These cannot silently become the final FLTF engine.
