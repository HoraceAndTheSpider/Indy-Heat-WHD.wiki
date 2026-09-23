# Waypoint, AI and Car Behaviour

Updated: 23 September 2026

This page is the canonical route/waypoint data reference. The six-byte encoding, explicit link topology and progress/sequence behaviour are settled findings and should not be re-researched merely because a new editor feature needs to consume them.

## Six-byte waypoint record

Stored bytes are complemented:

```text
runtime byte = stored byte XOR $FF
```

Decoded runtime record:

```text
+0.w  signed X
+2.b  low 7 bits = progress/sequence
      high bit   = separate proved AI Turbo marker
+3.b  signed Y
+4.w  signed Link Delta
```

Equivalent encoding view:

```text
runtime: [ Xhi  Xlo  progress  Y  linkHi  linkLo ]
stored:  [~Xhi ~Xlo ~progress ~Y ~linkHi ~linkLo]
```

or by field:

```text
X        NOT.W
progress NOT.B
Y        NOT.B
link     NOT.W
```

The Link Delta is the explicit signed displacement from the current record's runtime address to the next node:

```text
nextRuntimeAddress = currentRuntimeAddress + linkDelta
```

Physical `+6` succession is therefore **not** equivalent to the route link. Branches and backward links are genuine topology.

## Route descriptors and boundary records

Each race has three route descriptors. The descriptor start/end arithmetic defines the ordinary six-byte records plus an explicit boundary record at the descriptor end.

The editor/parser therefore exposes:

```text
points[]       ordinary editable records
boundaryPoint  explicit record at descriptor end
```

The boundary record is not silently treated as another ordinary point. Retail descriptor ends can alias the next descriptor start, so ordinary records take address-resolution precedence where those addresses overlap.

Test-34 custom routes do **not** require the retail A/B or B/C shared-boundary alias: each authored route retains its own point 0 and explicit boundary in the custom route arena.

## Routes

Current functional interpretation:

- Route A — principal AI route;
- Route B — alternate normal AI route;
- Route C — service/pit route.

Stock route-count fingerprints:

| Circuit | A | B | C |
|---|---:|---:|---:|
| Illinois | 46 | 46 | 45 |
| New Jersey | 55 | 61 | 49 |
| West Canada | 56 | 67 | 47 |
| South California | 63 | 67 | 66 |
| East Canada | 76 | 77 | 53 |
| Indianapolis | 68 | 70 | 54 |
| Michigan | 71 | 77 | 71 |
| Colorado | 77 | 73 | 71 |
| North California | 49 | 46 | 42 |
| Kentucky | 82 | 80 | 77 |

Older packages without explicit `template.bin` may use these fingerprints to infer a structural host. Current packages should carry explicit template identity where available.

## Progress/sequence values

The low seven bits of `+2.b` are gameplay progress/sequence data, not display-only point numbers.

Retail routes contain:

- duplicated sequence values;
- route-local gaps;
- branch runs;
- values that align approximately across A/B/C rather than simply matching physical record indices.

Consequently, “cleaning” route data must not blindly renumber every physical point.

The default editor cleanup removes a sequence ordinal only when it is unused across all three routes. Experimental per-route compaction remains a runtime-test item on [[Further Investigation]].

## AI Turbo marker

The high bit of `+2.b` is a separate proved marker used by the AI path. The editor exposes it as **AI Turbo**.

It is route-specific data. Hiding a route must also hide its Turbo markers and non-default-link overlay data from that route.

## Human lap validation

No separate rectangular checkpoint table has been proved.

Human cars still use waypoint/progress processing. A valid forward lap requires late-route progress followed by a correct low-sequence wrap; reverse wrapping can reject/decrement progress.

Sequence values are therefore core gameplay state.

## Relocation history: tests 16, 17 and the test-34 resolution

This history is retained because it explains why earlier conclusions must not be reapplied out of context.

### Test 16 — failed private relocation

The user's edited `circuit_12` retained Illinois topology `46/46/45`. Modest coordinate edits around sequence 10–20 were structurally valid.

Test 16 relocated waypoint/pit structures into slave-local storage. Cars immediately drove incorrectly and laps could not validate.

That experiment proved that simply copying records to arbitrary private storage without reproducing the game's full descriptor/link/runtime contract was unsafe.

### Test 17 — original-address proof

Test 17 wrote the package's stored/complemented records into the **original Illinois waypoint addresses**. Runtime behaviour then worked correctly.

This proved the editor export/byte encoding was valid and isolated the test-16 relocation implementation as the fault.

### Test 34 — current custom route arena

The current architecture no longer depends on patching every custom route back into the original retail spans.

Test 34:

```text
loads IHWP at $94000
validates and decodes complemented records
compacts/rebuilds the route runtime layout
rebuilds relative links
repoints the three active route descriptors
retains each route's own point 0 and boundary
inherits the selected template's descriptor +$0A words
```

This is the current custom-route model. Therefore the old statement “arbitrary waypoint relocation is impossible” is too broad; the actual lesson is that relocation must reproduce the complete runtime descriptor/link semantics.

## Normal driving direction versus Recovery direction

The `+3` track resource is a 40×28 recovery/collision heading field. It is **not** the source to use for normal `$38` car rotation in a route-driving preview.

A normal route preview should derive heading from route tangent/look-ahead geometry, quantise it through the established 32-step car formula and select perspective from projected screen Y. See [[Race Presentation and Graphics Resources]].
