# Stage 3B — Documentation Reconciliation and File Retirement

**Completed reconciliation — 13 October 2026 (from the supplied `Archive.zip`).** The six existing canonical subject files were read in full and updated *without replacing them with short summaries*. The Wiki remains the source of original instruction findings and test specifications. No GitHub/Dropbox files were changed by producing this package.

## Definitive canonical deliverables and retained source authority

The clean ZIP contains **full replacements** for the following existing pages, at their original paths and filenames:

```text
wiki/Waypoint, AI and Car Behaviour.md
wiki/Race, Car and Pit Runtime Structures.md
wiki/Race Presentation and Graphics Resources.md
wiki/Player, Driver and Car Data Structures.md
wiki/Live Race Memory and Vehicle Contexts.md
wiki/Further Investigation.md
wiki/Stage 3B - Documentation Reconciliation and File Retirement.md
wiki/Stage 3B - Fuel Damage and Native Pit Service.md  (one corrected permanent cross-reference)
```

The original six substantial pages' earlier sections, field tables, original source examples, code/ABI evidence, editor-related unresolved items and links were retained (except explicit identified corrections). The permanent deep source references already present in the Wiki and linked by `_Sidebar.md` are retained in full (the pit/fuel reference receives one replacement of a link to a retired page):

- [[Stage 3B - CPU Route Steering and Difficulty]] — complete original AI, nearest, CPU-mode, Turbo, yellow, original source bytes and SHA256 reference.
- [[Stage 3B - Fuel Damage and Native Pit Service]] — complete fuel, damage, native pit/CCR/service/routing references with hex extracts.
- [[Stage 3B - Original Race Effects and Event Tasks]] — original `$244` event task provenance and source-confirmed graphics producers.
- [[Stage 3B - Pass 58 Acceptance and Pass 59 Handover]] — accepted Pass 58 source-first executable handover.
- [[Stage 3B Pass 58 - Original MPG Fuel and Empty-Fuel Random Return]] — accepted owner Amiga diagnostic record (`RC=0`).

`AGENTS.md` already has the canonical full-page-replacement, anti-fragment and Wiki-first rules (connected Dropbox current root file inspected). It was **not present in the supplied archive**, so no ungrounded replacement is included. `_Sidebar.md` already links all four permanent subject references, the six canonical topics and sole [[Further Investigation]] backlog. It requires no replacement.

## Corrected source-level contradictions

- Native `$A3C8 CMP.W` followed by `$A3CC BGT.S` accepts pit-approach horizontal equality: **`abs(screenX−pickupCentreX) <= halfWidth`**, not strict `<`. The original Illinois 160/78 edge cases are X=81 excluded, 82 included, 238 included, 239 excluded.
- Original `$A9D2` normal committed-pit speed test uses `CMPI.W #$0100,$0246(A5)` followed by `BGT.S`: **`car+$246 <= $0100`** qualifies on speed; CPU bit 0 bypasses this check. Pit-box service-X difference remains **strictly `<3`**. Neither pit Route C nor a P-request alone proves commitment.
- Original `$A7D2` fuel multiplication loads a long spanning `car+$244.w` command and `+$246.w` current speed, then swaps before `MULU.W`: **signed command (`+$244`) is the operative low word**, not speed. Fuel `+$2E4` differs from collision damage `+$2D2`.
- `$9FF0` sets player upgrade **increments**, not proven initial purchased amounts. CPU mode uses original `player+$5F` and `car+$2DE` bit 0; `$A854` changes both angular stepping and corner acceleration tolerance, not a yellow-only top-speed scalar.
- `$AEBA` is an A/B **preference-pointer swap**, not an immediate linked steering-target rewrite. `$B0C0` excludes the appended boundary as a nearest-candidate record, though signed links may point to it. `$A4FE` reacquires targets on per-car phase.
- `$07` graphics have a native Turbo-use smoke producer, `$06` impact debris can follow opponent as well as wall collision; native event coroutines, pit service and warning production remain separate from P58 acceptance. Pass 58 is **Amiga-accepted** while several conditional diagnostics were simply unexercised.

## Files to delete from the existing `wiki/` (after installing the complete replacements above)

All **16** ad-hoc documentation fragments have been consolidated into the six current canonical pages. Delete these exact paths; do not keep a second route/pit/player/open-work reference under `-append`, `-merge`, `-fix` or `-correct` filenames:

```text
wiki/Further Investigation - AI bounded followups.md
wiki/Further Investigation - consolidate AI acceptance questions.md
wiki/Further Investigation - merge notes.md
wiki/Further Investigation - replace yellow difficulty item.md
wiki/Further Investigation - targeted merge.md
wiki/Live Race Memory and Vehicle Contexts - append fuel opcode semantics.md
wiki/Live Race Memory and Vehicle Contexts - append route search semantics.md
wiki/Live Race Memory and Vehicle Contexts - append.md
wiki/Player, Driver and Car Data Structures - append MPG and engine inputs.md
wiki/Player, Driver and Car Data Structures - correct upgrade increment claim.md
wiki/Race Presentation and Graphics Resources - append.md
wiki/Race, Car and Pit Runtime Structures - append.md
wiki/Race, Car and Pit Runtime Structures - fix X boundary.md
wiki/Waypoint, AI and Car Behaviour - append AI route preference.md
wiki/Waypoint, AI and Car Behaviour - append CPU corner drive and Turbo.md
wiki/Waypoint, AI and Car Behaviour - append nearest candidate and mode steering.md
```

The following **seven** per-round research pages have their substantive findings retained in the permanent three deep source pages (original research text/source extracts remain preserved there), with their critical source-level outcomes additionally reflected in the six canonical subject pages. Delete these seven from the Wiki:

```text
wiki/Stage 3B - Fuel, Pit Service and Damage Event Source Research.md
wiki/Stage 3B - Fuel Operand and Pit Gate Source Audit.md
wiki/Stage 3B - CPU Route Preference and Opponent Pace Source Analysis.md
wiki/Stage 3B - CPU Throttle, Turbo Availability and Yellow Pace - Research 2.md
wiki/Stage 3B - CPU Steering Authority and Difficulty Interpretation - Research 3.md
wiki/Stage 3B - Nearest Waypoint Search and Route Reacquisition - Research 3.md
wiki/Stage 3B - Native Pit Pickup, Service Exit and Graphics Effect Source Map.md
```

No corresponding Round 4 standalone live Wiki page exists in this archive; its full original research already resides on [[Stage 3B - Fuel Damage and Native Pit Service]].

## Temporary `research/` directory — retire in full after replacing Wiki pages

The archive's temporary `research/` folder contains **42 original `.bin` slices/Illinois fixtures, three source manifests/address files, seven test vectors/verifiers, two host-audit CSVs, one planning note and one README** (counts should be reconciled against directory contents if the user has edited after the supplied archive). Its source-verified instruction windows and SHA256 values are retained in the permanent three Stage 3B source reference pages; the Illinois fixture hashes and native route/AI matrices appear on [[Waypoint, AI and Car Behaviour]]. Original pit and fuel edge CSVs appear on [[Race, Car and Pit Runtime Structures]]. Pass59+ future implementation priorities and assertions are on [[Further Investigation]]. The original authority remains `whdload/data/Disk.1`, the accepted Pass 58 `.s`/HUNK/build/fixtures, and the canonical Wiki—not these working scraps.

Once the seven replacement Wiki files in this package have been installed, **delete the entire temporary `research/` directory**, including `evidence/`, `host-audit/`, `passes/`, `tests/` and its `README.md`. This does **not** mean the permanent repository `tests/` folder, original extracted fixtures in accepted Pass 58 packages, `whdload/data/Disk.1`, production source, Wiki graphic assets or preserved Stage 3B Pass-history pages.

**Important boundary:** temporary source-slice `.bin` files are reproducible source research copies, not a reason to remove original fixtures needed by the accepted assembler/verifier. The current handover has no live assembly implementation beyond owner-accepted Pass 58; no claim is made for Pass 59 acceptance.

## Verified original evidence addressing and file retirement practice

Original runtime source windows use `[start,end)` addresses. The complete main program derives from `Disk.1` using the existing File Imploder decoding path and the project's established runtime-image offset `+$1000`. The three permanently retained Stage 3B subject references embed hex source bytes, source lengths and SHA256 for **all source-slice `.bin` files** in the temporary research evidence list. The two retained original Illinois input fixture hashes, which were absent from those embedded-source sections, are explicitly on [[Waypoint, AI and Car Behaviour]]. Together these replace the transient source manifests while retaining independent regeneration/verification targets.

No file with a unique unpreserved original source finding is authorised for deletion. If Dropbox has changed since the supplied archive, apply this list against exact names and compare any newly appeared items rather than sweeping unrelated files. No operation here deletes files from the user's connected Dropbox or GitHub; the owner performs retirement after extracting this complete-page package.
