# Special Functions — Architecture and Authoring Rules

## Purpose

Special Functions are isolated procedural drawing modules for the Indy Heat circuit editor. They behave like specialised artist tools, but each function may have its own geometry, controls and multi-layer rules.

They must remain modular so adding or refining one function does not require rewriting the editor core.

## Locations

- host: `app/special-functions-host.js`
- module manifest: `app/special-functions/manifest.js`
- individual modules: `app/special-functions/*.js`
- Backdrop/editor integration: `app/backdrop-brush-ui.js`

## Registration contract

A module registers with the host and declares:

- stable ID and display name;
- plugin version;
- category;
- supported editor mode(s);
- supported artist tool(s);
- logical layers it may modify;
- optional controls;
- preview/apply renderer.

Typical registration:

```js
S.register({
  id:'example-tool',
  name:'Example Tool',
  version:VERSION,
  category:'Scenery',
  supportedModes:['backdrop'],
  supportedTools:['line'],
  layers:['backdrop','foreground'],
  mountControls,
  preview:render,
  apply:render
});
```

## Manifest rule

Only change `manifest.js` when a module is added, removed or renamed. Ordinary revisions to an existing plugin are plugin-only changes and must not touch the manifest.

The manifest is intentionally easy to regenerate: it is simply the ordered list of module filenames loaded by the host.

## Versioning

- Plugin-only refinement: increment that plugin only, e.g. `0.1.6 → 0.1.7`.
- Editor/core change: increment the editor sequentially, e.g. `0.188 → 0.189`.
- Do not bump the whole editor for a self-contained plugin logic correction unless a core production file genuinely changes.
- Maintain one editor version source; do not leave stale version strings in `index.html` or other runtime files.

## Deliverables

Provide complete changed production files at their repository-relative paths, normally in one ZIP. Do not provide patch/apply scripts instead of the actual app files.

User owns Git commits/pushes. GitHub should be used as a read-only reference unless explicitly asked otherwise.

## Scope discipline

For a targeted editor bug:

- inspect the owning module and the smallest shared helper/core file needed;
- implement promptly;
- do not re-run Disk.1/resource reverse engineering;
- do not inspect WHDLoad unless the observed problem is actually in runtime/game code;
- do not search the entire repository "just in case";
- browser/runtime testing is the acceptance criterion.

## Layer semantics

Special Functions may write Backdrop, Foreground and Surface together, but they must preserve unrelated layer data.

### Foreground invariant

For this editor:

- raw `0` = Foreground / car under artwork;
- raw `1` = Background / car over artwork.

Never use a helper name that implies the opposite numeric mapping.

## Rendering structure recommendation

Keep artwork and game-behaviour masks separate:

1. derive geometry;
2. paint Backdrop artwork;
3. paint any shadow/surface data;
4. perform one explicit final Foreground/occlusion pass;
5. return a concise status message.

That structure makes preview and debugging much easier and avoids hidden mask writes scattered through bevel/text/shadow helpers.
