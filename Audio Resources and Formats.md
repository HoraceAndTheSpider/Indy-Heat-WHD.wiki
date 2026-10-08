# Audio Resources and Formats

Updated: 8 October 2026. This page records **format and storage findings** only; it does not claim to have identified each sound by ear. See [[Original Disk.1 Resource Schedule]] for the complete resource directory and sizes.

## Confirmed music

Two distinct game music resources have been extracted and identified as **ChipTracker-format music**:

| Resource | Label found in data | Unpacked bytes | Existing extracted file | Interpretation |
|---|---|---:|---|---|
| `$01` | `BIGRUN` | 182,004 | [`data/audio/resource_01_BIGRUN.bin`](https://github.com/HoraceAndTheSpider/Indy-Heat-WHD/blob/master/data/audio/resource_01_BIGRUN.bin) | Main music |
| `$51` | `BIGRUNHISCORE` | 26,308 | [`data/audio/resource_51_BIGRUNHISCORE.bin`](https://github.com/HoraceAndTheSpider/Indy-Heat-WHD/blob/master/data/audio/resource_51_BIGRUNHISCORE.bin) | High-score music |

The ChipTracker identity and the successful extraction are confirmed project findings, **not** a proposal to rerun disk-wide audio-format research. A source-compatible renderer/replayer may be investigated independently if an editor needs playback. Do not relabel these two resources as unidentified tracker/module candidates.

## Confirmed sound samples

Resources **`$24..$37` (20 total)** are the game's original sound-effect family. The existing `data/audio/resource_XX.bin` files are **raw signed 8-bit mono PCM sample data of the kind stored as the BODY portion of an Amiga 8SVX sample, without an 8SVX/FORM header**. They are **not** complete IFF `FORM 8SVX` files. Container/metadata are absent in those files; therefore an IFF player expecting `FORM`, `VHDR`, and `BODY` must add an appropriate wrapper or import them as raw PCM.

Audio playback rates, looping, each sound's on-screen/gameplay meaning, and the exact source-side variation in playback parameters have **not** been established by this documentation. Sample rate must not be guessed from file length. The original program has an audio control/resource table adjacent to runtime `$D0D0`; `$30` occurs twice with differing parameters, so the same extracted sample can be selected with different playback settings.

Original disk storage is **not uniformly the same as the extracted `.bin` format**. Some packed sound resources have a `KLUD` wrapper and an output length; others are handled through the normal Imploder path. The files listed below are already extracted PCM, and no extra resource-discovery pass is needed before identifying their audible content.

| Resource | Unpacked / extracted bytes | Existing raw PCM extraction | Audible identity |
|---|---:|---|---|
| `$24` | 2,216 | [`resource_24.bin`](https://github.com/HoraceAndTheSpider/Indy-Heat-WHD/blob/master/data/audio/resource_24.bin) | To be identified with the project owner |
| `$25` | 1,412 | [`resource_25.bin`](https://github.com/HoraceAndTheSpider/Indy-Heat-WHD/blob/master/data/audio/resource_25.bin) | To be identified with the project owner |
| `$26` | 7,040 | [`resource_26.bin`](https://github.com/HoraceAndTheSpider/Indy-Heat-WHD/blob/master/data/audio/resource_26.bin) | To be identified with the project owner |
| `$27` | 3,650 | [`resource_27.bin`](https://github.com/HoraceAndTheSpider/Indy-Heat-WHD/blob/master/data/audio/resource_27.bin) | To be identified with the project owner |
| `$28` | 3,678 | [`resource_28.bin`](https://github.com/HoraceAndTheSpider/Indy-Heat-WHD/blob/master/data/audio/resource_28.bin) | To be identified with the project owner |
| `$29` | 6,050 | [`resource_29.bin`](https://github.com/HoraceAndTheSpider/Indy-Heat-WHD/blob/master/data/audio/resource_29.bin) | To be identified with the project owner |
| `$2A` | 676 | [`resource_2A.bin`](https://github.com/HoraceAndTheSpider/Indy-Heat-WHD/blob/master/data/audio/resource_2A.bin) | To be identified with the project owner |
| `$2B` | 2,540 | [`resource_2B.bin`](https://github.com/HoraceAndTheSpider/Indy-Heat-WHD/blob/master/data/audio/resource_2B.bin) | To be identified with the project owner |
| `$2C` | 1,628 | [`resource_2C.bin`](https://github.com/HoraceAndTheSpider/Indy-Heat-WHD/blob/master/data/audio/resource_2C.bin) | To be identified with the project owner |
| `$2D` | 1,448 | [`resource_2D.bin`](https://github.com/HoraceAndTheSpider/Indy-Heat-WHD/blob/master/data/audio/resource_2D.bin) | To be identified with the project owner |
| `$2E` | 2,348 | [`resource_2E.bin`](https://github.com/HoraceAndTheSpider/Indy-Heat-WHD/blob/master/data/audio/resource_2E.bin) | To be identified with the project owner |
| `$2F` | 1,352 | [`resource_2F.bin`](https://github.com/HoraceAndTheSpider/Indy-Heat-WHD/blob/master/data/audio/resource_2F.bin) | To be identified with the project owner |
| `$30` | 832 | [`resource_30.bin`](https://github.com/HoraceAndTheSpider/Indy-Heat-WHD/blob/master/data/audio/resource_30.bin) | To be identified with the project owner |
| `$31` | 6,398 | [`resource_31.bin`](https://github.com/HoraceAndTheSpider/Indy-Heat-WHD/blob/master/data/audio/resource_31.bin) | To be identified with the project owner |
| `$32` | 13,648 | [`resource_32.bin`](https://github.com/HoraceAndTheSpider/Indy-Heat-WHD/blob/master/data/audio/resource_32.bin) | To be identified with the project owner |
| `$33` | 5,646 | [`resource_33.bin`](https://github.com/HoraceAndTheSpider/Indy-Heat-WHD/blob/master/data/audio/resource_33.bin) | To be identified with the project owner |
| `$34` | 7,658 | [`resource_34.bin`](https://github.com/HoraceAndTheSpider/Indy-Heat-WHD/blob/master/data/audio/resource_34.bin) | To be identified with the project owner |
| `$35` | 1,552 | [`resource_35.bin`](https://github.com/HoraceAndTheSpider/Indy-Heat-WHD/blob/master/data/audio/resource_35.bin) | To be identified with the project owner |
| `$36` | 974 | [`resource_36.bin`](https://github.com/HoraceAndTheSpider/Indy-Heat-WHD/blob/master/data/audio/resource_36.bin) | To be identified with the project owner |
| `$37` | 832 | [`resource_37.bin`](https://github.com/HoraceAndTheSpider/Indy-Heat-WHD/blob/master/data/audio/resource_37.bin) | To be identified with the project owner |

## Evidence and continued work

- Original source is `whdload/data/Disk.1`; resource IDs come from the original `$4C6A` directory (main offset `$3C6A`). The established retail loader/decompression contract is on [[Disk Image, Loader and Runtime Resource Map]].
- **Settled:** two ChipTracker music files; twenty extracted raw 8-bit sample bodies; audio resource-table location. Do not reopen location/format identification as a prerequisite to unrelated work.
- **Not yet classified by listening:** which of the twenty sample resources corresponds to an engine, gear, pit, crash, impact, menu, etc. Keep IDs neutral until confirmed. The project owner will assist with this identification when needed.
- A future sample-contact/audio reference should preserve original bytes, sample-rate evidence, and any loop/retrigger interpretation, rather than applying destructive audio filters.
