# Rogue sprites

`tools/rogue_art.py` draws every part and packs it into `assets/heroes/rogue/normal.png` (6 poses of 64 × 64) and `attack.png` (12 poses of 96 × 96, body offset by 16). Run it again after changing a shape, color or pose. It needs Python and Pillow.

- **Columns** match the [Knight](hero-sprites.md): idle, breathing, two steps, passing, hit, then wind-up, follow-through, north, northeast, southeast, south and east contact.
- **Rows** are listed in `ROGUE_ROWS` in `src/scripts/09-rogue-art.js` and `ROWS` in the tool. Keep both in the same order.
- **Cloth** (cape, skirt and hood) is split into six tone masks, so regalia and paths can dye it. Row zero of the cape and the face rows hold fixed colors.
- **Gear** covers five armors and six weapons, including Fists. The Iron Dagger is a single blade. Every later weapon is a pair.
- **Side attacks** stab with the front dagger, then slash with the back one.
- **Assassin and Shadow Ranger** share the body, arms, armor and daggers. Each adds its own hood, face and signature gear from `assassin-*.png` or `ranger-*.png`, with rows listed in `ROGUE_PATH_ROWS`. If those files are missing, the path wears the shared hood in violet or green.
- **The Ranger** rests with his bow in front and his dagger behind. For a strike the hands trade places, and he stabs once. The Assassin's scarf is always crimson, since regalia dyes only the cape, skirt and hood.
- **Pinning Shot** uses attack columns 7 to 11: east, northeast, southeast, north and south. The `bow` row holds the drawn string and `loose` the released one. Viper Fang and Ambush reuse the strike poses.

If either atlas fails to load, the Rogue uses the original sprite.
