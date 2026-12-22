# Knight poses • Roundhelm

[Knight reference](art-source/knight-roundhelm.png) · [Sunwing reference for a future Paladin](art-source/paladin-sunwing.png)

These are independent pose strips in `assets/heroes/knight/`. There is no runtime integration in this stage. Sunwing is concept art only.

## Idle registration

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

Keep the front arm and sword registered through motion. In idle the hand covers the handle at x = 52–54, y = 37–41. Use the entire legacy outfit for any unsupported combination or specialization when integrating this art.

## Regalia masks

Each 512 × 256 mask sheet holds four disjoint white alpha masks. Crop each 64 × 64 cell from the selected pose column into a transparent scratch canvas and tint with `source-in`. Composite the results at (0, 0) in the corresponding layer. Keep the outline fixed. The other three slots take regalia shades. No pixel reads are needed.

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
| 0 | 1 | 5–58 | 5–59 | 17 |
| 0 | 5 | 5–60 | 3–59 | 20 |
| 4 | 1 | 5–58 | 5–59 | 20 |
| 4 | 5 | 5–60 | 3–59 | 20 |

## Pose columns

All 15 sheets use the same eight columns in the order below. Read a 64 × 64 rectangle at x = 64 × column, y = 0 for a normal 512 × 64 strip. For cape and plume, select the same x at each of the four source y positions listed above. Mirror the entire registered stack about the cell center to face left.

Coordinates are absolute within a cell. Angles are clockwise from upright. They describe the baked-in direction of the weapon and hand. Do not apply the rotation a second time.

| Column | Pose | Front shoulder | Elbow | Grip | Angle | Left sole | Right sole | Rusty tip | Rune tip |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 0 | Idle | 42,34 | 45,40 | 53,39 | 0° | 25,58 | 41,58 | 53,17 | 53,3 |
| 1 | Breathing idle | 42,33 | 45,39 | 53,38 | 0° | 25,58 | 41,58 | 53,16 | 53,2 |
| 2 | Step left | 41,35 | 45,41 | 53,40 | 4° | 27,56 | 41,58 | 55,18 | 55,4 |
| 3 | Step right | 43,35 | 46,41 | 53,39 | −2° | 21,58 | 46,56 | 53,17 | 51,3 |
| 4 | Passing step | 42,33 | 45,39 | 53,38 | 3° | 25,58 | 40,55 | 55,16 | 55,2 |
| 5 | Attack wind-up | 40,34 | 50,31 | 52,21 | −62° | 23,58 | 42,58 | 32,11 | 20,4 |
| 6 | Attack swing | 17,36 | 20,43 | 27,36 | 109° | 17,58 | 38,58 | 48,43 | 61,48 |
| 7 | Hit | 39,35 | 39,44 | 47,44 | 19° | 24,58 | 43,55 | 55,23 | 59,10 |

The preview alternates columns 2, 4, 3, 4 while walking and uses 5 and 6 for the strike. The raised blade crosses above the eyes. The swing brings the hand across the chest, leaving room for the full blade. These poses include a complete weapon even during the attack. Runtime timing, slash effects, reduced motion and fallback are still pending.

## Pose verification

Decoded the exported sheets and recomposed the color masks. Tested both armor IDs against both weapons in each of eight columns.

- 120 of 120 individual parts passed four-neighbor connectivity, enclosed-hole, binary-alpha and cell-edge checks, counting each reconstructed cloth layer as one part.
- 32 of 32 assembled silhouettes were four-connected with at least two rows or columns of transparent padding on every side. The raised Runeblade starts on row 3. Its swing ends at x = 61.
- Both arms connect to the body. Every blade retained its original pixels through the grip transform, including the runes. Each sword has one foremost tip pixel. The fingers cover the full 3 × 5 grip area in its rotated position.
- Compared both boot shapes against the registered idle boots at the new sole positions. Both feet and both eyes remain visible. Each assembled frame uses 17–20 opaque colors.
- Column 0 preserves all original layer silhouettes and anchors. Shading changes are confined to the armor, helmet, cloth and leather. The two original idle weapons are pixel-identical.
