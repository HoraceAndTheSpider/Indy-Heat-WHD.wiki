# WHDLoad Runtime Overrides and Custom Track Loading

## Gate

`CUSTOM2=1` enables the custom-track/runtime path. Other values use retail behaviour.

`CUSTOM=<filename>` selects the playlist. Empty `CUSTOM` falls back to:

```text
indyheat_playlist.bin
```

Preserve the original header and `CUSTOM1` trainer behaviour.

## Playlist v1

`$34` bytes, big endian:

```text
+00.l "IHPL"
+04.w version = 1
+06.w event count = 11
+08    11 x { physical Track ID.w 1..10, laps.w }
```

`$FFFF` laps means inherit.

## Playlist v2

Same overall size:

```text
+00.l "IHPL"
+04.w version = 2
+06.w event count = 11
+08    11 x { circuitIndex.w, laps.w }
```

Circuit index:

```text
0..9   stock/template package
10..99 custom library
```

For `circuit_10+`, runtime validates `waypoints.bin` and infers the source stock template from route counts.

## Package components

Current runtime design consumes:

```text
background.bin
foreground.bin
surface.bin
recovery.bin
preview.bin
waypoints.bin
race_setup.bin
presentation.bin
```

## Relevant proof chronology

**Test 5:** regional-map replacement proved.

**Test 13:** direct frame-0 total-lap payload writes proved.

**Test 14:** arbitrary two-digit total-lap composition proved.

**Test 15:** consolidated retail-track/custom-presentation baseline.

**Test 16:** added playlist-v2/custom-package bridge but relocated waypoints/pits into slave-local storage. Runtime failure: wrong AI directions and invalid lap progression. Rejected.

**Test 17:** custom waypoints patched in place at original retail addresses. Runtime-proven fix.

**Test 18:** moved retail live states 13/14 to custom states 100/101, exposing the finite lap-tower issue.

**Tests 19–21:** investigation iterations that proved `$6B02` is shared with timer, identified the lap-specific caller and corrected the renderer calling convention. Not final baselines.

**Test 22:** current runtime-proven baseline. Custom circuit, in-place waypoints, 20-lap gameplay, extended lap tower and unchanged timer all work together.

## Current structural limitation

In-place patching is proved, but two custom circuits sharing the same inferred stock template may contend for the same original backing waypoint/pit structures if package sidecars are applied globally.

The preferred next solution is **event-time package application while retaining original runtime addresses**, not a return to test-16 relocation.
