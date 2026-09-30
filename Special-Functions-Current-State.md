# Special Functions — Current State

State at the end of the 30 September 2026 thread.

| Special Function | Current known version | Notes |
|---|---:|---|
| Rough Track | 0.4.0 | Existing procedural rough-track drawing tool. |
| Alternate Curbs | 0.1.2 | Existing. |
| Random People | 0.1.1 | Darkest non-grey family shadow falls back to dark grey index 4. |
| Pit Wall | 0.1.0 | Existing rectangle-based pit-wall island. Foreground split should be rechecked against the now-explicit mask polarity before relying on it. |
| Gravel Trap | 0.2.1 | Original Gravel Trap restored and kept separate from Run Off Areas. |
| Run Off Areas | 0.1.0 | Separate dune/sand-focused tool; do not overwrite Gravel Trap again. |
| Water | 0.1.2 | Existing. |
| Trees & Bushes | 0.1.5 | Latest pass fixed edge placement clipping. Standard tree artwork should remain frozen unless a specific bug is reported. |
| Tyre Wall | 0.1.1 | Continuous staggered area rows; Foreground/Surface options. Foreground polarity should be audited once, narrowly. |
| Mesh Fence | 0.1.3 | Line/curve/pencil fence; selectable top line; perspective height taper; Foreground/Surface options. Foreground polarity should be audited once, narrowly. |
| Overhead Advert Board | 0.1.6 in v0.188 candidate | **Known bug: Foreground polarity is inverted. Fix first.** |

## Current editor packages

### v0.187

Last editor state before the Foreground/history core pass. Key work included External Overlay re-align/tilt fixes.

### v0.188 candidate

Package name:

`IndyHeat_Editor_v0.188_Foreground_History_FixedBrush_OverheadFix.zip`

Changed files:

- `app/index.html`
- `app/backdrop-brush-ui.js`
- `app/brush-library.js`
- `app/special-functions-host.js`
- `app/special-functions/overhead-advert-board.js`
- `app/README.md`

Intent of v0.188:

- consolidate Backdrop multi-layer Undo/Redo so an old Backdrop action cannot erase later Foreground changes;
- make fixed-position custom brushes/HUDs honour Brush Manager Foreground/Surface metadata;
- document Foreground polarity;
- correct Overhead Advert Board near/far support handling.

User testing immediately proved that the Overhead Advert Board polarity was still backwards because the v0.188 documentation itself stated the wrong raw-bit meaning.

Therefore v0.188 is **not an accepted finished baseline**. Preserve the targeted history/fixed-brush work for testing, but fix the board polarity before further Special Function development.

## Next Special Function workflow

After the Foreground/history pass is accepted:

1. continue adding/refining Special Functions one module at a time;
2. use contact sheets when procedural appearance needs visual review;
3. keep plugin-specific controls concise; detailed explanations belong in the Wiki;
4. prefer native Indy Heat palette logic and direct supplied source brushes/references;
5. do not make a core editor change for every plugin refinement.
