# Stage 3B Pass 32 — Route Cadence and Engine Speed Cap

**11 October 2026. Native Amiga candidate; owner runtime acceptance pending.**

Pass 27 remains the last owner-accepted build. The owner's Pass 31 screenshot reads `FAIL: original route state absent` and `PIT: Route C selected, pickup not reached`; visible facing remains erratic. The screenshot is authoritative. Pass 32 increments the version despite Pass 31 failure, as requested.

## Fault and correction

The exact original `$A4FE..$A53D` routine first writes the selected route descriptor to `car+$2F2`. It then gates nearest-point acquisition on `(A6+$18EC & 3) == car+$278`. Only the matching car gets new `+$2FC` and `+$300` waypoint pointers. The standalone host previously assigned `$18EC` during each initial admission; after the fourth car, it stayed at 3 throughout live running. Yellow is car 2. A Route C descriptor could therefore be selected while yellow still steered to an old A-route target. The Pass 31 PIT text only established descriptor selection, not target rebinding.

Pass 32 advances the host-owned `$18EC` word by one before feeding the four cars on each live tick. The original `$A4FE` one-car-at-a-time gate and exact `$B0C0` nearest scan are unchanged. The A/B persistent linked-target path also remains; it does not run a nearest scan for every car on every frame. This correction allows the original C acquisition to occur during the P diagnostic path, but Amiga observation is still required to establish whether yellow reaches the pickup.

The host's fixed live speed cap is also replaced at car admission by an exact original `$A260..$A275` 22-byte block. It computes both `car+$24A` and `+$24C` from `player+$E2` using the retail add-and-shift operation. A synthetic `RTS` bounds this extracted fall-through block as a callable leaf. The preflight test values remain unchanged. This is a source-backed speed correction, not arbitrary timing or graphical rotation smoothing.

## Verification and boundaries

The enclosed mechanical builder checks byte identity of `$A260..$A275`, `$A4FE`, `$B0C0`, `$A854` and other carried original slices, plus the new live `$18EC` increment. It produced a standard Amiga HUNK candidate and passed structural checks locally. This does **not** establish Amiga runtime success; no `$RC=0` or visual correction is claimed before the owner's test.

Retained original sections include the coroutine scheduler, A/B/C route data, `$A1B6` initial A/B choice, `$A3A2..$A53D` CPU route/heading/waypoint logic, `$A854..$A98B` handling and control, `$AA5A..$AB21` speed/movement, `$B042` vectors, `$B082` projection, `$C878` direction lookup, original `$38` frames, `$39` backdrop and `$3A` foreground mask.

Host adapters remain for AmigaOS screen/resource setup, the shared scheduler-slot timebase, P-to-bit-7 diagnostic request, original-format input mailbox, projected pickup-band publication, bounded waypoint arrival, and unresolved opponent/service/finish closures. P is **not** the original fuel/damage service-demand producer. Route C is a legitimate lap/branch/rejoin graph; descriptor selection and pickup acquisition do not prove service commitment or return. Original `$AE10..$AE46` switching and `$A53E..$A59E` commitment remain to be integrated.

Run `tests/Stage_3b_Pass32` from `tests/`, press P while the window is focused, then right-click to exit. A screenshot of both status lines (and `Echo $RC`, if possible) is sufficient; no Amiga copy/paste is needed. Report visible facing and yellow's pit approach separately from the diagnostic text. GitHub and Dropbox were not modified.
