# Foreground / Occlusion and Multi-Layer Editing

## Authoritative Foreground polarity

The browser editor's Foreground layer is a 320×256 1bpp mask. Do not infer its meaning from the words `0`, `1`, `set`, `clear`, or from a helper name. Use the editor's established authoring convention:

| Raw mask value | Editor meaning | Car relationship |
|---|---|---|
| `0` | **Foreground** | circuit artwork appears in front of the car; car passes **under** it |
| `1` | **Background** | circuit artwork remains behind the car; car passes **over** it |

`app/layer-editor.js` is the authoritative browser-editor reference and currently creates the Foreground paint choices as:

```js
paintChoice(1,'Background',...)
paintChoice(0,'Foreground',...)
```

This must be treated as a project invariant for every Special Function, custom brush and future multi-layer editing feature.

### Naming rule

Avoid helpers such as `setForeground(...)=1`. They invite exactly the polarity error encountered during the Overhead Advert Board work.

Prefer explicit semantic helpers, for example:

```js
const MASK_FOREGROUND = 0;
const MASK_BACKGROUND = 1;

function writeForegroundPixel(mask, i) { mask[i] = MASK_FOREGROUND; }
function writeBackgroundPixel(mask, i) { mask[i] = MASK_BACKGROUND; }
```

Or keep the numeric writes local with comments using the semantic meaning.

## Overlay versus authoring meaning

The editor may visually highlight one binary state as the "Foreground / bridge mask" overlay. That display treatment must not be used to infer gameplay polarity. The authoring controls above are the reference for writing the mask.

## Multi-layer Special Functions

A Special Function can declare and edit multiple logical layers, e.g.:

```js
layers:['backdrop','foreground','surface']
```

The host clones the current layer state for preview/apply. A plugin should alter only the pixels/cells it owns. In particular, a Special Function must not fill or invert unrelated existing Foreground data.

For an object such as the Overhead Advert Board, use one final authoritative occlusion pass after the artwork has been generated. Do not allow several artwork helpers to write competing Foreground values throughout rendering.

## Undo / Redo issue found during the v0.188 pass

The user reported that one Backdrop Undo could remove multiple later Foreground edits. Investigation found overlapping Backdrop history behaviour in `app/backdrop-brush-ui.js` and `app/brush-library.js`.

The problematic pattern was that a Backdrop action could snapshot Foreground/Surface too, then later restore that stale snapshot even though those layers had since changed independently.

### Required history contract

One user action must produce one history entry containing exactly the layers that action changed.

- Backdrop-only action → undo/redo Backdrop only.
- Foreground-only action → undo/redo Foreground only.
- Surface-only action → undo/redo Surface only.
- Genuine multi-layer placement/Special Function → Backdrop + Foreground + Surface changes from that single action are undone/redone together.
- A later unrelated Foreground edit must never be rolled back by undoing an earlier Backdrop-only action.

The v0.188 candidate attempted to consolidate this. It still requires runtime acceptance testing.

## Custom brush metadata

Brush Manager supports Foreground and Surface placement metadata. Fixed-position brushes such as HUDs must apply this metadata too; fixed placement must not bypass the multi-layer placement path.

The raw Foreground metadata `value` must obey the same project polarity:

- `0` = Foreground / driven under
- `1` = Background / driven over

The current Brush Manager UI exposes numeric values, so future UI wording should make the semantic meaning visible rather than relying on a bare `0/1` selector.

## Acceptance tests

Use small, visible tests rather than broad repository/game research:

1. Paint a known Foreground patch manually and confirm the editor's own Foreground tool behaviour.
2. Apply a Special Function over both existing Foreground and Background areas; only its intended footprint may change.
3. Undo once; only the most recent action and its own changed layers revert.
4. Redo once; the same action returns.
5. Place a fixed HUD brush with Foreground metadata and confirm only its non-transparent brush footprint changes the mask.
6. Export/reload the circuit package only after the editor behaviour is correct.
