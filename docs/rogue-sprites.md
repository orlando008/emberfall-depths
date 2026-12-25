# Rogue sprites

`tools/rogue_art.py` draws every part and packs it into `assets/heroes/rogue/normal.png` (6 poses of 64 × 64) and `attack.png` (7 poses of 96 × 96, body offset by 16). Run it again after changing a shape, color or pose. It needs Python and Pillow.

- **Columns** match the [Knight](hero-sprites.md): idle, breathing, two steps, passing, hit, then wind-up, follow-through, north, northeast, southeast, south and east contact.
- **Rows** are listed in `ROGUE_ROWS` in `src/scripts/09-rogue-art.js` and `ROWS` in the tool. Keep both in the same order.
- **Cloth** (cape, skirt and hood) is split into six tone masks, so regalia and paths can dye it. Row zero of the cape and the face rows hold fixed colors.
- **Gear** covers five armors and six weapons, including Fists. The Iron Dagger is a single blade. Every later weapon is a pair.
- **Side attacks** stab with the front dagger, then slash with the back one.
- **Assassin and Shadow Ranger** wear this body in violet and green cloth until they get art of their own.

If either atlas fails to load, the Rogue uses the original sprite.
