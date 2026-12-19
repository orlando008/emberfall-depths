# Emberfall Depths

A small, dependency-free browser dungeon crawler. Open `index.html` in a browser to play. See [Roadmap 2.0](ROADMAP.md) for the development plan. This branch includes [Phase 7.5 — Class-specific equipment and character artwork](ROADMAP.md#phase-75).

## Sound and motion

Tap the speaker on the title screen or action bar, use the music button in the Hall, or press **O**. Press **M** to mute or restore all sound. The game starts audio on your first interaction and suspends it when the tab is hidden.

Music and effects have separate volume controls. Choose a track to preview it, then close the panel to return to the current scene. Levels and reduced motion preferences are stored in this browser, separately from the hero profile. Reduced motion removes camera shake, attack lunges, moving cinders, power trails and hit flashes. Danger tiles and damage numbers remain visible.

The score plays offline using Web Audio. No downloads or audio packs are needed after extracting the game.

| Scene | Original theme |
| --- | --- |
| Hall of Heroes | A Lantern Home |
| Cinder Keep | Iron and Ash |
| Sunken Grove | Where Roots Drink |
| Prism Vaults | Light Through Stone |
| Ashen Throne | The Last Stair |
| Guardian battles | Break the Seal |
| The Lich | Crown of Embers |

## Hall of Heroes

Choose a hero on the title screen or after a run. Tap a card or press **1**, **2** or **3**, then select **Descend**. All three heroes are available from the start.

| Hero | Base HP | Critical chance | Power | Cooldown |
| --- | --- | --- | --- | --- |
| Knight | 30 | 8% | Shield Bash hits all adjacent foes, interrupts charged attacks and stuns survivors for a turn. | 6 turns |
| Rogue | 26 | 20% | Ambush strikes the weakest adjacent foe for twice your attack before defense. A kill shortens the cooldown by two turns. | 5 turns |
| Mage | 24 | 8% | Arc Bolt hits the nearest visible target within four clear steps for attack plus two, ignoring armor. It prioritizes foes charging attacks. | 5 turns |

Press **F** or tap the hero portrait on the action bar. A successful power costs one turn. A failed attempt costs nothing. The portrait counts down until the next use. Open the backpack to review your power and Embers earned this run.

### Skill trees and powers

Open the skill tree with **T**, the **Skills** button on the action bar, or **Inventory → Skill tree**. You earn one point per level from 2 through 7, in addition to the usual stat choice. Select a portrait or talent to preview it. Use the button below the tree to spend a point. Choosing a stat closes the level-up screen and saves any unused points.

The first point locks in one specialization for this run. **F** keeps your class power. **R** or the second action button uses the new power. They recharge separately. Ranged powers need a visible target within the listed number of clear steps and prioritize foes preparing an attack.

| Hero | Path | R power | Range / cooldown | Passive | F mastery |
| --- | --- | --- | --- | --- | --- |
| Knight | Paladin | Judgment stuns and bypasses armor | 2 tiles / 7 turns | Sanctuary reduces charged damage | Holy ground heals per Bash target |
| Knight | Berserker | Rend makes all adjacent foes bleed | Adjacent / 6 turns | Fury boosts melee damage at half health or less | War cry boosts Bash against bleeding foes |
| Rogue | Assassin | Viper fang pierces the weakest neighbor and causes bleeding | Adjacent / 5 turns | Exploit boosts melee hits against bleeding foes | Execution empowers Ambush against injured foes at half health or less |
| Rogue | Shadow Ranger | Pinning shot interrupts and stuns | 5 tiles / 7 turns | Quick draw shortens the cooldown on kills | Crossfire extends Ambush to 3 tiles |
| Mage | Pyromancer | Fireburst ignites the target and visible neighbors | 4 tiles / 7 turns | Kindling ignites foes on melee hits | Flashover strengthens Arc Bolt against burning foes |
| Mage | Frost Weaver | Ice lance freezes and interrupts | 4 tiles / 7 turns | Ice armor reduces melee damage while the lance recharges | Shatter boosts Arc Bolt against frozen foes |

Each path branches into two ranks of upgrades for **R** and two ranks of a passive talent. Learn one rank of each to unlock the final mastery for **F**. All six points fit into a complete tree. Saved runs retain the path, ranks, cooldowns and enemy effects. A Phase 6 save gets the points for levels already earned when you resume.

**Burn** and **bleed** damage enemies before they act, beginning on the turn of the hit. Bleeding also reduces their melee damage by 3, to a minimum of 1. **Stun** cancels a charged attack and skips one action. **Freeze** cancels the attack and skips two actions, or one for a boss. The marker above an enemy shows remaining turns. Try Ice Lance followed by Arc Bolt with Shatter against an ordinary foe.

### Difficulty

Choose a difficulty before descending. Your choice lasts for the whole run. Enemy bonuses increase gradually through depth 6. Permanent upgrades always benefit the hero without making enemies stronger.

| Mode | Combat | Embers per boss | Embers for the Amulet | Achievement |
| --- | --- | ---: | ---: | --- |
| Normal | Original enemy strength and healing | 2 | 5 | Steady hand — reach depth 6 |
| Hard | Enemies gain up to 13% health and hit 12.5% harder before rounding | 3 | 8 | Iron oath — claim the Amulet |
| Nightmare | Enemies gain up to 25% health and hit 23% harder before rounding | 4 | 12 | Nightbreaker — claim the Amulet |

On Nightmare, you recover 1 HP every 14 turns and potions restore 35% of maximum HP with a minimum of 12. On Normal and Hard, you recover 1 HP every 9–11 turns depending on level and potions restore 45% with a minimum of 15.

### Legacy and achievements

In addition to boss and Amulet rewards, earn 1 Ember per floor descended and 2 for each new achievement. Between runs, spend Embers on starting bonuses shared by all heroes.

- **Hearthstone** grants 2 maximum HP per rank, up to 6.
- **Coin pouch** adds 6 gold per rank, up to 18.
- **Wayfinder** adds a Scroll of Mapping.
- **Apothecary** adds a healing potion.

The Achievements tab tracks 16 goals, lifetime kills, best depth and victories by hero. Each achievement pays once. Gear and levels reset each run.

### Saving and profiles

Press **P** or open the backpack and choose **Save & exit** to return to the Hall. Select **Resume** to continue without spending a turn. The browser also saves after every turn, floor change, purchase, gear change and level-up choice. Resuming preserves the dungeon, enemy attacks, cooldowns and any choices you still need to make. Automatic movement stops.

Open **Profiles** in the Hall to choose or rename one of three slots. Each keeps one unfinished run, separate upgrades and achievements, lifetime statistics and the last 20 victories, deaths and retirements. Starting over requires confirmation if a run is saved. Retiring ends the run and keeps your earned Embers. Legacy purchases apply when you start a new run.

Phase 5 progress in the same browser storage carries into the first slot. Previous wins count as Normal. Run history starts with Phase 6.

**Moving to a new ZIP or browser?** Use **Legacy → Export profile** in the old copy first. In the new copy, select the destination slot and choose **Legacy → Import profile**. Confirm to replace only that slot. Export each profile separately. Phase 6 exports include the saved run. If browser storage is unavailable, use **Save & exit** and export before closing the page.

## Exploring the dungeon

Move with WASD or the arrow keys, or click or tap a destination. Move into an object from an adjacent tile to use it. This takes one turn and leaves you in place. Clicking or tapping the object walks you up to it and performs the action.

- Closed doors block sight and enemies. After opening one, move again to step through.
- Chests hold a share of the floor’s loot. Opening one collects its contents immediately. You can walk across the empty chest.
- Smash oak barrels for a chance at gold. Splinters are safe to walk over.
- Blue fountains restore 30% of maximum health, rounded up, then run dry. At full health you keep the charge and spend no turn trying to drink.
- Strike a glowing crack in the masonry to reveal a hidden vault with a chest and gold. Mapping and teleport scrolls cannot reveal or enter a sealed vault.
- A Scroll of Mapping reveals the main floor layout. Automatic travel stops at closed doors and avoids using objects along the way.

## Regions and guardians

| Depths | Region | Enemy | Boss |
| --- | --- | --- | --- |
| 1–3 | Cinder Keep | Cinder Imps aim firebolts at your tile. | On 3, back away from the Iron Warden’s hammer sweep. |
| 4–6 | Sunken Grove | Sporecaps mark a cross around you. | On 6, step diagonally out of the Briar Queen’s thorn bloom. |
| 7–9 | Prism Vaults | Prism Eyes fire along a straight line. | On 9, sidestep the Prism Drake’s breath. |
| 10 | Ashen Throne | Wraiths haunt the final floor. | Slay the Lich and step onto the Emerald Amulet to win. |

Red tiles with exclamation marks show where a special attack will land **after your next turn**. Automatic travel stops when the warning appears. Move off the marked tiles or kill the attacker. Use **Q**, **E**, **Z** or **C** for diagonal steps, or tap a neighboring tile. Taking time to think or opening the backpack costs no turns.

When a boss first comes into view, its entrance interrupts automatic travel. You can act immediately. A skull marks sealed stairs on depths 3, 6 and 9. Defeat the guardian to break the seal and earn a potion plus 8 gold per depth. Stand on the stairs and press **Enter** or tap **Down**.

### Regional hazards

Look for glowing corner marks on the floor. Automatic travel routes around these tiles unless you select one as the destination. They never spawn in the starting room or a boss arena.

- **Lava vents** burn for 4 HP every time you cross one in Cinder Keep, or 9 HP in the Ashen Throne.
- **Spore pods** burst once. Poison costs 2 HP per turn for three turns, including the step onto the pod. It stops passive healing. Drink a potion or use a fountain to clear it early.
- **Crystal traps** shatter once for 7 damage to you and 14 to each adjacent enemy. Lure a group next to a crystal to turn the trap against them.

## Class equipment

The Knight swings a sword, the Rogue strikes with daggers, and the Mage swings a staff. Move into an adjacent enemy to make a basic melee attack with any class. The Mage can still cast spells at range. Paired daggers make a single attack per turn.

| Hero | Starting weapon | Starting armor | Highest weapon tier | Highest armor tier |
| --- | --- | --- | --- | --- |
| Knight | Rusty Sword | Worn Tunic | Runeblade | Mythril Plate |
| Rogue | Iron Dagger | Tattered Leathers | Deathfangs | Nightweave Armor |
| Mage | Wooden Staff | Faded Robes | Staff of Eternity | Celestial Robes |

Each class has five [weapon tiers](ROADMAP.md#weapons) and five [armor tiers](ROADMAP.md#armor). The gear in chests, on the floor and in Copper’s shop matches your class. Both specializations keep the same equipment. Swapping gear updates your hero in the dungeon and backpack.

Phase 7 profiles and unfinished runs load with the same stats, rarity, salvage values and merchant stock. The game uses your hero’s class to display each saved item. For example, a Mage’s Epic Dagger becomes an Epic Wooden Staff worth the same 5 ATK.

## Equipment rarity

Open the backpack with **I** or **G**, or tap the pack button, hero panel or pickup banner. Inventory and trade actions cost no turns. Press **Esc** or use the close button to resume.

| Rarity | Diamonds | Color | Weapon ATK or armor DEF bonus |
| --- | --- | --- | --- |
| Common | 1 | Silver | +0 |
| Uncommon | 2 | Green | +1 |
| Rare | 3 | Blue | +2 |
| Epic | 4 | Violet | +3 |
| Legendary | 5 | Amber | +4 |

The starting chest contains at least Uncommon gear. Deeper floors improve the odds of higher rarities, with Legendary available from depth 4. Equipment in chests takes the better of two rolls. Each item keeps its original roll.

Stronger gear equips automatically. Your old equipment and any weaker or equal finds stay in the backpack. The number in parentheses compares a find with your equipped item. For example, an Epic Iron Dagger gives 5 ATK and beats Common Twin Daggers with 4 ATK.

- **Equip** swaps a spare with your current weapon or armor.
- **Salvage** shows the gold value and asks you to confirm before destroying a spare. The value depends on the item's base tier, rarity and the depth where you acquired it.
- **Trade** by moving into Copper, the fox with the floating coin. Look in the starting room first. Each floor has a fresh selection of potions, scrolls, a weapon and armor. Switch between the shop and your pack to salvage gear without leaving.

## Leveling up

Each level grants 6 maximum HP and heals 35% of your new maximum, rounded up. Even levels also add 1 attack. Choose an upgrade with **1**, **2** or **3**, or tap its card. Monsters wait until you finish all pending choices.

- **Might** adds 1 attack.
- **Guard** adds 1 defense.
- The third choice varies. **Vitality** adds 8 maximum HP and heals 8 HP, **Keen edge** raises critical hit chance by 8 percentage points, and **Soul harvest** restores 1 additional HP per kill.

Your backpack, gold and upgrades carry between floors and reset on a new run.

## Project layout

- `index.html` contains the page shell and loads the game scripts in dependency order.
- `src/styles/` contains canvas, page and menu styles.
- `src/scripts/` contains the game code, split by responsibility. The numbered filenames document load order; these are classic scripts so existing shared top-level state remains available between files.
- `assets/` contains the two title and dungeon background images that were previously embedded in the JavaScript.

## Script map

1. Setup and shared canvas helpers
2. Pixel sprites and tile artwork
3. Game data, regions, gear, merchant stock, level-up choices, heroes, skill trees and persistent profiles
4. Original score, Web Audio synthesis, sound cues and combat effects
5. Procedural level generation
6. Field of view, pathfinding, enemy special attacks, hero powers and status effects
7. Game flow and turn-based mechanics
8. Keyboard and pointer input
9. Per-frame state updates
10. Dungeon objects, regional artwork, attack warnings, equipped hero sprites, melee animations, hero power effects and world rendering
11. Equipment display, HUD, native dialogs, Hall of Heroes, sound settings, title screen and run recap
12. Animation loop and run restoration

There is no build step or package install.

## Checks

With Node.js 20 or newer, run `node --test tests/*.cjs` to check audio sequencing, preferences, visibility, travel, rewards, fountains, hidden vaults, equipment bonuses, salvage, trading, level-up choices, guardian encounters, special attacks, hazards, classes, specializations, status effects, achievements, profile persistence and connectivity across all ten depths. Playing requires only a browser.

Run `node tools/balance.cjs 100` to simulate 100 seeded games per strategy without using powers. Add a class name to activate powers, for example `node tools/balance.cjs 20 mage`. The other options are `knight` and `rogue`. Add a difficulty after the hero and optionally append `max` for all permanent upgrades, as in `node tools/balance.cjs 20 knight nightmare max`. The defaults are Normal and a fresh profile. Both bots know the route to the objective, dodge marked attacks, use ordinary loot and alternate Guard and Might upgrades. The direct route collects nearby loot. The explorer takes longer detours and shops for gear. The output compares wins, deaths by depth and potion supplies on first sight of the Lich. Use it to compare balance changes across builds. Actual players have to find the route and learn the attacks.

To simulate a specialization, pass the hero, difficulty, starting upgrades and path, for example `node tools/balance.cjs 24 mage nightmare fresh frost`. Use `paladin` or `berserker` for Knight, `assassin` or `ranger` for Rogue, and `pyro` or `frost` for Mage. The simulated player learns the power, one rank in each branch, the mastery and then the remaining ranks.
