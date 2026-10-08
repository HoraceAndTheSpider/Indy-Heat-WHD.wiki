# Original Disk.1 Resource Schedule

Updated: 8 October 2026. This is the **single index** for the original game's resource-directory entries. It includes unidentified entries explicitly instead of silently treating them as code. Full decoding and usage details remain on the linked subject pages; artwork already in the Wiki is linked where a known image exists.

## Source and counting rule

- Original source: [`whdload/data/Disk.1`](https://github.com/HoraceAndTheSpider/Indy-Heat-WHD/raw/refs/heads/master/whdload/data/Disk.1), **901,120 bytes**, Git blob SHA `8422415c1a60195b5e82edb43731f01ba1262aa6` when inventoried on 8 October 2026.
- Packed main program: sector **22** (`$2C00`), Imploder output `$1206A` bytes, loaded at runtime `$1000`. The resource-directory table begins at main image `+$3C6A` / runtime `$4C6A`. Each directory record is **22 bytes** and its sector/size values are big-endian.
- **Valid physical resource IDs:** `$00..$6A` = **107 entries**. One further sequential-looking 22-byte slot starts with ID `$006B` but has an impossible sector number **13,308** and decompressed size **14,676,122** (far outside a 1,760-sector disk); it is **not accepted as a disk resource**. An older statement that the resource directory contained 108 usable entries counted this malformed slot. Do not use it as a file or make a false graphical classification.
- The catalogue includes every physically indexed record, whether currently understood or unknown. Items not present in this schedule are original executable/code, incidental buffers/embedded tables or non-directory bytes—not *additional* indexed resources. **Unknown listed items must not be called code merely because their role has not been decoded.**
- The schedule is derived from the current checked-in `app/indyheat.js` File Imploder decruncher and resource table parser plus the byte-exact GitHub `Disk.1`. It does not rely on earlier rendered Dropbox images.
- `Unpacked bytes` are directory values; even where the decoder recognises File Imploder payloads, this table is an index rather than a claim that every stream has the same compression/wrapper (`KLUD` audio differs).

## All resource-directory entries

| ID | First sector | Sectors | Unpacked bytes | Established purpose / status | Confidence | Further reference / extraction |
|---|---:|---:|---:|---|---|---|
| `$00` | 151 | 1 | 310 | Unknown payload (do not assume code) | Unclassified | — |
| `$01` | 152 | 329 | 182,004 | ChipTracker music – BIGRUN | Format confirmed | [[Audio Resources and Formats]]; [extracted module](https://github.com/HoraceAndTheSpider/Indy-Heat-WHD/blob/master/data/audio/resource_01_BIGRUN.bin) |
| `$02` | 481 | 32 | 51,200 | Unclassified graphic-sized/presentation candidate; **not identified** | Format and role not yet confirmed | — |
| `$03` | 513 | 6 | 51,200 | Unclassified graphic-sized/presentation candidate; **not identified** | Format and role not yet confirmed | — |
| `$04` | 519 | 27 | 51,200 | Unclassified graphic-sized/presentation candidate; **not identified** | Format and role not yet confirmed | — |
| `$05` | 546 | 46 | 47,584 | Pit crew (304 frames) | Established | [[Race Presentation and Graphics Resources]]; [contact sheet](images/pit_crew_05_sequences.png) |
| `$06` | 592 | 2 | 2,288 | Car damage/debris (64) | Established | [[Race Presentation and Graphics Resources]] |
| `$07` | 594 | 1 | 596 | Damaged-car smoke (11) | Established | [[Race Presentation and Graphics Resources]] |
| `$08` | 595 | 4 | 5,984 | PIT-board attendants (64) | Established | [[Race Presentation and Graphics Resources]]; [contact sheet](images/pit_board_08_male_female.png) |
| `$09` | 599 | 2 | 2,064 | Grass/gravel tyre spray (56) | Established | [[Race Presentation and Graphics Resources]]; [contact sheet](images/resource_09_grass_gravel_tyre_spray.png) |
| `$0A` | 601 | 3 | 2,148 | Fire overlay (33) | Established | [[Race Presentation and Graphics Resources]] |
| `$0B` | 604 | 4 | 3,144 | Out-of-fuel overlay (26) | Established | [[Race Presentation and Graphics Resources]] |
| `$0C` | 608 | 2 | 1,292 | Out-of-fuel smoke/effect (25) | Established | [[Race Presentation and Graphics Resources]]; [contact sheet](images/resource_0c_out_of_fuel_smoke.png) |
| `$0D` | 610 | 2 | 5,304 | Speedometer (17) | Established | [[Race Presentation and Graphics Resources]] |
| `$0E` | 612 | 2 | 2,312 | PIT notice boards/HUD refresh (6) | Established | [[Race Presentation and Graphics Resources]]; [contact sheet](images/resource_0e_speedometer_pit_status.png) |
| `$0F` | 614 | 3 | 2,704 | Flag man/starting gun (36) | Established | [[Race Presentation and Graphics Resources]]; [contact sheet](images/flag_man_0f_frames.png) |
| `$10` | 617 | 15 | 10,518 | Driver faces A (44) | Established | [[Race Presentation and Graphics Resources]]; [contact sheet](images/driver_faces_00_43_female.png) |
| `$11` | 632 | 15 | 10,518 | Driver faces B (44) | Established | [[Race Presentation and Graphics Resources]]; [contact sheet](images/driver_faces_00_43_female.png) |
| `$12` | 647 | 32 | 51,008 | Unclassified graphic-sized/presentation candidate; **not identified** | Format and role not yet confirmed | — |
| `$13` | 679 | 1 | 766 | Unknown payload (do not assume code) | Unclassified | — |
| `$14` | 680 | 1 | 766 | Unknown payload (do not assume code) | Unclassified | — |
| `$15` | 681 | 3 | 4,246 | Unknown payload (do not assume code) | Unclassified | — |
| `$16` | 684 | 10 | 8,374 | Regional/North USA map graphics and marker display data | Established | [[Track Data and Runtime Setup#Regional maps]] |
| `$17` | 694 | 2 | 868 | Unknown payload (do not assume code) | Unclassified | — |
| `$18` | 696 | 4 | 2,562 | West Canada circuit MiniMap / preview; one 78×51 five-plane BOB | Established | [[Race, Car and Pit Runtime Structures#Miniature circuit preview and regional-map marker]] |
| `$19` | 700 | 4 | 2,562 | South California circuit MiniMap / preview; one 78×51 five-plane BOB | Established | [[Race, Car and Pit Runtime Structures#Miniature circuit preview and regional-map marker]] |
| `$1A` | 704 | 4 | 2,562 | Michigan circuit MiniMap / preview; one 78×51 five-plane BOB | Established | [[Race, Car and Pit Runtime Structures#Miniature circuit preview and regional-map marker]] |
| `$1B` | 708 | 4 | 2,562 | Illinois circuit MiniMap / preview; one 78×51 five-plane BOB | Established | [[Race, Car and Pit Runtime Structures#Miniature circuit preview and regional-map marker]] |
| `$1C` | 712 | 1 | 70 | Unknown payload (do not assume code) | Unclassified | — |
| `$1D` | 713 | 4 | 2,562 | New Jersey circuit MiniMap / preview; one 78×51 five-plane BOB | Established | [[Race, Car and Pit Runtime Structures#Miniature circuit preview and regional-map marker]] |
| `$1E` | 717 | 4 | 2,562 | East Canada circuit MiniMap / preview; one 78×51 five-plane BOB | Established | [[Race, Car and Pit Runtime Structures#Miniature circuit preview and regional-map marker]] |
| `$1F` | 721 | 4 | 2,562 | Kentucky circuit MiniMap / preview; one 78×51 five-plane BOB | Established | [[Race, Car and Pit Runtime Structures#Miniature circuit preview and regional-map marker]] |
| `$20` | 725 | 5 | 2,562 | North California circuit MiniMap / preview; one 78×51 five-plane BOB | Established | [[Race, Car and Pit Runtime Structures#Miniature circuit preview and regional-map marker]] |
| `$21` | 730 | 4 | 2,562 | Colorado circuit MiniMap / preview; one 78×51 five-plane BOB | Established | [[Race, Car and Pit Runtime Structures#Miniature circuit preview and regional-map marker]] |
| `$22` | 734 | 4 | 2,562 | Indianapolis circuit MiniMap / preview; one 78×51 five-plane BOB | Established | [[Race, Car and Pit Runtime Structures#Miniature circuit preview and regional-map marker]] |
| `$23` | 738 | 1 | 5,932 | Unknown payload (do not assume code) | Unclassified | — |
| `$24` | 739 | 5 | 2,216 | Audio effect sample; sample identity TBD | Audio format confirmed; identity open | [[Audio Resources and Formats]]; [extracted PCM](https://github.com/HoraceAndTheSpider/Indy-Heat-WHD/blob/master/data/audio/resource_24.bin) |
| `$25` | 744 | 3 | 1,412 | Audio effect sample; sample identity TBD | Audio format confirmed; identity open | [[Audio Resources and Formats]]; [extracted PCM](https://github.com/HoraceAndTheSpider/Indy-Heat-WHD/blob/master/data/audio/resource_25.bin) |
| `$26` | 747 | 14 | 7,040 | Audio effect sample; sample identity TBD | Audio format confirmed; identity open | [[Audio Resources and Formats]]; [extracted PCM](https://github.com/HoraceAndTheSpider/Indy-Heat-WHD/blob/master/data/audio/resource_26.bin) |
| `$27` | 761 | 7 | 3,650 | Audio effect sample; sample identity TBD | Audio format confirmed; identity open | [[Audio Resources and Formats]]; [extracted PCM](https://github.com/HoraceAndTheSpider/Indy-Heat-WHD/blob/master/data/audio/resource_27.bin) |
| `$28` | 768 | 8 | 3,678 | Audio effect sample; sample identity TBD | Audio format confirmed; identity open | [[Audio Resources and Formats]]; [extracted PCM](https://github.com/HoraceAndTheSpider/Indy-Heat-WHD/blob/master/data/audio/resource_28.bin) |
| `$29` | 776 | 12 | 6,050 | Audio effect sample; sample identity TBD | Audio format confirmed; identity open | [[Audio Resources and Formats]]; [extracted PCM](https://github.com/HoraceAndTheSpider/Indy-Heat-WHD/blob/master/data/audio/resource_29.bin) |
| `$2A` | 788 | 2 | 676 | Audio effect sample; sample identity TBD | Audio format confirmed; identity open | [[Audio Resources and Formats]]; [extracted PCM](https://github.com/HoraceAndTheSpider/Indy-Heat-WHD/blob/master/data/audio/resource_2A.bin) |
| `$2B` | 790 | 5 | 2,540 | Audio effect sample; sample identity TBD | Audio format confirmed; identity open | [[Audio Resources and Formats]]; [extracted PCM](https://github.com/HoraceAndTheSpider/Indy-Heat-WHD/blob/master/data/audio/resource_2B.bin) |
| `$2C` | 795 | 4 | 1,628 | Audio effect sample; sample identity TBD | Audio format confirmed; identity open | [[Audio Resources and Formats]]; [extracted PCM](https://github.com/HoraceAndTheSpider/Indy-Heat-WHD/blob/master/data/audio/resource_2C.bin) |
| `$2D` | 799 | 3 | 1,448 | Audio effect sample; sample identity TBD | Audio format confirmed; identity open | [[Audio Resources and Formats]]; [extracted PCM](https://github.com/HoraceAndTheSpider/Indy-Heat-WHD/blob/master/data/audio/resource_2D.bin) |
| `$2E` | 802 | 5 | 2,348 | Audio effect sample; sample identity TBD | Audio format confirmed; identity open | [[Audio Resources and Formats]]; [extracted PCM](https://github.com/HoraceAndTheSpider/Indy-Heat-WHD/blob/master/data/audio/resource_2E.bin) |
| `$2F` | 807 | 3 | 1,352 | Audio effect sample; sample identity TBD | Audio format confirmed; identity open | [[Audio Resources and Formats]]; [extracted PCM](https://github.com/HoraceAndTheSpider/Indy-Heat-WHD/blob/master/data/audio/resource_2F.bin) |
| `$30` | 810 | 2 | 832 | Audio effect sample; sample identity TBD | Audio format confirmed; identity open | [[Audio Resources and Formats]]; [extracted PCM](https://github.com/HoraceAndTheSpider/Indy-Heat-WHD/blob/master/data/audio/resource_30.bin) |
| `$31` | 812 | 13 | 6,398 | Audio effect sample; sample identity TBD | Audio format confirmed; identity open | [[Audio Resources and Formats]]; [extracted PCM](https://github.com/HoraceAndTheSpider/Indy-Heat-WHD/blob/master/data/audio/resource_31.bin) |
| `$32` | 825 | 26 | 13,648 | Audio effect sample; sample identity TBD | Audio format confirmed; identity open | [[Audio Resources and Formats]]; [extracted PCM](https://github.com/HoraceAndTheSpider/Indy-Heat-WHD/blob/master/data/audio/resource_32.bin) |
| `$33` | 851 | 11 | 5,646 | Audio effect sample; sample identity TBD | Audio format confirmed; identity open | [[Audio Resources and Formats]]; [extracted PCM](https://github.com/HoraceAndTheSpider/Indy-Heat-WHD/blob/master/data/audio/resource_33.bin) |
| `$34` | 862 | 14 | 7,658 | Audio effect sample; sample identity TBD | Audio format confirmed; identity open | [[Audio Resources and Formats]]; [extracted PCM](https://github.com/HoraceAndTheSpider/Indy-Heat-WHD/blob/master/data/audio/resource_34.bin) |
| `$35` | 876 | 4 | 1,552 | Audio effect sample; sample identity TBD | Audio format confirmed; identity open | [[Audio Resources and Formats]]; [extracted PCM](https://github.com/HoraceAndTheSpider/Indy-Heat-WHD/blob/master/data/audio/resource_35.bin) |
| `$36` | 880 | 2 | 974 | Audio effect sample; sample identity TBD | Audio format confirmed; identity open | [[Audio Resources and Formats]]; [extracted PCM](https://github.com/HoraceAndTheSpider/Indy-Heat-WHD/blob/master/data/audio/resource_36.bin) |
| `$37` | 882 | 2 | 832 | Audio effect sample; sample identity TBD | Audio format confirmed; identity open | [[Audio Resources and Formats]]; [extracted PCM](https://github.com/HoraceAndTheSpider/Indy-Heat-WHD/blob/master/data/audio/resource_37.bin) |
| `$38` | 884 | 18 | 12,968 | Racing cars (336) | Established | [[Race Presentation and Graphics Resources]]; [contact sheet](images/cars_38_normal_examples.png) |
| `$39` | 902 | 56 | 51,200 | Illinois – Backdrop graphic (320×256 × 5 planes) | Established | [[Track Data and Runtime Setup]] |
| `$3A` | 958 | 3 | 10,244 | Illinois – Foreground/occlusion (1bpp) | Established | [[Track Data and Runtime Setup]] |
| `$3B` | 961 | 2 | 4,480 | Illinois – Surface/collision map (160×112, 2bpp) | Established | [[Track Data and Runtime Setup]] |
| `$3C` | 963 | 1 | 1,120 | Illinois – Recovery direction grid (40×28 bytes) | Established | [[Track Data and Runtime Setup]] |
| `$3D` | 964 | 63 | 51,200 | New Jersey – Backdrop graphic (320×256 × 5 planes) | Established | [[Track Data and Runtime Setup]] |
| `$3E` | 1,027 | 4 | 10,240 | New Jersey – Foreground/occlusion (1bpp) | Established | [[Track Data and Runtime Setup]] |
| `$3F` | 1,031 | 3 | 4,480 | New Jersey – Surface/collision map (160×112, 2bpp) | Established | [[Track Data and Runtime Setup]] |
| `$40` | 1,034 | 1 | 1,120 | New Jersey – Recovery direction grid (40×28 bytes) | Established | [[Track Data and Runtime Setup]] |
| `$41` | 1,035 | 63 | 51,200 | West Canada – Backdrop graphic (320×256 × 5 planes) | Established | [[Track Data and Runtime Setup]] |
| `$42` | 1,098 | 5 | 10,244 | West Canada – Foreground/occlusion (1bpp) | Established | [[Track Data and Runtime Setup]] |
| `$43` | 1,103 | 3 | 4,480 | West Canada – Surface/collision map (160×112, 2bpp) | Established | [[Track Data and Runtime Setup]] |
| `$44` | 1,106 | 1 | 1,120 | West Canada – Recovery direction grid (40×28 bytes) | Established | [[Track Data and Runtime Setup]] |
| `$45` | 1,107 | 63 | 51,200 | South California – Backdrop graphic (320×256 × 5 planes) | Established | [[Track Data and Runtime Setup]] |
| `$46` | 1,170 | 6 | 10,244 | South California – Foreground/occlusion (1bpp) | Established | [[Track Data and Runtime Setup]] |
| `$47` | 1,176 | 3 | 4,480 | South California – Surface/collision map (160×112, 2bpp) | Established | [[Track Data and Runtime Setup]] |
| `$48` | 1,179 | 1 | 1,120 | South California – Recovery direction grid (40×28 bytes) | Established | [[Track Data and Runtime Setup]] |
| `$49` | 1,180 | 57 | 51,200 | East Canada – Backdrop graphic (320×256 × 5 planes) | Established | [[Track Data and Runtime Setup]] |
| `$4A` | 1,237 | 5 | 10,240 | East Canada – Foreground/occlusion (1bpp) | Established | [[Track Data and Runtime Setup]] |
| `$4B` | 1,242 | 2 | 4,480 | East Canada – Surface/collision map (160×112, 2bpp) | Established | [[Track Data and Runtime Setup]] |
| `$4C` | 1,244 | 1 | 1,120 | East Canada – Recovery direction grid (40×28 bytes) | Established | [[Track Data and Runtime Setup]] |
| `$4D` | 1,245 | 53 | 51,200 | Indianapolis – Backdrop graphic (320×256 × 5 planes) | Established | [[Track Data and Runtime Setup]] |
| `$4E` | 1,298 | 2 | 10,240 | Indianapolis – Foreground/occlusion (1bpp) | Established | [[Track Data and Runtime Setup]] |
| `$4F` | 1,300 | 2 | 4,480 | Indianapolis – Surface/collision map (160×112, 2bpp) | Established | [[Track Data and Runtime Setup]] |
| `$50` | 1,302 | 1 | 1,120 | Indianapolis – Recovery direction grid (40×28 bytes) | Established | [[Track Data and Runtime Setup]] |
| `$51` | 1,303 | 45 | 26,308 | ChipTracker music – BIGRUNHISCORE | Format confirmed | [[Audio Resources and Formats]]; [extracted module](https://github.com/HoraceAndTheSpider/Indy-Heat-WHD/blob/master/data/audio/resource_51_BIGRUNHISCORE.bin) |
| `$52` | 1,348 | 23 | 51,200 | Unclassified graphic-sized/presentation candidate; **not identified** | Format and role not yet confirmed | — |
| `$53` | 1,371 | 8 | 6,470 | Unknown payload (do not assume code) | Unclassified | — |
| `$54` | 1,379 | 6 | 7,812 | Unknown payload (do not assume code) | Unclassified | — |
| `$55` | 1,385 | 6 | 7,812 | Unknown payload (do not assume code) | Unclassified | — |
| `$56` | 1,391 | 18 | 51,200 | Unclassified graphic-sized/presentation candidate; **not identified** | Format and role not yet confirmed | — |
| `$57` | 1,409 | 8 | 14,184 | Unknown payload (do not assume code) | Unclassified | — |
| `$58` | 1,417 | 6 | 51,200 | Unclassified graphic-sized/presentation candidate; **not identified** | Format and role not yet confirmed | — |
| `$59` | 1,423 | 3 | 12,526 | Unknown payload (do not assume code) | Unclassified | — |
| `$5A` | 1,426 | 51 | 51,200 | Michigan – Backdrop graphic (320×256 × 5 planes) | Established | [[Track Data and Runtime Setup]] |
| `$5B` | 1,477 | 4 | 10,244 | Michigan – Foreground/occlusion (1bpp) | Established | [[Track Data and Runtime Setup]] |
| `$5C` | 1,481 | 2 | 4,480 | Michigan – Surface/collision map (160×112, 2bpp) | Established | [[Track Data and Runtime Setup]] |
| `$5D` | 1,483 | 1 | 1,120 | Michigan – Recovery direction grid (40×28 bytes) | Established | [[Track Data and Runtime Setup]] |
| `$5E` | 1,484 | 55 | 51,200 | Colorado – Backdrop graphic (320×256 × 5 planes) | Established | [[Track Data and Runtime Setup]] |
| `$5F` | 1,539 | 3 | 10,240 | Colorado – Foreground/occlusion (1bpp) | Established | [[Track Data and Runtime Setup]] |
| `$60` | 1,542 | 2 | 4,480 | Colorado – Surface/collision map (160×112, 2bpp) | Established | [[Track Data and Runtime Setup]] |
| `$61` | 1,544 | 1 | 1,120 | Colorado – Recovery direction grid (40×28 bytes) | Established | [[Track Data and Runtime Setup]] |
| `$62` | 1,545 | 68 | 51,200 | North California – Backdrop graphic (320×256 × 5 planes) | Established | [[Track Data and Runtime Setup]] |
| `$63` | 1,613 | 5 | 10,240 | North California – Foreground/occlusion (1bpp) | Established | [[Track Data and Runtime Setup]] |
| `$64` | 1,618 | 3 | 4,480 | North California – Surface/collision map (160×112, 2bpp) | Established | [[Track Data and Runtime Setup]] |
| `$65` | 1,621 | 1 | 1,120 | North California – Recovery direction grid (40×28 bytes) | Established | [[Track Data and Runtime Setup]] |
| `$66` | 1,622 | 67 | 51,200 | Kentucky – Backdrop graphic (320×256 × 5 planes) | Established | [[Track Data and Runtime Setup]] |
| `$67` | 1,689 | 5 | 10,240 | Kentucky – Foreground/occlusion (1bpp) | Established | [[Track Data and Runtime Setup]] |
| `$68` | 1,694 | 4 | 4,480 | Kentucky – Surface/collision map (160×112, 2bpp) | Established | [[Track Data and Runtime Setup]] |
| `$69` | 1,698 | 1 | 1,120 | Kentucky – Recovery direction grid (40×28 bytes) | Established | [[Track Data and Runtime Setup]] |
| `$6A` | 1,699 | 5 | 2,312 | Unknown payload (do not assume code) | Unclassified | — |

## Graphical resource accounting

Currently decoded graphics-object frame banks are `$05–$11` (13 banks) plus `$38` (cars). The existing decoder identifies **1,066 frames** across these 14 banks (including `$10/$11` faces and `$38` cars). The ten `$0A02`-byte retail circuit previews are additional, separate single-frame graphics; physical track Backdrops and Foreground masks are also graphics rather than object-frame banks. Other graphics-sized resources must be separately classified before claiming completeness.

The complete graphical-asset documentation goal is: a source-clean, reproducible decompressed binary; format/size/palette; all numbered frames in a contact sheet; individual transparent PNGs for sprites; and links to the runtime selector and game-code addresses. Images already in `wiki/images/` are **evidence** rather than substitutes for Disk.1 extraction. No artwork is generated or replaced by this index.

## Notes on classifications

- Four resources per retail physical circuit are fixed at ten bases: `$39`, `$3D`, `$41`, `$45`, `$49`, `$4D`, `$5A`, `$5E`, `$62`, `$66` (the game reuses Indianapolis for event 11).
- `$51` is **music**, **not** part of a four-resource track group. `$52..$59` lie between the Indianapolis and Michigan track groups and currently require format-specific identification; matching bitmap lengths alone do not prove which scene each image depicts.
- The ten circuit-preview resource IDs are `$18`, `$19`, `$1A`, `$1B`, `$1D`, `$1E`, `$1F`, `$20`, `$21`, `$22`. `$1C` is *not* a preview and remains unclassified.
- `$24..$37` are the original **20 audio-sample resources**. The individual sample meanings await listening/visual confirmation from the project owner; see [[Audio Resources and Formats]].
- `$6A` is an additional resource after Kentucky's four-item group; do not assume it is a fifth Kentucky layer.
- The physical first sector is measured in 512-byte sectors; a resource's `readSize` or occupied sectors should not be mistaken for its **unpacked** size.
