# Further Investigation

Keep this as the **only** wiki page for unresolved work.

## Immediate WHDLoad consolidation

1. Merge the two runtime-proven branches onto one clean source:
   - **1.3 test 5** regional-map override;
   - **1.3 test 14** arbitrary 0–99 on-track lap-total compositor and playlist clamp.
2. If numbering has not advanced, use **1.3 test 15** for the merged development build.
3. Preserve the proven `PL_CUSTOMTRACKS -> PL_NEXT pl_boot` structure and exact CUSTOM2 gating.
4. Remove obsolete experimental lap-renderer code rather than carrying tests 4/6/7/9/10/11/12 forward.
5. Re-run regressions:
   - CUSTOM2 off and CUSTOM2=2 retail behaviour;
   - CUSTOM1 trainer options;
   - missing/malformed/default/named playlist;
   - reverse/repeat playlist;
   - custom decompressed background;
   - regional-map replacement and missing-map fail-closed behaviour;
   - on-track totals 3, 8, 15 and 99;
   - explicit playlist value >99 clamps to 99;
   - displayed total and actual race length agree.

## Regional map / marker authoring

The external regional-map replacement is now runtime-proven: Europe/ID 4 appeared correctly in game.

Still required:

- move final map assets to `data/maps/` and update slave paths accordingly;
- replace/confirm any remaining WIP map artwork, especially the placeholder Australasia asset in the Test-5 reference pack;
- expose regional map ID, marker X, marker Y and marker direction together in the editor;
- render the marker over the selected map in the editor so placement can be authored visually;
- runtime-test a deliberately changed marker position/direction on a non-USA map.

## Circuit folder/package model

Formalise the requested per-circuit organisation:

```text
data/circuit_00/ ... data/circuit_09/   original/direct-substitution slots
data/circuit_10/ ...                    extra custom library circuits
```

Reconcile and package all proven circuit-owned data: backgrounds/masks/surfaces, waypoints, pits, start positions, flag position, preview, map/marker metadata and other established fields.

Do not decide permanent filenames/manifest fields until the editor and current runtime contracts have been reconciled.

## Playlist extension for extra circuits

Current playlist v1 only accepts physical Track IDs 1..10. To use `circuit_10+` in combination playlists:

- define an explicit circuit-library ID model;
- decide the mapping between zero-based folder IDs and runtime playlist IDs;
- design a backward-compatible new/extended playlist/package format rather than changing v1 silently;
- teach the slave how to load/copy full custom circuit data for IDs not backed by the ten captured retail templates.

No-playlist direct substitution for the first ten circuit slots should remain available.

## Editor reconciliation

Return primary development focus to the editor after the merged WHDLoad regression pass:

- verify all currently editable fields against the current wiki/source/tests;
- integrate map/marker authoring;
- reconcile pits, starts, flag man, lap values, previews and waypoint/path data;
- formalise Track Package ZIP/import/export validation;
- make the package/editor data authoritative and compile runtime sidecars from it.

Do not reopen settled Disk.1/resource/decompression, event-selector, Indianapolis-reuse, racing-car-location or proven playlist research unless current source/runtime evidence contradicts it.
