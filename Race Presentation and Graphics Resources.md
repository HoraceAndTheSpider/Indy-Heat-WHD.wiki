# Race Presentation and Graphics Resources — regional-map update

## Gasoline Alley regional map

Resource `$16` has been structurally resolved:

- disk resource ID `$16`;
- File Imploder resource;
- decompressed size `$20B6` (8374 bytes);
- frame 0 at `+$0000`: 80×120, 5-plane;
- frame 1 at `+$177C`: **78×47, 5-plane Gasoline Alley regional map**;
- frame 1 size `$093A` (2362 bytes including 12-byte BOB header);
- `+$177C + $093A = $20B6`, so frame 1 consumes the remainder of the resource exactly.

The map BOB header is:

- width 78;
- height 47;
- x origin 40;
- y origin 64;
- transparent source index 29;
- 5 planes.

The pixel payload is plane-major: 10 bytes per row, 470 bytes per plane, 2350 bytes total.

Resource `$17` is a **separate four-frame location-arrow/marker bank**. Do not merge it into the map assets.

## Presentation palette

Regional-map ILBMs use the **Gasoline Alley / presentation palette**, not the race/track palette. Earlier generated map ILBMs that embedded the race palette were incorrect only in their `CMAP`; their indexed game-native pixel data was unaffected.

Gasoline Alley 12-bit palette words used by the current converter/review assets:

```text
000 EB9 D95 FFF 900 B33 C00 F00
4C4 EA1 292 C82 444 666 888 AAA
731 EA8 510 FDB 01B 14C 36C 48D
FFA 5AF F99 F81 954 C74 C90 ED2
```

The palette is not stored in the game-native regional-map `.bin` files.

## Region set for custom tracks

The fixed presentation IDs are:

0. USA (original retail graphic)
1. World
2. North America
3. South America
4. Europe
5. Africa
6. Asia
7. Australasia

The current WIP pack derives IDs 1–6 from the user-supplied `varius2.iff`. ID 0 is the exact original resource `$16` frame. ID 7 is currently a clearly-labelled temporary placeholder and should be replaced when final Australasia artwork is supplied.

The WIP sheet did not include the `NEXT` treatment consistently on every panel. For the test assets, the same `NEXT` strip from the supplied North America artwork has been overlaid at the established location so every 78×47 map obeys the same frame contract. These are still WIP art assets and may be replaced independently.

## Race-record presentation fields

Existing runtime work established that the Gasoline Alley location marker follows race-record metadata:

- `race+$4A` — marker X;
- `race+$4C` — marker Y;
- `race+$4E` — marker direction/frame selection from resource `$17`.

Playlist remapping copies the physical race record, so these marker values already follow the remapped retail track. Test 5 changes only the regional backdrop selection.

The Gasoline Alley track preview remains associated with `race+$46` and the known retail preview assets are 78×51, five-plane graphics. Regional map work does not alter that preview contract.

## On-track total-laps presentation

Retail resource `$00` provides only complete 9×5 total-laps BOBs for 8, 9, 10, 11 and 12. The draw position is `race+$24/+26` and the total-laps value is `race+$28`.

A separate `1.3 test 4` branch replaces the retail 8–12 selector only under `PL_CUSTOMTRACKS`, composing a 0–99 value from the user-supplied 3×5 digit artwork inside the same 9×5 footprint. That branch is awaiting runtime testing and must not yet be described as proven.
