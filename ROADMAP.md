# Emberfall Depths — Roadmap 3.0

Phases [1–5](#completed-phases), [6–12](#second-development-cycle), [13](#phase-13), [14](#phase-14), [15](#phase-15), [16](#phase-16) and [17](#phase-17) are complete. **[Phase 18](#phase-18) is ready for playtesting.**

## Third development cycle

The [Phase 12 review](reviews/claudeReview1.md) praised the guardian fights and found that the campaign often gives players enough healing to ignore their warning tiles. This cycle brings those decisions into the campaign, gives the first ten floors a story, and makes rebuilding Emberfall feel earned.

Keep turn-based combat, pixel art, and offline play. Preserve existing profiles and saved runs. Continue with a separate branch and merge for each phase.

| Phase | Focus |
| --- | --- |
| [13](#phase-13) | Campaign difficulty, potions, and class balance |
| [14](#phase-14) | Early chapters, the Lich, and New Game Plus |
| [15](#phase-15) | Village restoration and rewards |
| [16](#phase-16) | Combat readability and interface layout |
| [17](#phase-17) | Soundtrack and class sound effects |
| [18](#phase-18) | Puzzles, optional encounters, and the Daily challenge |

## Phase 13

### Campaign difficulty, potions, and class balance

See the [Phase 13 balance report](docs/phase13.md) for the results.

Normal should give new players room to learn. On Hard, dodging a guardian attack should save resources that matter later. Nightmare should reward a well-built hero and careful play.

#### Phase 12 baseline

These are wins in 20 seeded campaigns per cell with a fresh profile, using the exploration and shopping route in [the balance simulator](tools/balance.cjs). The Knight uses Shield Bash in both cases. Only the Paladin spends specialization points.

| Build | Normal | Hard | Nightmare |
| --- | ---: | ---: | ---: |
| Knight without specialization | 20/20 | 7/20 | 0/20 |
| Knight with Paladin specialization | 20/20 | 20/20 | 4/20 |

On Normal, the Paladin reached the Eclipse King with **23.9 potions** on average. The unspecialized Knight averaged **12.9**. The simulator knows the route and dodges warnings, so use these results to compare changes. Check the experience with human players too.

- Measure healing from drops, shops, guardian rewards, regeneration, and skills separately. Start by testing fewer random potion drops on Normal. Check Paladin healing before changing supplies for every class.
- Compare deaths by depth and potion reserves at the Lich and Eclipse King. Adjust enemy scaling where losses cluster. Decide whether another difficulty is useful after testing all six specializations.
- Check early weapon droughts and early Legendary drops. Keep later gear worth comparing even after a lucky find.

**Playtest checks.** Repeat the same seeds on both routes, with fresh and fully upgraded profiles. Record wins, deaths by depth, and potion reserves before and after tuning. Include all three heroes and six paths. Replay Boss Rush and New Game Plus to catch unintended changes to their pacing.

## Phase 14

### Give the first ten floors a story

Give players a reason to care about the missing sunrise before they meet the Lich. Make the Emerald Amulet the first lead on the way to reclaiming the Dawn Ember on depth 25. Keep the identity of the eighth keeper a mystery until the Archive.

| Depth | Scene | What the player learns |
| --- | --- | --- |
| 1 | **A lantern at noon** — Mara lights a lantern at midday. | Daylight is fading in Emberfall. The Lich holds the Amulet on depth 10. |
| 4 | **Two notes below** — Two bells sound beneath the Sunken Grove. Mara waits for a third. | Someone is still below. Mara knows the signal. |
| 7 | **The crooked sun** — Copper recognizes an old maker’s mark in the Prism Vaults. | His family helped build something beneath the throne. |
| 10 | **A voice in the stone** — Picking up the Amulet repeats the fallen Lich’s last words. | An echo of the Lich travels with the hero. The stairs lead deeper. |

The title and opening log give both goals. **Equipment** shows the current objective after a skip or reload. On depths 11, 17 and 20, the voice comes from the Lich’s echo in the Amulet.

Three optional pages on depths 2, 5 and 8 trace Mara’s family history. In New Game Plus, **The night I took the watch** on depth 21 revisits the keeper’s choice after the Archive reveal. The third bell sounds in the epilogue, which closes on the apple on the windowsill.

**Playtest checks.** Read straight through the campaign, then skip every scene on a second run. Verify that both routes leave the next objective clear. Save and resume during the new scenes, including the Amulet pickup, without repeating rewards or spending turns.

## Phase 15

### Village restoration and rewards

See the [village at all three ranks and the reward measurements](docs/phase15.md). Repairs still cost 3 timber and Masterwork upgrades cost 5. Campaign victories now pay 21 timber before optional rewards. A repeat Normal Boss Rush clear pays 3 Embers and 1 timber before contracts.

- Give ruins visibly collapsed roofs, exposed beams, and blocked entrances. Show repaired silhouettes, open doors, and warm windows after restoration. Add trade-specific details and activity to Masterwork buildings.
- Track repeatable rewards separately from first-time achievement bonuses. Compare timber and Embers earned per run and per 100 turns in the campaign and each challenge.
- Keep the first repair affordable. Spread restoration across several descents and keep brewing, hiring, and upgrading worthwhile. Address repeated Boss Rush payouts while preserving its combat rules.

**Playtest checks.** Compare the same village at all three ranks with labels hidden. Follow a new profile through early defeats, a campaign win, and repeated Boss Rush clears. Verify that an existing profile keeps its balances and buildings.

## Phase 16

### Combat readability and interface layout

See the [combat screenshots and verification notes](docs/phase16.md). Boss Rush now frames the arena, and the encounter panel carries the guardian’s health bar.

- Keep the guardian visible during the Boss Rush introduction. Place the boss health bar clear of sealed stairs and warnings.
- Keep floating damage and status text inside the play area. Combine duplicate status messages and keep diagonal warnings readable around the hero.
- Move crowded site labels away from sprites and screen edges. Check the Shrine of Embers in a busy starting room.

**Playtest checks.** Reproduce the review’s 1600×900 layout, then repeat on a narrow phone and a short landscape viewport. Check the first turn of all nine arenas, sealed stairs, and crowded fights with reduced motion on and off.

## Phase 17

### Soundtrack and class sound effects

See the [listening guide and verification notes](docs/phase17.md). Use **Sound & motion** to preview the music, compare the heroes and test the warning cue.

- Give regional themes longer contrasting sections. Try a brighter mode in the Moon Orchard and bring its melody back in the village after the ending.
- Write an original Boss Rush theme with transitions between arenas. Keep an audible cue for incoming guardian attacks.
- Distinguish Knight, Rogue, and Mage hits and pickups. Keep the offline Web Audio synth, track preview, mute control, and separate volume settings.

**Playtest checks.** Listen through at least two loops per revised track and play consecutive arenas on headphones and phone speakers. Check that attack cues remain clear over music and that previews return to the correct scene.

## Phase 18

### Puzzles, optional encounters, and the Daily challenge

See the [Phase 18 screenshots, Daily rules and verification notes](docs/phase18.md).

- Expand the Hall of Seals with clues that require combining information. Keep an introductory puzzle and give later variants one deducible solution each.
- Show the stakes before players accept a shrine curse or optional duel. Make the reward worth considering when supplies are low. Keep a clear route past each encounter.
- Vary Daily conditions so players weigh speed against survival. Preserve the shared UTC seed, offline retries, and fewest-turns record. Show the next reset in the player’s local time.

**Playtest checks.** Verify puzzle solutions across seeds and finish runs that skip optional rooms. Replay the same Daily date across time zones and after a save. Check the local reset around midnight UTC and daylight saving changes, including that a retry cannot duplicate the first-clear reward.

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
