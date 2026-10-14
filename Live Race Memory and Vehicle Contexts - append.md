<!-- APPEND to current live-memory page near A5 task/event and allocator notes; do not replace previously settled Stage 1/2 task ownership research. -->

### Bounded event-task admission interface (`$C780/$C790`)

The original emitter receives a new `$244`-byte **event task** in `A0`. `$C790` saves the event code entry in `A0`, calls `$C7BE` (which requests `$244` bytes via the allocator), yields through `$CD0C` when admission fails, then retries and returns the allocated task. `$C780` wraps `$C790` and copies `car+$216.w/+$218.w` into the event task's matching screen-coordinate words. Many spawn sites follow by storing `MOVE.L A5,event+$232`. `$A640` pit-crew creation calls `$C790` directly; impact/debris `$ACA8`, rough spray `$AFA4`, warning `$ACE4` and turbo `$A99E` call `$C780`.

**Do not substitute synchronous effect draw calls for coroutine creation:** event tasks have their own `$244` memory, owner pointer, tick/delay, rendering and retirement dependencies. These event tasks are distinct from the four `$31A` racing-car contexts and the four `$124` player records. Source map: [[Stage 3B - Native Pit Pickup, Service Exit and Graphics Effect Source Map]].
