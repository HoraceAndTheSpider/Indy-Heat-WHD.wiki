# Indy Heat (Amiga) — Circuit Reverse Engineering Wiki

This wiki records the current stable reverse-engineering model for the Commodore Amiga version of **Indy Heat**, with particular emphasis on circuit resources, waypoint/path data, race behaviour and the requirements for a practical circuit editor.

The working retail image is the 901,120-byte `Disk.1` ADF. The current HTML5 research tool is **v0.6**, but its waypoint overlay predates the latest runtime findings and must not be treated as authoritative.

## Wiki pages

- [[Track Data and Runtime Setup]] — disk organisation, executable/runtime setup, circuit resources, race descriptors, track loading and coordinate projection.
- [[Waypoint, AI and Car Behaviour]] — the six-byte waypoint format, runtime decoding, route topology, progress/lap behaviour, AI route roles and editor rules.
- [[Further Investigation]] — only the remaining open questions and planned research/editor work.

## Current status

The project has crossed an important threshold for editor development.

The waypoint format is no longer based on a visual or arithmetic approximation. Live emulator captures prove that the six-byte waypoint records stored in the decompressed main image are converted in place by **bitwise complementing every byte** before race setup. The normal runtime representation is therefore known exactly for ordinary waypoint records.

A stored Illinois record:

```text
00 3E  FF 1C  FF F9
```

becomes at runtime:

```text
FF C1  00 E3  00 06
```

In other words:

```text
runtime_byte = stored_byte XOR $FF
```

This resolves the former apparent `NEG`, progress reversal and `+13` link rules. Those were useful numerical clues but are **not the game format** and should not be retained in implementations.

The runtime `+4.w` field is now also proven to be a genuine signed relative byte displacement to another six-byte waypoint record. The AI follows it directly with `ADDA.W 4(A0),A0`.

## Editor readiness

A useful next viewer/editor release is now justified.

The next stage can safely:

- decode stored waypoint records to their real runtime/logical representation;
- show stored and decoded values side by side;
- label Route A, B and C by their proved roles;
- expose genuine relative-link topology and validate its targets;
- expose the progress/checkpoint ordinal separately from its high-bit flag;
- use decoded logical values as the editing model;
- re-encode edited ordinary waypoint records with XOR `$FF` for controlled export/testing;
- remove the old affine/auto-fit waypoint model from v0.6.

This is best treated as a **decoded topology inspector and experimental logical waypoint editor**, rather than a complete new-circuit compiler. Direct production ADF write-back should remain gated by the items listed in [[Further Investigation]], especially descriptor iteration semantics, sentinel/decode scope, exact waypoint-to-projection setup and round-trip WHDLoad validation.

## Stable circuit model

Each circuit is represented by four principal compressed resources plus race/waypoint data held in the main program image:

| Layer | Format | Purpose |
|---|---|---|
| Background | 320×256, 5 bitplanes (`$C800`) | Circuit artwork |
| Foreground | 320×256, 1bpp (`$2800` / `$2804`) | Behind-scenery / occlusion mask |
| Surface | 160×112, 2bpp (`$1180`) | Normal, collision/recovery and two slowdown classes |
| Recovery | 40×28 bytes (`$0460`) | Collision recovery / heading field |
| Routes | Three descriptors of six-byte records | AI routes and race progress/checkpoint system |

The route roles are:

```text
A = normal AI racing line
B = alternate normal AI racing line
C = CPU pit/service route
```

Human-controlled cars also use waypoint progress data for lap/checkpoint validation even though they do not use the AI steering path in the same way.

## Evidence standard

The wiki distinguishes stable findings from future investigation by structure rather than by repeating confidence labels throughout every page.

Stable pages contain findings supported by one or more of:

- direct 68000 code access/use;
- exact data arithmetic;
- controlled emulator memory captures;
- live read/write/execute watchpoints;
- agreement between static data and runtime behaviour;
- objective projection/road-surface validation.

Anything still requiring proof or fuller naming belongs only in [[Further Investigation]].

## Important superseded interpretations

Do not reintroduce the following earlier assumptions:

- resource `+2` as a 1bpp mask;
- resource `+3` as a bitmap mask;
- skipping four leading bytes from `$2804` foreground resources;
- pairing circuit artwork and race records by simple list position;
- treating race `+$6A` as a direct screen-flip switch;
- fixed affine waypoint projection such as `X×2` / `Y+128`;
- connecting waypoint records merely in storage order;
- treating stored `+4.w` values directly as runtime links;
- the old `NEG / NOT / +13` waypoint-normalisation approximation.

The current model supersedes those interpretations.
