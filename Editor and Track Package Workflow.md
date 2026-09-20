# Editor and Track Package Workflow

This page describes the current browser editor and package workflow.

See also:

- [[WHDLoad Runtime Overrides and Custom Track Loading]]
- [[Race, Car and Pit Runtime Structures]]
- [[Race Presentation and Graphics Resources]]
- [[Further Investigation]]

## Current editor

The latest local editor build is **v0.36**.

At the time this documentation was prepared, repository master still showed v0.32. If current master has since advanced, current master supersedes that historical note.

The application should continue to use canonical production files rather than new version-suffixed corrective layers.

## Top-level modes

Since v0.34 the application has two mutually exclusive top-level workspaces:

- **Circuit Editor**
- **Playlist Editor**

Playlist authoring is not buried in the Circuit Editor side column.

## Circuit editor modes

The established circuit mode order is:

1. Backdrop
2. Foreground
3. Surface
4. Waypoints
5. Recovery
6. Race
7. MiniMap
8. Map

These modes are mutually exclusive where appropriate.

## Foreground editor

Foreground is the 320×256 1bpp occlusion/bridge mask.

The established drawing tools remain available, including foreground/clear painting and the fixed 1px-on / 1px-off hatch pattern.

### v0.36 — Invert layer

Foreground mode now includes:

**Invert layer**

The action:

- flips every bit in the complete `$2800` foreground bitmap;
- therefore swaps foreground and clear everywhere;
- preserves the optional four trailing bytes in `$2804` resource variants;
- refreshes the live display immediately;
- participates in normal Undo/Revert/dirty state;
- is visible only in Foreground mode;
- leaves Surface editing unchanged.

Because it modifies the same live resource buffer as normal painting, raw foreground export and circuit ZIP export use the inverted data directly.

## Waypoint editor

### v0.35 — Flip all waypoints L/R

Waypoint mode includes:

**Flip all waypoints L/R**

The requested transform is:

```text
screen X = 320 - screen X
```

for every point on Routes A/B/C.

The implementation mirrors in projected game-screen space through the established A082 projection/inverse solution rather than negating stored X directly.

Preserved fields include:

- Y;
- progress/sequence;
- AI Turbo flag;
- link delta/topology.

The action uses normal waypoint edit bookkeeping and is compatible with existing export/revert behaviour.

## Playlist editor

The editor writes the established IHPL championship format.

Current runtime constraints:

- event count: 11;
- circuit IDs: `0..99`;
- lap override: `$FFFF` inherit or `1..20`.

Import accepts IHPL v1 and v2. Export writes v2.

The retail v2 reset sequence is:

```text
0,5,1,2,3,4,6,7,8,9,5
```

The event-count word is already part of the file format, but WHDLoad currently requires exactly 11 events.

## Circuit package

A current circuit package is rooted at:

```text
circuit_xx/
```

and uses:

| File | Purpose |
|---|---|
| `background.bin` | 320×256 track bitmap |
| `foreground.bin` | 1bpp foreground/occlusion mask |
| `surface.bin` | 2bpp surface map |
| `recovery.bin` | recovery-direction grid |
| `preview.bin` | Gasoline Alley MiniMap source |
| `waypoints.bin` | IHWP v1 routes |
| `race_setup.bin` | race/pit/setup fields |
| `presentation.bin` | IHPR presentation data |
| `name.bin` | optional Gasoline Alley circuit name |
| `template.bin` | optional/explicit retail structural template |

`template.bin` is a big-endian word `0..9`.

`name.bin` remains `$12` bytes: 17 display bytes plus NUL.

The WHDLoad test-33 memory redesign does **not** require an editor package-format change.

## Race setup notes

The editor can author the established race/pit/start/flag/HUD/lap/name data.

Two structure labels remain deliberately conservative:

- `race+$6A.w` is known to mirror local grid-car X when negative; it is not proven to be a complete heading angle.
- pit record `+$14.w` remains semantically unknown until its game consumer is traced.

Do not present either field with a stronger meaning than the code supports.

## Small future editor requests

Routine UI/editor changes should be handled as **targeted tasks**:

- inspect the owning module only;
- change the smallest canonical file set;
- increment the editor version;
- update changelog/README as needed;
- deliver only complete changed files;
- do not start a repo-wide reverse-engineering pass.

See `AGENTS.md` for the full targeted-task workflow.
