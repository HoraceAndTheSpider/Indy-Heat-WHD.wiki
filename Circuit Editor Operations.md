# Circuit Editor Operations

This page describes how to use the HTML5 circuit editor. It deliberately does not repeat the reverse-engineered data definitions; use [[Track Data and Runtime Setup]] and [[Waypoint, AI and Car Behaviour]] for the underlying game structures and behaviour.

## Editor modes

The right-hand editor column has four mutually exclusive modes:

- **Waypoints** — select, move and edit route points and their proved fields.
- **Surface** — edit the 160×112 2bpp surface layer.
- **Foreground** — edit the 320×256 1bpp foreground/occlusion mask.
- **Recovery** — inspect and edit the 40×28 collision-recovery direction bytes.

Master Circuit Zoom and Overlay opacity remain above the mode buttons.

## Recovery mode

Recovery mode shows the authentic `+3` direction field using the proved angle convention.

There are no phase or reverse-rotation controls. The arrows represent the stored game bytes directly.

### Arrow relevance

By default:

- arrows whose 8×8 cell intersects at least one Surface class-1 **Edge / collision** cell are shown at normal overlay strength;
- stored recovery cells with no current class-1 intersection are shown at much lower opacity.

**Show non-active arrows faintly** can hide or show the second group. These cells remain genuine editable data even while they are not currently reached by the class-1 surface path.

### Rotation step

The raw field uses 256 values for one full turn. Recovery mode therefore offers practical rotation steps while still writing the exact byte value:

```text
1 raw step    1.40625°
4 raw steps   5.625°
8 raw steps   11.25°   default
16 raw steps  22.5°
32 raw steps  45°
64 raw steps  90°
```

### Single-cell editing

- **Left-click** an arrow to rotate it anti-clockwise by the selected step.
- **Right-click** an arrow to rotate it clockwise by the selected step.

Raw values wrap naturally through `$00-$FF`.

### Group editing

Use **Grab group** to build a persistent selection of recovery arrows. While Grab group is active, normal rotation is suspended and each **left-click** toggles that individual 8×8 recovery cell into or out of the group. The selected cells do not need to touch one another.

Selected arrows remain highlighted after Grab group is switched off. While a group exists:

- normal **left-click** rotates the whole selected group anti-clockwise by the selected step;
- normal **right-click** rotates the whole selected group clockwise by the selected step;
- **Rotate left** / **Rotate right** perform the same operation from the control panel.

The group remains selected between rotations. **Clear group** removes the selection, switches Grab group off if necessary, and immediately returns left/right click to single-arrow editing.

### Undo and revert

- **Undo** reverses the most recent Recovery-layer edit operation.
- **Revert +3** restores the complete current `+3` resource to the state loaded from the disk/image.

Recovery history is separate from Surface, Foreground and Waypoint editing.

### Export

Recovery edits are written into the active decompressed `+3` resource and mirrored into the editor's decoded recovery model. The existing raw `+3 .bin` export therefore contains the edited bytes, and the track JSON recovery array reflects the current values.

The retail ADF is still not rebuilt/recompressed automatically; use the project's established development/export path for game-side testing.

## Other mode reminders

### Waypoints

Visible waypoints can be selected and dragged. Right-click toggles the code-proven **AI Turbo marker** only. Route links, Sequence and route roles are documented in [[Waypoint, AI and Car Behaviour]].

### Surface

Surface painting works on the real 160×112 logical map, so one cell always represents 2×2 gameplay pixels. Right-click paints Normal using the current tool footprint.

### Foreground

Foreground editing works at native 320×256 one-pixel resolution. Right-click paints the opposite of the selected foreground value. `$2804` resources preserve the four bytes trailing the `$2800` bitmap.


### Race / Pitlane

Race / Pitlane mode now covers both the existing grid/pit objects and the invisible pit-entry controls. Enable **Pitlane activation** to show the 30-pixel-high screen-space pickup rectangle.

- Drag **PIT PICKUP** to move the pickup centre X / top Y.
- Drag **WIDTH** to change the horizontal half-width.
- Select a pit slot to show its **P# APPROACH** point, which combines that pit's service X with the shared Pit approach Y.
- The four numeric controls provide exact editing for Pickup centre X, Pickup top Y, Pickup half-width and Pit approach Y.

The rectangle is an acquisition/steering zone, not an instant service box. After acquisition the engine still requires its internal pit state/timer conditions, normally a live speed below `$0100`, and alignment to within fewer than 3 integer world-X units of the selected service X before committing the car to service. Those fixed engine checks are shown for understanding but are not editable circuit fields.

Current circuit export writes these four controls explicitly into `race_setup.bin +$68..+$6F`; v0.124 also stores the Route A/B starting-assignment polarity at `+$70..+$73`, making the current setup `$74` bytes. Older `$68/$70` development ZIPs can be opened and re-exported in the current format.


## Race retail-graphics inspector

Race mode includes a development retail-graphics/animation inspector. Its purpose is visual inspection/alignment against authentic `Disk.1` assets; it is not a separate source of reverse-engineering truth.

The v0.102 implementation initially labelled `$10/$11` as cars. That label is superseded: `$10/$11` are driver/face banks and `$38` is the racing-car bank. Use [[Race Presentation and Graphics Resources]] for the canonical frame and palette mapping.
