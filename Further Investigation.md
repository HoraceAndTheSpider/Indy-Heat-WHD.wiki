# Indy Heat — Further Investigation

This is the **only wiki page used for unresolved research questions, planned reverse-engineering and development sequence**.

Established results should be moved into:

- [[Track Data and Runtime Setup]]
- [[Waypoint, AI and Car Behaviour]]

as soon as they become sufficiently supported.

## Immediate priority — prove waypoint normalisation

The primary blocker is now narrowly defined.

The static six-byte path records appear to be converted into their runtime representation approximately as follows:

```text
+0.w  NEG.W
+2.b  NOT.B
+3.b  NEG.B
+4.w  ADD.W #13
```

The transformation is strongly supported by runtime behaviour and data invariants, but the actual ordinary 68000 preparation loop has not yet been located.

The next investigation should therefore trace execution after the game's startup entry reached from `$6230` and locate the destructive pass over the waypoint block.

The code must be checked for:

1. exact start address;
2. exact terminating address or record count;
3. whether all four transformations occur in the same loop;
4. how descriptor boundaries are treated;
5. whether descriptor counts are also modified;
6. how the zero record at `$3D24` is excluded or handled;
7. whether any other sentinel/special cases exist.

The Indianapolis route-C boundary is the most useful signature:

```text
last ordinary record  $3D1E
zero sentinel         $3D24
```

A correct preparation loop should explain why the sentinel does not receive an ordinary `+13` link conversion.

## Descriptor-count semantics

The stored descriptors satisfy:

```text
end - start == count × 6
```

but runtime nearest-point processing appears to load `count` and use `DBF`, implying `count + 1` candidate records.

This needs to be reconciled with:

- adjacent A/B/C descriptors sharing endpoint/start addresses;
- the Indianapolis-C zero sentinel;
- any setup-time change to the descriptor count;
- the precise meaning of the descriptor's `end` field.

This must be resolved before an editor is allowed to change route sizes.

## Revalidate every route after the normaliser is proven

Once the exact startup transformation is known, all ten circuits should be regenerated using only:

```text
proven runtime records
+
runtime $B082 projection
```

Validation should include:

- route A;
- route B;
- route C;
- percentage of projected points landing on surface class `0`;
- visual correspondence with the circuit artwork;
- route direction;
- pit-lane correspondence for route C;
- exceptional graph jumps.

No manually fitted affine scaling should be reintroduced unless the actual code contradicts `$B082`.

## Decode path byte +2 high bit

The low seven bits are established as progress/checkpoint information.

The purpose of:

```text
point[2] bit 7
```

still needs to be traced.

Search both reads and tests of the high bit and determine whether it represents, for example:

- route transition state;
- special checkpoint;
- braking/steering hint;
- pit/service behaviour;
- branch/join metadata.

The editor must retain the flag unchanged until its meaning is known.

## Decode exact +4 link semantics

Runtime `+4.w` is established as a signed relative path displacement.

Further tracing should determine exactly how the target point is used by steering.

In particular:

- nearest point versus look-ahead target;
- branch/join behaviour;
- meaning of larger positive and negative jumps;
- whether A/B switching is encoded partly through these links;
- route-C joins and exits.

This should produce an explicit graph model suitable for an editor.

## Prove A/B switching conditions

A and B are established as alternate normal AI racing paths.

The remaining work is to identify the precise switching criteria:

- traffic proximity;
- overtaking;
- collision avoidance;
- randomisation;
- return-to-line behaviour;
- any circuit-specific switching points.

This should be code-traced rather than inferred purely from overlays.

## Complete pit/service model

Route C and the four 22-byte service slots should be decoded together.

Required outputs:

- full 22-byte pit-slot structure;
- slot world/local coordinates;
- screen-position fields;
- AI route-C transition into service;
- service completion and route re-entry;
- human pit-entry geometry;
- human speed threshold;
- other state requirements for service activation.

This should explain the complete pit system rather than treating the route and fixed slots as unrelated data.

## Complete human lap/checkpoint model

The current progress-wrap behaviour strongly identifies the waypoint ordinal as the anti-shortcut system.

The remaining tracing should document:

- exact forward-wrap thresholds;
- exact reverse-wrap conditions;
- lap increment;
- progress reduction;
- start/finish treatment;
- reset behaviour;
- any dependence on path bit 7.

Once established, the editor can validate whether a modified path still produces a legal lap.

## Viewer/editor update gate

The current distributed viewer should not acquire editable waypoint topology until the normalisation and descriptor-boundary behaviour are code-proven.

After that point, the next viewer revision should:

- use normalised runtime route data;
- use `$B082` projection;
- show A and B as alternate racing lines;
- show C distinctly as the service route;
- display travel direction;
- display route ordinals;
- optionally display graph links;
- display the four pit slots;
- retain unknown flags/fields losslessly.

Editing should initially be limited to structures whose encoding and runtime preparation are understood.

## WHDLoad development route

Once circuit data can be edited safely, WHDLoad remains the preferred development/testing route.

Modified resources may recompress to different packed sizes, making direct in-place ADF replacement unreliable.

The existing slave already intercepts the game's sector loader.

A development version can therefore redirect selected circuit resources to external files or copy editor-produced data into the game's expected runtime buffers.

This allows rapid testing before solving original-format disk repacking.

## Later work

After the circuit, route and pit systems are understood sufficiently for trustworthy editing, later research can cover:

- original per-circuit palettes;
- car BOB resources and animation;
- car/player colour handling;
- editable surface/recovery maps;
- original-format recompression/repacking;
- race-engine isolation;
- assessment of possible AGA/display expansion.

These are lower priority than establishing a complete, faithful circuit model.