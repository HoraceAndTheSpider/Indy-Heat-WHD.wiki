# Waypoint, AI and Car Behaviour

## Six-byte waypoint record

Stored bytes are complemented:

```text
runtime byte = stored byte XOR $FF
```

Decoded record:

```text
+0.w  signed X
+2.b  low 7 bits = progress/sequence
      high bit = separate proved AI marker
+3.b  signed Y
+4.w  signed Link Delta
```

The Link Delta is the explicit next-node displacement. Physical `+6` succession is not equivalent to the link.

## Routes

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

Playlist v2 uses these counts to infer the source template of `circuit_10+`.

## Human lap validation

No separate rectangular checkpoint table is proved. Human cars still use waypoint/progress processing. A valid forward lap requires late-route progress followed by a correct low-sequence wrap; reverse wrapping can reject/decrement progress.

Sequence values are therefore core gameplay data, not labels.

## circuit_12 runtime proof

The user's edited `circuit_12` retained Illinois topology `46/46/45`. Modest coordinate edits around sequence 10–20 were structurally valid.

Test 16 relocated waypoint/pit structures into slave-local storage. Cars immediately drove incorrectly and laps could not validate.

Test 17 instead wrote the package's stored/complemented records into the **original Illinois waypoint addresses**. Runtime behaviour then worked correctly.

**Conclusion:** the editor export was valid; arbitrary waypoint relocation was the failure.

## Current limitation

Two custom circuits inferred to the same stock template are not yet guaranteed safe in one playlist because the current proved model patches the original backing structures in place. Event-time application is the preferred future direction.
