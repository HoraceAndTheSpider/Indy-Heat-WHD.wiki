# Race Presentation and Graphics Resources

This page records the current presentation/resource behaviour relevant to custom circuits.

See also:

- [[WHDLoad Runtime Overrides and Custom Track Loading]]
- [[Editor and Track Package Workflow]]
- [[Further Investigation]]

## Main track graphical resources

A custom circuit package provides:

- `background.bin`
- `foreground.bin`
- `surface.bin`
- `recovery.bin`

Earlier development builds reused/deferred writes into destinations supplied by the retail resource loader.

That architecture is superseded.

### Test 32 isolation result

Circuit 15 previously produced an allocator fault at `$B8D4`.

The corrupt allocator pointer was found as literal bytes in `background.bin`.

Test 32 suppressed only the custom background replacement path. The circuit then loaded with the Illinois/template background, isolating the custom background write as the failing path.

### Test 33 permanent resource storage

Test 33 stores the active custom graphical payloads in dedicated high Chip RAM:

```text
$80000 background
$8D000 foreground
$90000 surface
$92000 recovery
```

Four private resource-directory entries at `$95500` point to those payloads.

Only the active race record is repointed. The global retail resource table is left intact, and the previous active race's template pointers are restored on event transition.

This allows race 1, race 2 and later custom races to reuse the same active slots safely.

## Gasoline Alley MiniMap

`preview.bin` remains the custom MiniMap source.

Test 33 loads the file into:

```text
$93000
```

The established post-decrunch hook around `$4440` remains the correct object-conversion point.

At that hook the permanent high-memory source is copied into the retail temporary preview buffer immediately before conversion into the Gasoline Alley object.

The file is not reopened at the conversion hook.

## Circuit name

The Gasoline Alley name remains separate from `race_setup.bin`.

`name.bin`:

```text
size      $12
bytes 0-16 display field
byte 17   NUL
destination race+$70..+$81
```

The setup-time copy path is sufficient. The unsuccessful late name-renderer experiments are not required and should not be reintroduced.

## Regional maps

The established regional-map replacement remains event-local.

Known IDs:

| ID | Map |
|---:|---|
| 0 | USA |
| 1 | World |
| 2 | North America |
| 3 | South America |
| 4 | Europe |
| 5 | Africa |
| 6 | Asia |
| 7 | Australasia |

`presentation.bin` may select the map for a custom package.

## Resource ownership principle

Custom package graphics must be treated as custom-owned active data.

They must not depend on a retail allocator/decompression destination remaining valid after the load call that produced it.

That principle is now embodied in the test-33 high-memory architecture.
