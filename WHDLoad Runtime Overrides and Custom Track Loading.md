# WHDLoad Runtime Overrides and Custom Track Loading — update for 1.3 development

## 1.3 development branch structure

The next/final WHDLoad release remains **1.3**. Development builds are numbered `1.3 test N`.

`1.3 test 3` is the current runtime-proven structural baseline. `CUSTOM2=1` selects the dedicated custom patch-list entry and that list chains into the normal patches:

```asm
CUSTOM2 <> 1 -> pl_boot
CUSTOM2 = 1  -> PL_CUSTOMTRACKS -> PL_NEXT pl_boot
```

The existing `$BDE4 -> Load` WHDLoad disk/save hook remains in `pl_boot` because it is required in both retail and custom modes. Custom asset replacement reached through that common hook is explicitly gated on `CUSTOM2=1` inside `Load`.

`1.3 test 4` and `1.3 test 5` are **parallel branches from test 3** until runtime-tested:

- **test 4**: custom on-track total-laps renderer, 0–99 presentation, using the user-supplied 3×5 digit artwork;
- **test 5**: Gasoline Alley regional-map selection and external map BOBs.

Do not merge either branch into the next common baseline until its runtime test succeeds.

## Playlist v1 remains unchanged

Playlist v1 is still exactly `$34` bytes:

- `+00.l` file signature `IHPL`
- `+04.w` version `1`
- `+06.w` event count `11`
- `+08` eleven entries of `trackID.w, lapOverride.w`

Physical Track IDs remain 1–10. `$FFFF` means inherit destination-event laps. Invalid/missing playlists fail closed before race-record writes.

Regional-map work deliberately does **not** change playlist v1.

## Regional map selector — test 5

Optional file:

`indyheat_region_select.bin`

Format: exactly **11 bytes**, one unsigned map ID for each championship event slot. Valid IDs are 0–7. Missing or wrong-sized file means all selectors default to 0 (USA). Any individual invalid selector byte is also treated as 0.

Map IDs:

| ID | Region |
|---:|---|
| 0 | USA (original) |
| 1 | World |
| 2 | North America |
| 3 | South America |
| 4 | Europe |
| 5 | Africa |
| 6 | Asia |
| 7 | Australasia |

The selector is **event-local presentation metadata**. This is useful with playlists because marker position/direction and physical-track data continue to come from the remapped race record, while the region backdrop can be selected independently.

## Regional map files

Each region is a separate fixed-size file so artwork can be replaced independently:

- `indyheat_map_0_usa.bin`
- `indyheat_map_1_world.bin`
- `indyheat_map_2_north_america.bin`
- `indyheat_map_3_south_america.bin`
- `indyheat_map_4_europe.bin`
- `indyheat_map_5_africa.bin`
- `indyheat_map_6_asia.bin`
- `indyheat_map_7_australasia.bin`

Each file is exactly `$093A` / **2362 bytes** and contains one complete 78×47, 5-plane BOB including the 12-byte header. A missing or wrong-sized selected file fails closed and leaves the original resource `$16` USA map intact.

## Test-5 runtime mechanism

Resource `$16` is recognised through the live resource table rather than by hard-coding only its disk sector. Proven resource facts:

- resource ID `$16`;
- decompressed size `$20B6`;
- second/final frame offset `+$177C`;
- regional map frame size `$093A`;
- resource `$17` remains the separate four-frame marker/arrow bank.

When the common `Load` hook sees resource `$16` while `CUSTOM2=1`, test 5 records the final resource destination plus `$177C`. On the following game load call, after the normal decrunch has had an opportunity to complete, the selected external BOB replaces only that frame. The game's normal Gasoline Alley map draw code remains unchanged.

The active event is resolved from the runtime-proven `A6+$3DD6` race-record pointer. Valid records occupy `$5902` through the `$5E98` sentinel in `$82`-byte steps. If the pointer is outside that range the map selector falls back to event 0 / USA.

This map-replacement path is **not runtime-proven yet**; it is the purpose of `1.3 test 5`.
