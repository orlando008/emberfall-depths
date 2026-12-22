# Knight idle • Roundhelm

[Knight reference](art-source/knight-roundhelm.png) · [Sunwing reference for a future Paladin](art-source/paladin-sunwing.png)

These are independent idle parts in `assets/heroes/knight/`. There is no runtime integration in this stage. Sunwing is concept art only.

## Registration

Each cell is 64 × 64. Pixel (0, 0) is top left. Coordinates are zero-based and increase right and down. Draw at the cell origin without trimming transparent margins. Directions below are screen directions before mirroring.

| Landmark | Pixel (x, y) |
| --- | --- |
| Neck | (33, 31) |
| Plume root | (33, 11) |
| Back shoulder, left | (22, 34) |
| Back fist | (21, 43) |
| Front shoulder, right | (42, 34) |
| Front elbow | (45, 40) |
| Front hand and weapon grip | (53, 39) |
| Left sole | (25, 58) |
| Right sole | (41, 58) |

Both boots include an outline at y = 59. The visor eyes occupy x = 33–34 and 40–41 at y = 22–23. The two helmets have identical silhouettes. The blade tips, including outline, are at (53, 17) for Rusty Sword and (53, 3) for Runeblade.

## Assembly

Replace A with armor ID 0 (Worn Tunic) or 4 (Mythril Plate). Replace W with weapon ID 1 (Rusty Sword) or 5 (Runeblade). Each row is a complete transparent part. Draw in this order.

| Order | File | Coverage |
| --- | --- | --- |
| 1 | `cape-A-masks.png` | Short frayed cloth or full mantle |
| 2 | `back-arm-A.png` | Shoulder through relaxed closed fist |
| 3 | `legs-A.png` | Hips, both legs and boots |
| 4 | `torso-A.png` | Tunic or breastplate, belt and hem |
| 5 | `helmet-A.png` | Helmet, visor and eyes |
| 6 | `plume-masks.png` | Shared plume |
| 7 | `weapon-W.png` | Complete sword through pommel |
| 8 | `front-arm-A.png` | Shoulder through fingers wrapping the grip |

Keep the front arm and sword registered through motion. The hand covers the handle at x = 52–54, y = 37–41. Use the entire legacy outfit for any unsupported combination or specialization when integrating this art.

## Regalia masks

Each 64 × 256 mask strip holds four disjoint white alpha masks. Crop each 64 × 64 cell into a transparent scratch canvas and tint with `source-in`. Composite the results at (0, 0) in the corresponding layer. Keep the outline fixed. The other three slots take regalia shades. No pixel reads are needed.

| Source y | Role | Original |
| --- | --- | --- |
| 0 | Outline | #110f1d |
| 64 | Dark | #721b35 |
| 128 | Mid | #c62540 |
| 192 | Light | #ff5050 |

## Idle art checks

Decoded the PNGs, rebuilt each masked part and composited the eight layers for each pairing. All 15 parts and four assemblies have binary alpha, one four-connected foreground component, no enclosed transparent holes and clear cell edges. The grip, eyes, soles and single-pixel sword tips were checked on both tiers. Bounds include the outline.

| Armor | Weapon | Inclusive x | Inclusive y | Opaque colors |
| --- | --- | --- | --- | --- |
| 0 | 1 | 5–58 | 5–59 | 16 |
| 0 | 5 | 5–60 | 3–59 | 20 |
| 4 | 1 | 5–58 | 5–59 | 19 |
| 4 | 5 | 5–60 | 3–59 | 17 |
