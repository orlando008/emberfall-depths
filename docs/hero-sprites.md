# Knight, Paladin and Berserker sprites

[Knight reference](art-source/knight-roundhelm.png) · [Sunwing reference for the Paladin](art-source/paladin-sunwing.png)

These are independent pose strips in `assets/heroes/knight/`. Each of the three looks supports five armor tiers and six weapon tiers, including Fists. All 90 outfits share the Knight’s arms, legs, torso and weapons.

## Idle registration

Each normal cell is 64 × 64. Pixel (0, 0) is top left. Coordinates are zero-based and increase right and down. Draw at the cell origin without trimming transparent margins. Directions below are screen directions before mirroring.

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

Both boots include an outline at y = 59. The visor eyes occupy x = 33–34 and 40–41 at y = 22–23. Both paths keep those eye positions. The Paladin keeps teal eyes and the Berserker has orange-red eyes. The blade tips, including outline, are at (53, 17) for Rusty Sword and (53, 3) for Runeblade.

## Assembly

Use the equipment IDs in the table for A and W. The armor and weapon choices are independent.

| Tier | Armor A | Weapon W |
| --- | --- | --- |
| 0 | Worn Tunic | Fists |
| 1 | Chainmail | Rusty Sword |
| 2 | Scale Armor | Steel Sword |
| 3 | Plate Armor | Longsword |
| 4 | Mythril Plate | Greatsword |
| 5 | — | Runeblade |

Scale Armor has four staggered rows of rounded steel scales, two on each side of a bronze belt. Bronze edges the collar and hem, the single large steel shoulder plate, and the steel shin guards over dark boots. The Greatsword has a dark fuller, bright steel edge, iron guard and leather wrap. Only the Runeblade has a luminous edge.

Each row is a complete transparent part. Draw in this order.

| Order | File | Coverage |
| --- | --- | --- |
| 1 | `cape-A-masks.png` | Short frayed cloth or full mantle |
| 2 | `back-arm-A.png` | Shoulder through relaxed closed fist |
| 3 | `legs-A.png` | Hips, both legs and boots |
| 4 | `torso-A.png` | Tunic or breastplate, belt and hem |
| 5 | `helmet-A.png` | Helmet, visor and eyes |
| 6 | `plume-masks.png` | Shared plume |
| 7 | `weapon-W.png` | Complete sword through pommel. Omit for Fists |
| 8 | `front-arm-A.png` | Shoulder through fingers wrapping the grip. Substitute the punch arm for unarmed attacks |

Keep the front arm and sword registered through motion. In idle the hand covers the handle at x = 52–54, y = 37–41. Use the entire legacy outfit for any unsupported combination or specialization.

## Specialization layers

Each entry below has a normal sheet and a matching sheet under `attack/`. The body and head use the same anchors as the base Knight. The extra pieces use the same cells for all five armor tiers.

| Order | Paladin | Berserker |
| --- | --- | --- |
| Back | `paladin-cape-masks` | `berserker-cape-masks` |
| Body | Shared back arm, legs and torso | Shared back arm, legs and torso |
| Front detail | `paladin-tabard` on tier 0, then `paladin-sun` on every tier | `berserker-mantle` over the chest |
| Plume | `paladin-crest-masks` | `berserker-mane-masks` |
| Head | `paladin-helmet` | `berserker-helmet` |
| Foreground | Shared weapon and front arm or punch | Shared weapon and front arm or punch |

The rear cloth flares at the hem, the plume bends at the free end and the shoulder fur lifts at its outer edge. The raised arm and blade pass in front of the far wing or horn. That side of the helmet is foreshortened on the wind-up and north attack to leave the visor clear.

## Pose registration

The 36 base Knight strips have matching wide strips with the same names under `attack/`. Five additional `attack/punch-A.png` strips carry the unarmed attacks. Body coordinates in both tables are relative to the same 64 × 64 origin. Add exactly **(16, 16)** to each coordinate in the attack sheets. Directions refer to the unmirrored sprite. Positive angles are clockwise from an upright sword and are baked into the art.

Ordinary strips are 384 × 64. Use x = 64 × column. The old logical hit pose moves into the space vacated by the attack columns.

| Column | Pose | Front shoulder | Elbow | Grip | Angle | Left sole | Right sole |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 0 | Idle | 42,34 | 45,40 | 53,39 | 0° | 25,58 | 41,58 |
| 1 | Breathing | 42,33 | 45,39 | 53,38 | 0° | 25,58 | 41,58 |
| 2 | Step left | 41,35 | 45,41 | 53,40 | 0° | 27,56 | 41,58 |
| 3 | Step right | 43,35 | 46,41 | 53,39 | 0° | 21,58 | 46,56 |
| 4 | Passing | 42,33 | 45,39 | 53,38 | 0° | 25,58 | 40,55 |
| 5 | Hit | 40,35 | 39,44 | 47,44 | 19° except Runeblade (0°) | 24,58 | 43,55 |

Attack strips are 672 × 96. Use x = 96 × column. The wind-up soles are (23,58) and (42,58). All strike variants plant them at (21,58) and (45,58). Column 1 is the original logical swing pose, with the hand reaching right and the blade traveling down at 45° to the horizontal. Column 6 adds the horizontal contact before that follow-through.

| Column | Pose | Front shoulder | Elbow | Grip | Angle |
| --- | --- | --- | --- | --- | --- |
| 0 | Wind-up | 40,34 | 50,31 | 52,21 | −62° |
| 1 | Side follow-through | 43,35 | 46,42 | 52,37 | 135° |
| 2 | North | 43,35 | 48,30 | 50,23 | 0° |
| 3 | Northeast | 43,35 | 49,36 | 52,30 | 45° |
| 4 | Southeast | 43,35 | 44,43 | 51,44 | 135° |
| 5 | South | 43,35 | 48,43 | 57,41 | 180° |
| 6 | East contact | 40,34 | 36,42 | 42,40 | 90° |

The south grip sits two pixels farther right to clear the front boot with the widest blade. The Greatsword guard is foreshortened in the wind-up and raised on its inner edge for the north strike. Diagonal Rusty Sword tips taper to a single point.

### Unarmed attacks

Fists is a valid saved tier. Omit the weapon layer for both idle and attack. Use the normal front arm in ordinary poses. On attack, replace it with the matching tier's punch strip. Column 0 pulls the fist back. Column 1 retracts it after horizontal contact. Other columns use a short impact spark beyond the knuckles. There is no blade, arc or sword sound.

| Column | 0 | 1 | 2 | 3 | 4 | 5 | 6 |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Fist center | 49,32 | 57,38 | 51,14 | 61,19 | 60,51 | 59,56 | 66,35 |

## Regalia masks

Cape and plume files have four rows of disjoint alpha masks. Use the pose column and row times cell size to select the source rectangle. For the base Knight the renderer tints each row in a scratch canvas with `source-in` and composites the rows onto the outfit. No pixel reads are needed when playing from disk.

| Normal y | Attack y | Channel | Original |
| --- | --- | --- | --- |
| 0 | 0 | Outline | #110f1d |
| 64 | 96 | Dark | #721b35 |
| 128 | 192 | Mid | #c62540 |
| 192 | 288 | Light | #ff5050 |

For both paths row zero contains fixed-color pixels. Draw it directly to preserve outlines, the gold hem, white feather highlights and natural fur. Tint rows 1–3 with the dark, mid and light regalia colors. The Paladin’s cape and crest store their original blue-gray and white pixels in those rows. Draw all four rows unchanged for Original. Colored looks use row 2 for broad cloth surfaces and row 3 for narrow highlights. Only three small white glints per piece can remain fixed in row zero. The Berserker uses the Knight’s crimson shades. Helmets, horns, eyes, front fur and the sunburst are independent of regalia.

## Runtime

- `outfitArt` selects a complete outfit. All required normal and attack strips must load at their expected dimensions. The cache key includes the current path so choosing a specialization or restoring a save selects its art immediately. A missing or malformed path sheet disables that entire specialization, including all its armor tiers. Missing shared sheets disable the affected outfits. Both cases fall back to a complete legacy sprite and its original weapon animation. The [Rogue](rogue-sprites.md) has its own atlases. The Mage still uses its existing art.
- `09-knight-art.js` caches the assembled image and white flash mask by armor, weapon, regalia, sheet and column. Fractional scaling shares the skeleton's nearest-neighbor 4× enlargement and filtered reduction. Scaled frames are cached for the current display size.
- `drawSprite` keeps the original 1.44-tile body size and shadow. It expands only the canvas bounds by a quarter of that size on every side for attacks. The lunging position and horizontal flip also apply to the slash.
- The existing 245 ms melee timer controls the pose. The first 32% is wind-up. Horizontal strikes switch from contact to follow-through at 68%. Western strikes mirror the entire stack. North and south respect facing. Sword attacks draw only the arc as an effect, since the blade is part of the layered outfit. Reduced motion holds idle.
- The existing painted HUD portrait stays in place. Its sprite fallback, Hall, equipment, skills, village, story, save previews and results use the same outfit entry point.

## Regression checks

Run `node --test tests/*.cjs` from the repository root. The Knight suite decodes the exported PNGs using Node built-ins. It checks 90 gear combinations across eight core poses and five additional strike variants per combination, for 1,170 assemblies. It checks four-neighbor connectivity, clear edges, boot pixels, shoulder registration, grip or fist registration, the face window and each blade’s projected length and single-pixel point. Maximum shoulder displacement is √5 pixels. Walking reuses the exact upright blade and finger pixels. The small opening at the hip uses the untinted shadow channel.

Renderer fixtures cover each of the 18 missing path sheets, legacy classes, path changes, regalia cache keys, scaling, all eight directions, attack expiry, hit and reduced motion. The browser proof uses a local file launch at 1600 × 900, 390 × 844 and 844 × 390 with every equipment combination.
