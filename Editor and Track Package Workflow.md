# Editor and Track Package Workflow — presentation metadata update

## Presentation data to reconcile in the editor

The next editor milestone should treat circuit/runtime data and Gasoline Alley presentation data as related but distinct layers.

For each event/track package the editor needs to expose or preserve, as applicable:

- circuit background and overlay/mask data;
- waypoint/path data;
- pit positions and other proven setup data;
- car start position/orientation;
- flag-man position;
- lap count;
- on-track total-laps display position (`race+$24/+26`);
- Gasoline Alley track preview (`race+$46` contract);
- regional map ID 0–7;
- regional marker X/Y (`race+$4A/+4C`);
- regional marker direction/frame (`race+$4E`, resource `$17`).

Do not conflate physical-track identity with championship-event presentation. Playlist v1 deliberately remaps physical race records while preserving event-local ordinal/lap behaviour unless overridden. Region-map ID is currently carried by a separate 11-byte selector because changing playlist v1 before the editor/package model is reconciled would invalidate a runtime-proven format.

## Regional map authoring contract

Maps are independent files, not one monolithic bank. This is intentional so artwork can be replaced while the editor/runtime contract remains stable.

Fixed IDs and filenames:

```text
0  indyheat_map_0_usa.bin
1  indyheat_map_1_world.bin
2  indyheat_map_2_north_america.bin
3  indyheat_map_3_south_america.bin
4  indyheat_map_4_europe.bin
5  indyheat_map_5_africa.bin
6  indyheat_map_6_asia.bin
7  indyheat_map_7_australasia.bin
```

Each `.bin` is a complete `$093A`-byte BOB: 78×47, 5 planes, fixed header, plane-major payload. The editor can therefore import/export each image independently and later package only the assets actually required by custom content.

The supplied `indyheat_region_map_ilbm.py` converter accepts a fixed 78×47 / 5-plane ILBM and writes the game BOB. When converting back to ILBM it embeds the Gasoline Alley presentation palette. ILBM `CMAP` is ignored on import because it is not part of the game-native map data.

## Current selector contract

`indyheat_region_select.bin` is an interim/runtime-friendly event selector:

- exact size 11 bytes;
- byte 0 = event 1 ... byte 10 = event 11;
- each value is region ID 0–7;
- missing/invalid selector defaults safely to USA.

When the editor Track Package ZIP model is finalised, decide whether this remains a generated runtime sidecar or whether region ID becomes an explicit package-manifest field which is compiled to the 11-byte selector on export. Do not silently change the runtime file or playlist v1 until that decision is made.

## Next editor milestone

After runtime testing of the presentation branches, return to editor/data reconciliation rather than widening WHDLoad features. The intended work is to reconcile every currently editable/known runtime field against the current wiki/source/tests, then formalise the Track Package ZIP around those proven contracts. Temporary extraction/conversion tools should ultimately be absorbed into the app where practical.
