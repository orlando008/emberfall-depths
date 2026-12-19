# Emberfall Depths — Roadmap 2.0

The [original five phases](#completed-phases) and Phases 6 through 9 are complete. [Phase 10](#phase-10) is in development, followed by Phases 11 and 12.

The goal is to make each descent feel different and give players a village to return to between runs. Keep the pixel-art style, turn-based combat, and fully offline play. Continue using a separate branch and merge for each phase.

## Second development cycle

| Phase | Focus |
| --- | --- |
| [6](#phase-6) | Difficulty, accessibility, and saving runs |
| [7](#phase-7) | Character skill trees and expanded combat |
| [7.5](#phase-75) | Class-specific equipment and character artwork |
| [8](#phase-8) | Advanced loot, enchantments, and crafting |
| [9](#phase-9) | Dungeon variety and random encounters |
| [10](#phase-10) | Rebuilding the town of Emberfall |
| [11](#phase-11) | Campaign expansion and legendary bosses |
| [12](#phase-12) | Endgame modes and challenges |

## Phase 6

### Difficulty and accessibility

- Offer Normal, Hard, and Nightmare difficulties with their own rewards and achievements.
- Tune enemy scaling and combat balance as players earn permanent upgrades.
- Let players save an unfinished dungeon run and resume it later.
- Support multiple save profiles, each with lifetime statistics and a history of past runs.

## Phase 7

### Character skill trees and expanded combat

Give each hero two specialization paths, each with distinct pixel artwork.

| Hero | First specialization | Second specialization |
| --- | --- | --- |
| Knight | Paladin | Berserker |
| Rogue | Assassin | Shadow Ranger |
| Mage | Pyromancer | Frost Weaver |

- Add visual, branching skill trees with choices at level-up.
- Let heroes use multiple active abilities, upgrade those abilities, and learn passive talents.
- Expand combat around burning, freezing, bleeding, and stunning.

## Phase 7.5

### Class-specific equipment and character artwork

Give each hero a recognizable weapon and armor progression. Players should be able to see an upgrade on their hero and still recognize the specialization they chose in Phase 7.

Create **30 distinct pixel-art designs** across the three classes. Each class gets five weapons and five armor designs, including its starting outfit. A new run begins with a Common tier 1 weapon and tier 0 armor.

#### Weapons

| Tier | Base ATK | Knight | Rogue | Mage |
| --- | ---: | --- | --- | --- |
| 1 | 2 | Rusty Sword | Iron Dagger | Wooden Staff |
| 2 | 4 | Steel Sword | Twin Daggers | Apprentice Staff |
| 3 | 6 | Longsword | Serrated Daggers | Crystal Staff |
| 4 | 9 | Greatsword | Shadow Blades | Archmage Staff |
| 5 | 12 | Runeblade | Deathfangs | Staff of Eternity |

Keep basic attacks in melee range for all three classes. Give sword swings, dagger strikes, and staff swings distinct animations and sounds. The Mage swings the staff against adjacent enemies and uses spells for ranged attacks. Keep the current turn cost and damage calculation.

#### Armor

| Tier | Base DEF | Knight | Rogue | Mage |
| --- | ---: | --- | --- | --- |
| 0 | 0 | Worn Tunic | Tattered Leathers | Faded Robes |
| 1 | 1 | Chainmail | Leather Armor | Apprentice Robes |
| 2 | 3 | Scale Armor | Studded Leather | Enchanted Robes |
| 3 | 5 | Plate Armor | Shadow Garb | Archmage Robes |
| 4 | 7 | Mythril Plate | Nightweave Armor | Celestial Robes |

Show the equipped weapon and armor on the dungeon sprite. Update both the sprite and inventory artwork when gear changes. Keep the six specialization silhouettes and colors recognizable as equipment improves.

- **Knight — Paladin and Berserker.** Progress from a worn tunic to metal plates, larger pauldrons, and ornate helmets.
- **Rogue — Assassin and Shadow Ranger.** Build up layers of leather, reinforced bracers, dark cloaks, and detailed hoods.
- **Mage — Pyromancer and Frost Weaver.** Add embroidered trim, glowing runes, and magical crystals to increasingly elaborate robes.

#### Loot, balance, and saved runs

- Match starting gear, dungeon drops, chest contents, and Copper’s stock to the hero’s class. Both specializations share their class’s equipment.
- Keep tier and rarity independent. Apply the existing bonuses after the base values above. Common adds 0, Uncommon adds 1, Rare adds 2, Epic adds 3, and Legendary adds 4.
- Preserve equipment comparisons, automatic equipping, swapping, and salvage values. Phase 8 will introduce class-specific bonuses alongside advanced loot and enchantments.
- When loading an older save or importing a profile, use the hero’s class and each item’s existing slot and tier to select the new design. Preserve rarity, acquisition depth, and stats for equipped and packed items. Map floor loot and merchant stock the same way without rerolling them.

#### Playtest checks

- Start one run per class. Check the starting gear, first chest, merchant inventory, and basic melee attack.
- Equip and swap gear before and after specializing. Verify that the weapon, armor, and specialization are readable on all six hero sprites.
- Resume a Phase 7 save and round-trip it through profile export and import. For example, a Mage’s Epic tier 1 Dagger should become an Epic Wooden Staff and still contribute **5 ATK**.

## Phase 8

### Loot, enchantments, and crafting

- Expand the inventory with graphical equipment slots for helmets, boots, gloves, rings, and amulets.
- Give equipment randomized affixes and introduce named legendary items with unique powers.
- Award set bonuses for wearing matching pieces together.
- Let players socket gemstones into gear.
- Add blacksmith services for upgrading items and rerolling enchantments.

## Phase 9

### A living dungeon

- Give elite enemies randomized modifiers.
- Add fleeing treasure goblins and mimics disguised as treasure chests.
- Offer shrine encounters that can grant powerful blessings or dangerous curses.
- Let players rescue stranded adventurers.
- Add puzzle rooms, secret passages, optional minibosses, and random dungeon events.

## Phase 10

### The town of Emberfall

The centerpiece of this cycle is a persistent, explorable pixel-art village above the dungeon. Players return to a ruined settlement and gradually rebuild it between runs. Each building changes visually as it improves.

| Building | What players can do |
| --- | --- |
| Blacksmith | Upgrade equipment and reroll enchantments. |
| Alchemist | Craft potions. |
| Tavern | Recruit companions and hear rumors. |
| Guild Hall | Accept quests and bounties. |
| Library | Browse the enemy bestiary and discovered lore. |
| Temple | Receive permanent blessings. |
| Treasury | Store valuable items. |

## Phase 11

### Beyond the Lich

Expand the campaign from **10 to 25 floors**. Defeating the Lich reveals a greater threat beyond the Ashen Throne.

- Introduce new dungeon environments, enemy families, and major bosses.
- Tell the story through cinematic pixel-art sequences, NPC dialogue, and collectible lore.

## Phase 12

### Endgame and challenges

- Add an endless dungeon, New Game Plus, and a boss rush.
- Offer daily challenges generated from a shared seed and playable offline.
- Unlock character cosmetics and rewards for legendary achievements.
- Track completion and display accomplishments in a trophy room.

## Completed phases

The original roadmap shipped in five phases.

| Phase | Focus |
| ----- | ----- |
| **1** | Environmental artwork, interactive objects, doors, treasure chests, and animation |
| **2** | Equipment rarity, inventory, merchants, and level-up choices |
| **3** | Distinct dungeon regions, new enemies, and bosses |
| **4** | Character classes, permanent progression, and achievements |
| **5** | Original soundtrack, sound design, and final polish |
