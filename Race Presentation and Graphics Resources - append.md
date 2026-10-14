<!-- APPEND to existing canonical graphics page after "Other identified race-object banks"; retain existing palette/layout and visual identifications. -->

### Proven source producers of racing effects (Stage 3B, 12 October 2026)

Several graphic families are already correctly identified here; their **original instruction-level producers** were previously missing:

| Resource | Native event selection | Proven source relationship |
| --- | --- | --- |
| `$06`, debris/impact (descriptor `$42A0`) | `$ACA8` creates `$B4A0` through `$C780`; `$B4B4` writes descriptor into event `+$21A` | Impact/cooldown event, reachable from wall and opponent collision continuations; **not restricted to wall contacts**. |
| `$07`, 11-frame smoke (descriptor `$42D0`) | `$A99E` turbo-use routine creates `$B520`; `$B520` points at `$42D0` | **Direct turbo-use producer proved.** The earlier "damaged-car smoke" appearance label should not be interpreted as an exclusive damage-only trigger. |
| `$09`, grass/gravel spray (descriptor `$4288`) | `$AFA4` rough-contact tail creates `$B4F0`; `$B4FE` selects `$4288` | Source-proven surface/tyre response producer (subject to speed/committed-pit gates). |
| `$0A`, fire (descriptor `$4294`) | Severe-damage `$AC44` creates `$B3EA`; `$B3EA` loads `$4294` | Source-proven exhausted-damage event. |
| `$0B`, fuel overlay (descriptor `$42B8`) | Severe-damage `$AC38` also creates `$B534` | Original task entry uses this bank; precise rendering interplay with fire is not yet established. |
| `$08`, PIT-board attendant (descriptor `$427C`) | `$ACE4` shared warning creates `$B33E`; `$B38C` selects `$427C` | Warning attendant is different from `$0E` textual status notices. |
| `$05`, pit crew (descriptor `$42C4`) | `$A640` service routine creates `$B1A8` via `$C790`; `$B1E0` loads `$42C4` | Source-proven crew spawn; pit record position and side remain as documented. |

The event allocation is not cosmetic: `$C780` delegates to `$C790/$C7BE` for a native `$244`-byte task, copies the spawning car's projected screen X/Y, and the producer stores its owner in `event+$232`. Rendering, coroutine timing and retirement remain outstanding. `$0C` has a selector at `$B52A` but no separately proven direct producer in this scan. `$0E` retains its known 6-frame descriptor at `$4390`; its original status-display path still needs integration. The two alternate `$38` frame families **must not be named "shake" yet** without the original selector. See [[Stage 3B - Native Pit Pickup, Service Exit and Graphics Effect Source Map]].
