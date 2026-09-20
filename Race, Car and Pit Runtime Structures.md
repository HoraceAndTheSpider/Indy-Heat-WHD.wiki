# Race, Car and Pit Runtime Structures

This page records the currently established race, grid-car and pit structures.

See also:

- [[WHDLoad Runtime Overrides and Custom Track Loading]]
- [[Editor and Track Package Workflow]]
- [[Further Investigation]]

## Race records

The championship race records use:

```text
base   $5902
size   $82
count  11
next   +$82
end    $5E98 sentinel
```

The current custom playlist/runtime work deliberately follows this native sequence.

## Grid/start placement

The four established grid-car local offsets are:

```text
(-5,  -2.125)
(-5,  +2.125)
(-13, -2.125)
(-13, +2.125)
```

These are 16.16-style local coordinates before the race origin is added.

`race+$6A.w` has one code-proven effect relevant to this placement:

- when negative, the local X component is mirrored before the race origin is added.

Therefore `+$6A` should be treated as a **grid X mirror/orientation sign** unless stronger evidence is found.

It is **not currently proven to encode a complete start angle**, and editor/runtime documentation should not describe it as one.

## Pit records

The pit block contains four records of:

```text
$16 bytes each
```

Established layout:

```text
+00.l service X
+04.l service Y
+08.l board X
+0C.l board Y
+10.w screen X
+12.w screen Y
+14.w unknown
```

The final word at `+$14` is still not proven to mean slot, side or orientation. Keep it labelled as unknown until the consumer is traced.

## Test 33 active custom pit storage

For `circuit_10+`, the complete four-record pit block is copied into the dedicated active custom arena at:

```text
$95000
```

The active race record's pit pointer is repointed there.

The next custom event overwrites the same active pit slot. There is no permanent per-race pit allocation.

## Route descriptors

Each race contains three route descriptors.

For active custom routes, test 33 repoints the descriptors to compacted records in the `$94000` arena only after the full IHWP file has decoded and link validation has succeeded.

The selected retail template's descriptor `+$0A` words remain inherited.

## Waypoint stored/runtime conversion

Custom route records use the same established bytewise-complement relationship as the editor:

```text
stored XOR $FF = runtime
```

Field form:

```text
X        NOT.W
progress NOT.B
Y        NOT.B
link     NOT.W
```

This replaced the earlier experimental NEG/ADD-13 hypothesis.

## Current limits

The current custom runtime supports:

- 11 championship events;
- circuit IDs `0..99`;
- authored custom race length `1..20` laps.

The playlist count field can represent a different event count, but runtime support for variable championship length has not yet been implemented.
