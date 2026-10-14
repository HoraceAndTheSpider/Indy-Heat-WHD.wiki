# Stage 3B Pass 26 — live four-car original physics / CPU direction integration

**11 October 2026.** Native Amiga runtime acceptance pending. Owner accepted Pass 25 (`PASS`, `$RC=0`) and requested a substantially larger functional step per deliverable.

## Functional scope

Instead of another isolated 68000 instruction-fragment test, Pass 26 turns the previously accepted bounded four-car scheduler and car physics into a continuously running **Illinois live-motion demonstration**:

- Four retail-format `$31A` car tasks, allocated in the private host arena, continue yielding and resuming through original `$CD0C`; the original `CDF4` scheduler admission still establishes the tasks.
- The unmodified original `$C878..$C8D1` CPU direction routine and its full 1024-byte `$C8D2` lookup table calculate the course toward each car's original Illinois linked waypoint target (`car+$300`).
- The unmodified original `$A412..$A43D` turn/drive comparison calculates original input-control bits 7 (drive), 1 or 3 (turn). The host feeds these as an original 16-bit control word through each driver's existing `player+$20` pointer.
- Each car task continues through its existing original `$A87E/$A8A0` control profile, `$AA5A` speed, `$AAB0` world movement, and `$B042` vector mathematics.
- The host waypoint arrival adapter now advances the *original signed six-byte waypoint links* only when the car is within ±7 integer world units of its current target, rather than unconditionally traversing one link per scheduler pulse. The bounded smoke tests still use the original four-link fixture behaviour; the live-mode branch is enabled **only after those tests have passed**.
- The existing exact original `$B082` world-to-screen projection, `$AB2A` normal `$38` car-frame selector, plane-major pixel graphics, 32-colour race palette and original Illinois `$3A` foreground permit mask are used to draw all four cars from their actual world positions.
- A `graphics.library/WaitTOF`-paced host loop schedules four tasks every other vertical blank (maximum approximately 25 scene updates per second on PAL) and redraws the screen. This is not the original interrupt/Blitter/Copper pipeline and is not a fixed performance claim for a stock machine.
- Diagnostic waypoint lines are omitted from the live display; they are not retail race artwork.

The original `$481C..$489D` pre-service rendering staging and `$B79C..$B7AD` command-queue writer native tests from P23–25 remain in the initial regression tests; the rendered scene still uses the accepted direct five-bitplane output adapter, not the original retail command consumer.

## Clear boundary: original vs host code

**Original Indy Heat:** 68000 scheduler/car-control/speed/movement, CPU direction and steering comparison, signed waypoint graph, car frame selector, graphics/palette/foreground assets.

**Host adapters (not yet extracted):** automatic controller-input producer, ±7-waypoint arrival window, fixed update pacing, Intuition display creation, background restoration and per-pixel five-plane car plotting. **This is not full retail AI**: original A3A2 CPU state machine, collision resolution, real lap/position progression, turbo, pits, race interrupts and complete retail Blitter render-command consumer are not integrated. Original lap logic still has bounded tests only.

## Event contract and visual observations

Run `Stage_3b_Pass26` from an AmigaDOS directory with the **original unmodified 51,200-byte** `resource_39.bin` backdrop. Its presence in the existing work directory is required: the ZIP includes all smaller source/derived input fixtures but does not duplicate this already supplied image.

The screen should open and show four Indy Heat cars **continuously moving** through the Illinois display. Perspective/heading change with their actual per-car world positions and headings. Occlusion uses exact `$3A`.

`LMB`: toggle a **display-only** fixed red car at the clicked screen point, then restore its real live projection on the next left-click. This preserves the accepted foreground visual tester without rewriting the actual red-car world position. The other three cars always follow live projection.

`RMB`: close. `echo $RC` should report `0`; expected message:

```
Stage 3B P26 PASS: original four-car live racing demo.
```

On failure native test should return nonzero/`FAIL`. Static HUNK/byte-identity/fixture checks are not proof of runtime, motion direction, animation speed or colour correctness; **the owner's real Amiga test is authoritative**.

## Next integration target

Replace host synthetic waypoint arrival and input producer with original complete A3A2 CPU state machine and original proximity/steering/collision interactions, then integrate the retail Blitter render-queue consumer. Validate continuous actual racing before advancing the pass number.

## Pass 26 revision after native `$RC=20` (not yet owner-confirmed)

Native owner test of the initial four-car integration reported `P26 FAIL` and `$RC=20`. The original passes 1–25 remain accepted. The Pass 26 correction isolates the original A8A0 no-throttle branch into a live-only host-side boundary rather than the hard-error stub used in bounded smoke tests. The host does not claim to have extracted `$ACD8`; the original A412 steering gate and AA5A/AAB0 physics are retained. The new failure output distinguishes preflight, display initialisation/first draw, and live update/redraw so a further Amiga issue can be localised without rerunning the original source investigation. Actual four-car animation and `PASS/$RC=0` require a new owner runtime test.
