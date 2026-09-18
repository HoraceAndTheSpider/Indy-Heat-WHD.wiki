# Editor and Track Package Workflow

## Directory model

```text
data/
  circuit_00/
  ...
  circuit_09/
  circuit_10/
  circuit_11/
  circuit_12/
  ...
```

`circuit_00..09` correspond to stock physical templates. `circuit_10+` are custom-library circuits selectable with playlist v2.

## Eight package files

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

The runtime/package design is binary-first; JSON is not required for game loading.

`waypoints.bin` is `IHWP`, retaining the game's complemented six-byte representation. `presentation.bin` is `IHPR`. `race_setup.bin` carries the compact `$68` setup.

## Runtime acceptance evidence

The supplied `circuit_12` exported Illinois topology `46/46/45`. Its Link Deltas and progress structure were valid. Test 17 proved the editor-exported waypoint edits work when patched into the original retail waypoint addresses.

That is strong evidence that the editor's current waypoint exporter is correct for this use case.

## Lap authoring reconciliation

Earlier editor validation allowed 1–99 because total-lap graphics could render two digits.

The now-proved complete runtime/display contract is **1–20 laps**.

The editor should therefore:

- cap normal authored races at 20;
- preview `1..19,F`;
- keep the proved total-lap compositor implementation but not advertise 21–99 as complete gameplay support;
- warn about multiple custom circuits sharing the same inferred stock template until event-time isolation is solved.

## Package-validation rules

Keep validating:

- exact route counts against inferred source topology;
- Link Delta resolution;
- waypoint progress semantics;
- binary lengths/magic/version;
- presentation map ID/frame bounds;
- normal lap range 1–20.
