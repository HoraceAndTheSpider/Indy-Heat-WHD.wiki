# Race Presentation and Graphics Resources

This page documents graphics used during a race: the shared race palette, BOB/race-object banks, authentic racing cars, flagman and currently identified status/pit graphics.

For positions and race setup see [[Race, Car and Pit Runtime Structures]]. For car movement/route data see [[Waypoint, AI and Car Behaviour]].

## Rendering model

Race presentation uses planar bitmap objects/BOBs and the blitter path rather than treating all moving elements as hardware sprites.

The established four-plane race-object record has a 12-byte header containing dimensions/origin/transparency/plane count. For four-plane race objects, header `+$08` is the transparent **source colour index**.

Opaque stored 4-bit pixels map into the five-plane race display in four colour bands:

```text
source  0–3   -> display  4–7
source  4–7   -> display 12–15
source  8–11  -> display 20–23
source 12–15  -> display 28–31
```

Transparency is tested against the source index before this display mapping.

These rules are established and should not be re-inferred from screenshots.

## Racing palette

The verified 32-colour race palette is present in the decompressed main image at main offset `$5534` in the current retail build. Its Amiga `$0RGB` words are:

```text
888 000 FDC FFF 333 666 999 CCC
954 F81 FA6 FFA 449 77B 66C 88F
AAF CCF F99 FCA C74 CB2 C90 DD0
080 1B0 6D0 9F0 900 C00 B33 F00
```

The original Illinois `r1.iff` CMAP is the external rendering ground truth which first validated the palette.

## Race-object banks `$05–$0F`

Current strict whole-bank frame counts and semantic status:

| Resource | Frames | Current role | Confidence |
|---:|---:|---|---|
| `$05` | 304 | pit crew | established |
| `$06` | 64 | car damage/debris effects | strong data/visual evidence |
| `$07` | 11 | damaged-car smoke plume | strong; exact consumer linkage still being completed |
| `$08` | 64 | PIT-board attendants | established |
| `$09` | 56 | unresolved race-object bank | open |
| `$0A` | 33 | high-damage car-on-fire overlay | user-confirmed in-game identity |
| `$0B` | 26 | out-of-fuel overlay | user-confirmed association |
| `$0C` | 25 | unresolved race-object bank | open |
| `$0D` | 17 | speedometer | user-confirmed in-game identity |
| `$0E` | 6 | speedometer / pit-status overlay | user-confirmed association; exact restoration/state role incomplete |
| `$0F` | 36 | flagman / starting gun | established |

Do not identify the unresolved banks solely from frame count or loose visual resemblance.

## Flagman ground truth

The user-supplied original `FlagMan.iff` established an exact renderer check. Resource `$0F`, frame 26 matches the supplied IFF at the proved placement/origin relationship.

Frame 26 metadata:

```text
stored width        10
stored height       5
x origin            5
y origin            4
planes              4
transparent source  4
```

The displayed object is reconstructed through the established race-object mapping above.

The race record's `+$5C.w/+$5E.w` fields provide the screen position used by Race-mode placement.

## Authentic racing cars — resource `$38`

The normal racing-car graphics have been located in resource `$38` and should be used by the editor for grid/pit previews.

Key current findings:

- external frame table: 337 records / 336 drawable frames;
- normal car graphics include 32 heading directions;
- frames are grouped into three principal Y/depth size bands;
- source graphics are two-plane and are recoloured/combined by runtime logic rather than being four independent fully coloured car banks;
- representative 32-heading bands include frames 40–71, 152–183 and 264–295.

This replaces the earlier unresolved “where are the cars?” question.

### Editor implication

The current Race-mode editor still draws custom `drawCarFootprint()` polygons for grid and pit cars. Those are only temporary positional markers and are **not authentic game graphics**.

Finished Race mode should:

1. decode the `$38` car table/bank;
2. choose the correct depth/size band for the projected Y/location;
3. map the 16-bit heading/orientation to the correct one of 32 directions;
4. apply the real player/car recolour rule;
5. draw the authentic frame at the calculated grid or pit position;
6. allow the established foreground/occlusion path to be represented correctly where appropriate.

## Pit crew and PIT board

Resource `$05` supplies pit-crew graphics and `$08` supplies PIT-board attendants/presentation. The pit record contains both world/service coordinates and direct screen coordinates; these two coordinate classes should not be conflated.

The editor currently uses a proved `$05` frame as a positional preview and `$08` for the pit board. Exact animation-state selection can be refined independently of the position editor.

## Damage, fire, smoke and out-of-fuel overlays

The current graphics work identifies:

- `$06` — damage/debris effects;
- `$07` — damaged-car smoke plume;
- `$0A` — high-damage car-on-fire overlay;
- `$0B` — out-of-fuel overlay.

These are overlays/effects associated with the car state rather than the normal base racing-car frame bank.

## Speedometer / status graphics

Resource `$0D` is the speedometer bank; `$0E` is associated with speedometer/pit-status presentation.

This proves the graphic source, but **does not yet prove the per-track screen anchor(s) or all update/state semantics**.

## Lap tower, lap digits and timer — still open

The current editor's synthetic `LAPS n` text in the top-left is not a representation of the game's real lap tower. It is only an editor convenience and should be removed once the real display path is integrated.

The remaining trace must identify:

- lap tower/base graphic source if separate from the already catalogued banks;
- X/Y anchor used for the tower;
- lap-number/digit draw positions and whether they are offsets from that anchor;
- speed/timer anchor and whether it shares the same per-track origin;
- the race-record fields or associated table from which those positions are obtained.

Do not label nearby unknown race-record words as these coordinates until the draw path reads them.

Once proved, track-local presentation anchors belong in the versioned `trackNN_setup.bin`; the event lap count remains event-level.

## Foreground/occlusion interaction

Resource base+1 is a full-resolution one-bit foreground mask used by the drawing path around the car/BOB rendering routines. It enables moving objects to be masked by foreground scenery such as bridges and gantries.

This is separate from the +2 collision/surface map. A bridge can therefore affect visual layering without necessarily being a collision boundary, and vice versa.
