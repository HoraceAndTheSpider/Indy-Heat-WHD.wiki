# Further Investigation

Keep this as the **only** wiki page for unresolved work.

## Immediate runtime tests

1. **WHDLoad 1.3 test 4 — total-laps renderer**
   - branch point: runtime-proven `1.3 test 3`;
   - verify 3, 7, 15, 25 and 99 lap presentation;
   - confirm Gasoline Alley value, on-track 9×5 total graphic and actual race length agree;
   - confirm CUSTOM2 unset / CUSTOM2=2 retain the retail display path.

2. **WHDLoad 1.3 test 5 — regional maps**
   - independent branch from `1.3 test 3`;
   - copy all eight map BOBs to the WHDLoad data directory;
   - rename one supplied selector fixture to `indyheat_region_select.bin`;
   - with CUSTOM2=1 verify the selected map replaces resource `$16` frame 1;
   - verify map IDs 0–7 individually;
   - verify existing `race+$4A/$4C/$4E` marker remains correctly positioned/directed;
   - verify missing/wrong-sized selector and missing/wrong-sized map file fail closed to the original USA map;
   - verify CUSTOM2 unset / CUSTOM2=2 never applies external map assets.

3. **Merge after proof**
   - only after tests 4 and 5 pass, merge both features onto one next `1.3 test N` baseline;
   - re-run playlist, background, CUSTOM1 trainer and retail-mode regressions.

## Artwork still outstanding

- Australasia is currently a temporary labelled placeholder and needs final artwork.
- IDs 1–6 are WIP crops from `varius2.iff`; accept replacement ILBMs without changing IDs or filenames.
- Check final `NEXT` placement/artwork consistency when maps are visually signed off.

## Editor / track-data reconciliation

Once presentation runtime tests are closed, make the editor the primary development focus:

- reconcile known race/setup fields against current implementation;
- verify track-view presentation controls already exposed, including lap-total position and any documented speed/tower placement fields, before adding new ones;
- reconcile pit positions, starts, flag man, lap values, waypoint/path data and Gasoline Alley preview/map/marker metadata;
- formalise the Track Package ZIP and import/export validation;
- compile editor package fields to the runtime sidecar formats rather than inventing new WHDLoad formats ad hoc.

Do not reopen settled Disk.1/resource/decompression, event-selector, Indianapolis-reuse, racing-car-location or proven playlist research unless current source/runtime evidence contradicts it.
