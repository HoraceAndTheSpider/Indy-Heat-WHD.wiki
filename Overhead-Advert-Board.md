# Special Function — Overhead Advert Board

## Purpose

Draw an overhead sponsor/advertising board across the circuit from one user-drawn line.

Supported artist tool: **Line only**.

The drawn line represents the two support feet on the ground.

## Geometry

For each endpoint/foot:

- banner bottom = `foot Y - leg height`;
- banner top = `foot Y - leg height - board height`.

The two top points and two bottom points form the banner parallelogram. Vertical end edges connect top/bottom at each support.

A perfectly vertical user line is allowed even if it is unlikely to look attractive.

## Banner appearance

Current options include:

- board colour family;
- board height;
- leg height;
- leg width: 1px or 2px;
- grey support colour;
- lighter/darker/off edge bevel;
- optional inner shade using the board colour family;
- optional faux text;
- faux text follows the banner angle;
- faux text has random run/gap lengths, occasional doubled chunks and some darker-family variation.

Leg artwork must be painted after the banner so the supports remain visibly on top where they overlap the sign.

## Ground shadow

The shadow is not a conventional drop shadow.

It is a ground-plane projection derived from the feet line:

- the feet line is the near edge of the main banner shadow;
- the shadow projects left/down or right/down across the ground;
- support shadows begin at the feet and project in the same direction;
- shadow darkens the existing Backdrop using colour-family-relative darkening, with dark-grey fallback where appropriate;
- the shadow itself does not change Foreground.

## Occlusion / Foreground rule

Screen Y increases downwards.

Therefore:

- smaller-Y foot = farther/up-screen support;
- larger-Y foot = nearer/down-screen support.

Required gameplay layering:

- banner = **Foreground** → raw mask `0` → car drives under it;
- nearer support = **Foreground** → raw mask `0` → car drives under it;
- farther support = **Background** → raw mask `1` → car drives over/in front of it;
- shadow = Background artwork only; do not alter the mask for the shadow.

## Known v0.1.6 bug

The v0.188 candidate contains `Overhead Advert Board v0.1.6`, but its `applyOcclusionMask()` states the wrong polarity:

```js
1 = artwork in front of cars
0 = artwork behind cars
```

That is reversed relative to the editor.

The current v0.1.6 then writes:

- banner = `1`;
- near support = `1`;
- far support = `0`.

This is exactly backwards.

## Required next correction

Bump the plugin to **v0.1.7** and make the final occlusion pass authoritative:

```js
const MASK_FOREGROUND = 0;
const MASK_BACKGROUND = 1;
```

Then:

- fill banner polygon with `MASK_FOREGROUND`;
- fill near support with `MASK_FOREGROUND`;
- fill far support with `MASK_BACKGROUND`.

Remove or neutralise incidental Foreground writes in the earlier banner/bevel/text/leg artwork helpers so the final mask pass is genuinely the only authority. This also avoids stray bevel pixels retaining the wrong state outside the polygon interior.

Update the status message to report semantic counts such as:

`Foreground written: N px · Background written: M px · far leg BG @ x,y · near leg FG @ x,y`

Do not report the number of `1` bits as "active Foreground" because `1` means Background in this editor.

## Acceptance test

Use a test line with clearly different endpoint Y values, for example:

- A = `(80, 80)`
- B = `(220, 150)`

Expected:

- A is the far support and must be raw mask `1` / Background;
- B is the near support and must be raw mask `0` / Foreground;
- the whole banner between them must be raw mask `0` / Foreground.

Repeat with the line drawn in reverse order to prove the rule depends on Y, not start/end order.

Also apply over an existing mixed Foreground/Background area to confirm only the board/leg footprint is rewritten and the rest of the mask remains untouched.
