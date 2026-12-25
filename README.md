# Emberfall Depths

**[Play Emberfall Depths in your browser](https://orlando008.github.io/emberfall-depths/)**

A small, dependency-free browser dungeon crawler. You can also download it and open `index.html` to play offline. [Phase 24](docs/phase24.md) adds portable backups for all three profiles. You can check both saved runs before restoring a profile. The [Review 3 fixes](docs/review3-fixes.md) add gear for the lower regions, a quieter ending and guardian deaths. [Roadmap 4.0](ROADMAP.md) covers the campaign changes inspired by [Review 2](reviews/claudeReview2.md).

[View the art gallery](docs/art100x.md) for the illustrated Hall of Heroes, phone layout and guardian arenas.

## Sound and motion

Tap the speaker on the title screen, action bar or results panel, use the music button in the Hall, or press **O**. Press **M** to mute or restore all sound. The game starts audio on your first interaction and suspends it when the tab is hidden.

## Controllers and custom keys

Xbox, PlayStation, Switch and most other controllers work once you press a button. Move with the stick or d-pad, including diagonals. The bottom button takes stairs and selects, and the right button waits and goes back. On-screen labels switch to match whichever device you used last. Open **O → Controls** for the full layout, or to choose the button names yourself if they do not match your controller.

Change any key on the same screen. Picking a key that is in use swaps the two. Arrows, the numpad, Enter and Esc always work. Custom keys are saved in your browser for all profiles.

Press **Alt+Enter** or tap the corner brackets on the title screen for fullscreen. The sound panel also has the fullscreen button, credits and version number. Fullscreen needs browser support, so the button is hidden where it is unavailable.

Music and effects have separate volume controls. Open **Follow the game** to preview music by scene. Close the panel to return to the current scene. Tap **Knight**, **Rogue** or **Mage** to hear a hit and pickup. Use **Test warning** to check the attack signal over any track.

Levels and reduced motion preferences are stored in this browser, separately from the hero profile. Reduced motion removes camera shake, attack lunges, moving cinders, power trails and hit flashes. Danger tiles and damage numbers remain visible. With reduced motion on, damage numbers fade in place. Heroes move straight to their destinations, guardians hold a static warning pose, and stairs and repairs show the finished scene immediately.

A raised weapon or gathering light signals a guardian preparing to act. The red tiles show where an attack will land. Take as long as you need to choose your next turn. The Lich raises its emerald when it can summon a skeleton on its next turn.

The [score](docs/phase17.md) plays offline using Web Audio. No downloads or audio packs are needed after extracting the game.

| Scene | Original theme |
| --- | --- |
| Hall of Heroes | A Lantern Home |
| Cinder Keep | Iron and Ash |
| Sunken Grove | Where Roots Drink |
| Prism Vaults | Light Through Stone |
| Ashen Throne | The Last Stair |
| Guardian battles | Break the Seal |
| The Lich | Crown of Embers |
| Drowned Belfry | Two Bells Below |
| Brass Foundry | Teeth of the Mill |
| Moon Orchard | The Last Apple |
| Star Archive | Ink of the Heavens |
| Hollow Sun | Under a Black Sun |
| Eclipse King | No Ninth Keeper |
| Emberfall after dawn | Windows Open Wide |
| Boss Rush | Nine Iron Gates |

## Hall of Heroes

Choose a hero on the title screen or after a run. Tap a card or press **1**, **2** or **3**, then select **Descend**. All three heroes are available from the start.

| Hero | Base HP | Critical chance | Power | Cooldown |
| --- | --- | --- | --- | --- |
| Knight | 30 | 8% | Shield Bash hits all adjacent foes, interrupts charged attacks and stuns survivors for a turn. | 6 turns |
| Rogue | 26 | 20% | Ambush strikes the weakest adjacent foe for twice your attack before defense. A kill shortens the cooldown by two turns. | 5 turns |
| Mage | 24 | 8% | Arc Bolt hits the nearest visible target within four clear steps for attack plus two, ignoring armor. It prioritizes foes charging attacks. | 5 turns |

Press **F** or tap the hero portrait on the action bar. A successful power costs one turn. A failed attempt costs nothing. The portrait counts down until the next use. Open the backpack to review your power and Embers earned this run.

### Skill trees and powers

Open the skill tree with **T**, the **Skills** button on the action bar, or **Inventory → Skills**. You earn one point per level from 2 through 7, in addition to the usual stat choice. Select a portrait or talent to preview it. Use the button below the tree to spend a point. Unused points are saved.

Leveling up takes one or two steps. First pick a stat. If you have a skill point, the next screen offers it: a choice of path at first, then the skill tree. **Save point** or **Esc** keeps it for later.

Spending the first point locks in one specialization for this run. **F** keeps your class power. **R** or the second action button uses the new power. They recharge separately. Ranged powers need a visible target within the listed number of clear steps and prioritize foes preparing an attack.

| Hero | Path | R power | Range / cooldown | Passive | F mastery |
| --- | --- | --- | --- | --- | --- |
| Knight | Paladin | Judgment stuns and bypasses armor | 2 tiles / 7 turns | Sanctuary reduces charged damage | Holy ground heals per Bash target |
| Knight | Berserker | Rend makes all adjacent foes bleed | Adjacent / 6 turns | Fury boosts melee damage at half health or less | War cry boosts Bash against bleeding foes |
| Rogue | Assassin | Viper fang pierces the weakest neighbor and causes bleeding | Adjacent / 5 turns | Exploit boosts melee hits against bleeding foes | Execution empowers Ambush against injured foes at half health or less |
| Rogue | Shadow Ranger | Pinning shot interrupts and stuns | 5 tiles / 7 turns | Quick draw shortens the cooldown on kills | Crossfire extends Ambush to 3 tiles |
| Mage | Pyromancer | Fireburst ignites the target and visible neighbors | 4 tiles / 7 turns | Kindling ignites foes on melee hits | Flashover strengthens Arc Bolt against burning foes |
| Mage | Frost Weaver | Ice lance freezes and interrupts | 4 tiles / 7 turns | Ice armor reduces melee damage while the lance recharges | Shatter boosts Arc Bolt against frozen foes |

Each path branches into two ranks of upgrades for **R** and two ranks of a passive talent. Learn one rank of each to unlock the final mastery for **F**. All six points fit into a complete tree. Saved runs retain the path, ranks, cooldowns and enemy effects. A Phase 6 save gets the points for levels already earned when you resume.

**Burn** and **bleed** damage enemies before they act, beginning on the turn of the hit. Bleeding also reduces their melee damage by 3, to a minimum of 1. In the campaign, each rank of Fury or Exploit increases the reduction by 1. Crossfire lets a Shadow Ranger use Ambush from 2–3 tiles away at 1.5× attack in the campaign. An adjacent Ambush still deals 2× attack before armor. **Stun** cancels a charged attack and skips one action. **Freeze** cancels the attack and skips two actions, or one for a boss. The marker above an enemy shows remaining turns. A shared caption such as **Stun ×3** counts affected enemies. Each still has its own damage number. Try Ice Lance followed by Arc Bolt with Shatter against an ordinary foe.

### Difficulty

Choose a difficulty before descending. Your choice lasts for the whole run. Enemy bonuses increase gradually through depth 6. Permanent upgrades never increase enemy strength.

| Mode | Campaign combat | Embers per boss | Embers for victory | Achievement |
| --- | --- | ---: | ---: | --- |
| Normal | Original enemy strength and healing | 2 | 5 | Steady hand — reach depth 6 |
| Hard | Enemies gain up to 11% health and hit 10% harder before rounding | 3 | 8 | Iron oath — bring back the Dawn Ember |
| Nightmare | Enemies gain up to 17% health and hit 16% harder before rounding, rising to 23% and 20% below the Lich | 4 | 12 | Nightbreaker — bring back the Dawn Ember |

On Nightmare, you recover 1 HP every 14 turns and potions restore 35% of maximum HP with a minimum of 12. On Normal and Hard, you recover 1 HP every 9–11 turns depending on level and potions restore 45% with a minimum of 15.

### Campaign supplies

Random potion drops depend on what you carry when a floor generates or an enemy falls.

| Difficulty | Standard chance | Half chance | No random bottles | Extra gold replaces the guardian potion |
| --- | --- | --- | --- | --- |
| Normal | 0–2 | 3 | 4 or more | 5 or more |
| Hard and Nightmare | 0–1 | 2 | 3 or more | 4 or more |

From depth 11 on, carrying fewer than two bottles increases standard odds by 50%. Shops, village preparations, secret vaults, existing loot and saved supplies remain available at any count. There is no carry limit.

Mapping and Teleport scrolls use their original drop rates through depth 3. From depth 4, each floor checks your reserves separately. A skipped floor or chest scroll becomes a gemstone. You can always buy more scrolls. Scout rewards, lost packs, secret vaults and starting supplies keep their usual contents.

| Scroll | Standard chance | Half chance | No random floor or chest drops |
| --- | --- | --- | --- |
| Mapping | 0–1 | 2–3 | 4 or more |
| Teleport | 0 | 1–2 | 3 or more |

New Game Plus uses the same limits with room for two more potions at each step. Its guardians always award a bottle. Daily, Boss Rush and Endless keep their earlier loot rules, and all four challenges keep their earlier skill rules. Challenge enemies still scale up to +13% HP and +12.5% damage on Hard or +25% HP and +23% damage on Nightmare.

### Legacy and achievements

In addition to boss and victory rewards, earn 1 Ember per campaign floor descended and 2 for each new achievement. Between runs, spend Embers on starting bonuses shared by all heroes.

- **Hearthstone** grants 2 maximum HP per rank, up to 6.
- **Coin pouch** adds 6 gold per rank, up to 18.
- **Wayfinder** adds a Scroll of Mapping.
- **Apothecary** adds a healing potion.

The Achievements tab tracks 26 goals, lifetime kills, best depth and victories by hero. Each achievement pays once. Levels reset each run. The Treasury can carry spare gear into a new run.

### Saving and profiles

Press **P** or open the backpack and choose **Save & exit** to return to the Hall. Select **Resume** to continue without spending a turn. The browser also saves after every turn, floor change, purchase, gear change and level-up choice. Resuming preserves the dungeon, enemy attacks, cooldowns and any choices you still need to make. Automatic movement stops.

Open **Profiles** in the Hall to choose or rename one of three slots. Each keeps one campaign save and one challenge save, separate upgrades and achievements, lifetime statistics and the last 20 victories, deaths and retirements. New history entries show timber and split Embers into repeatable play, one-time achievements and Daily bonuses. Older entries keep their original totals. Starting over asks for confirmation before replacing a save of the same kind. Retiring ends the run and keeps your earned Embers. Legacy purchases apply to new campaigns, Endless and New Game Plus.

A save from the original ten-floor campaign keeps its village, inventory, wins and achievements. A previous victory displays as depth 10 in the Hall. If you saved at the Ashen Throne, collecting the Amulet creates a staircase under your feet. If you already finished that run, start a new one to explore the expanded campaign.

Phase 5 progress in the same browser storage carries into the first slot. Previous wins count as Normal. Run history starts with Phase 6.

**Moving to a new ZIP, browser or device?** In the old copy, press **P** to save any live run. Open **Hall of Heroes → Profiles → Back up all 3**. Keep the downloaded JSON file outside the game folder.

1. Open the new copy and select **Profiles → Restore file…**. Choose the JSON file.
2. Under **From the backup**, choose a profile. Under **On this device**, choose a destination. Compare the campaign, challenge and village progress on both sides.
3. **Replace slot** overwrites that entire profile, including both saves. Choose **Cancel** to leave it alone. Use **Restore another** to bring over another profile from the same file.

**Legacy → Export profile** still saves just the active profile. Both import buttons accept older single-profile files. Sound and motion preferences stay on the device. If the browser cannot save, you can retry or choose **Play temporarily**. Export again before closing a temporary session. See the [backup guide](docs/phase24.md) for examples.

## Challenges and trophies

Open **Hall of Heroes → Challenges**. Choose a hero and difficulty for Boss Rush, Endless or New Game Plus. The daily challenge sets both for everyone. Press **P** to suspend a challenge and return to the Hall. You can resume either save from **Heroes**, including yesterday’s unfinished daily. Starting a different challenge replaces the suspended challenge after confirmation.

| Challenge | Goal and rules | Personal record |
| --- | --- | --- |
| Daily challenge | Defeat the Iron Warden and exit floor 3. The UTC date on your device determines the hero, starting bonus, special rule and three floors on Normal. The Challenges card shows the next reset in local time. Play offline and retry as often as you like. The first clear for each date earns 3 extra Embers. | Fewest turns per date |
| Boss Rush | Fight the nine guardians in order. Heroes start at level 2 on Hard and level 4 on Nightmare, with skill points to spend. The gate between arenas heals 35% of maximum HP, clears poison, resets powers and improves equipment. Bosses 3, 6 and 9 each pay 1 Ember on Normal, 2 on Hard or 3 on Nightmare. Pick up the Dawn Ember to earn 1 timber and one guardian credit for the Guild bounty. | Guardians beaten and fewest turns to victory |
| Endless | Collect the Amulet at depth 10 as usual. After the Eclipse King, the stairs lead to a new version of depths 11–25. Each repeat adds 25% of base enemy HP, 4 attack and 2 defense. | Highest floor reached across all loops |
| New Game Plus | Win the 25-floor campaign to unlock a harder campaign. Start at level 7 with six skill points and a copy of your last winning weapon adapted to your class. Phase 11 winners receive a top-tier Epic weapon until their next campaign victory. Completing the run earns the usual victory bonus plus 5 Embers. | Total clears |

See [Daily rules](docs/phase18.md#daily-challenge) for the five rotating conditions. Open Equipment to review the rule during a run. The minimap shows extra incoming melee damage while a penalty is active, including any shrine curse.

Daily challenges and Boss Rush use fixed starting equipment without Legacy or Temple bonuses. Endless and New Game Plus include those bonuses. Challenges leave prepared supplies, companions, town weapons and Treasury gear for the campaign. Kills, boss rewards, contracts and achievements still count. Campaign wins and best depth stay separate.

In **Hall of Heroes → Trophies**, equip regalia for all heroes on the current profile. The outfits change the hero’s appearance without affecting stats. Earn **Sunward** by winning the campaign, **Tideglass** by clearing a daily, **Hellfire** by winning Boss Rush, **Nightfall** by reaching Endless floor 26 and **Aurora** by winning New Game Plus. The room also tracks achievements, bestiary entries and lore. Expand **Daily records** to compare your clears.

## The town of Emberfall

Choose **Visit Emberfall** in the Hall of Heroes or after a run. **V** also opens the village from the title, hero selection or results screen. Click a building to walk there, tap a road to explore, or use the arrows or **WASD** to move between buildings. **Enter** focuses a service. **Esc** returns to the Hall.

Each profile starts with seven ruins and **4 timber**. Spend 3 timber to restore a building and 5 more to upgrade it to Masterwork. Earn 1 timber when you reach each even campaign depth, 1 for each campaign guardian and 1 for each rescued scout. Daily, Endless and New Game Plus guardians award 2 timber each. Boss Rush pays 1 timber per clear. Timber, buildings, contracts, the Library and stored equipment survive death. Saves from before the village was added start with a fresh village and keep their dungeon progress.

Look for broken rafters and barricades at ruins. Restored shops have lit windows and open doors. Masterwork shops have their own moving details, such as sparks at the forge and bubbles at the Alchemist. **Reduced motion** keeps the scene still. See [all three ranks](docs/phase15.md#village-at-each-rank).

| Building | Restored | Masterwork |
| --- | --- | --- |
| Blacksmith | Spend 1 timber to temper, enchant or reroll your next starting weapon or a spare item in the Treasury or saved backpack. | Temper up to +2. |
| Alchemist | Brew an extra healing potion for 1 timber. | Prepare up to three extra potions. |
| Tavern | Listen to rumors or hire Pip the fox for 1 Ember. Pip heals 2 HP every third kill. | Hear more rumors or hire Vale the owl for 1 Ember to add 1 damage to each **F** hit. |
| Guild Hall | Accept one hunt or rescue contract at a time. Track it in Equipment and return to claim timber and Embers. | Hunt elites or floor guardians. |
| Library | Browse the creatures you have defeated and stories you have uncovered. | Read enemy stats, special attacks and guardian stories. |
| Temple | Spend 3 Embers on the permanent Blessing of Life for +3 HP. | Spend 6 Embers on the permanent Blessing of Stone for +1 defense. |
| Treasury | Store two pieces of spare gear. | Store five pieces. |

**Preparing a campaign.** Visit the village square to see what is ready. A starting weapon, extra potions and one hired companion last for one new run. Temple blessings also apply to Endless and New Game Plus. Resuming a save leaves these preparations untouched.

**Saving gear.** Before a campaign ends, use **P** to save and exit. Open the Treasury and choose **Store** on a spare item. You can return it to the same save, leave it in the vault or **Pack for next run**. Packed gear moves into the new backpack once. Its class appearance adapts to the new hero and its acquisition depth resets to 1 for salvage and smithing prices. It retains its tier, rarity, enchantments, set, gem and up to two upgrades. A region bonus stays behind.

## Exploring the dungeon

Move with WASD or the arrow keys, or click or tap a destination. Move into an object from an adjacent tile to use it. This takes one turn and leaves you in place. Clicking or tapping the object walks you up to it and performs the action.

- Closed doors block sight and enemies. After opening one, move again to step through.
- Chests hold a share of the floor’s loot. Opening a real chest collects its contents immediately. You can walk across the empty chest.
- Smash oak barrels for a chance at gold. Splinters are safe to walk over.
- Blue fountains restore 30% of maximum health, rounded up, then run dry. At full health you keep the charge and spend no turn trying to drink.
- Strike a glowing crack in the masonry to reveal a hidden vault with a chest and gold. Mapping and teleport scrolls cannot reveal or enter a sealed vault.
- A Scroll of Mapping reveals the main floor layout. Automatic travel stops at closed doors and avoids using objects along the way.

## A living dungeon

A diagonal attack or interaction needs both side tiles clear. Use **Q**, **E**, **Z** or **C**, or tap the adjacent object. A blocked corner costs no turns. Step around the obstruction and try again. Tapping a distant object still plans a route to it.

Look for a floating diamond over an encounter. Move into the object or tap it to inspect it. You can leave and return without spending a turn. Accepting an encounter or finishing a puzzle takes one turn. You can always reach the stairs without using these sites.

| Encounter | What to look for | What happens |
| --- | --- | --- |
| Shrine of Embers | A glowing altar on odd depths | Inspect the offer for free. A blessing grants +2 ATK and +1 DEF. A curse restores full health and cures poison immediately, then adds 2 damage to incoming melee hits. Stat changes expire on descent. |
| Stranded scout | A wounded adventurer with an amber hat and a walking staff on even depths | Spend one potion to rescue the scout and earn 2 Embers and a Scroll of Mapping. |
| Hall of Seals | A blue obelisk and a floor mosaic | Start with Sun, Moon and Leaf. Star joins at depth 4. Look for clues about which seal lies between two others or sits closer to one than the other. A fourth clue appears from depth 11. Use Undo to revise your sequence before the fourth press. A wrong answer resets the seals. Solving the puzzle opens a passage through the wall and awards a gemstone. |
| Gilded Sentinel | A gold warrior on depths 2, 5, 8, 10, 12, 15, 18, 21 and 24 | Check its stats and Sunburst damage before accepting. Step away from marked tiles. Win a healing potion and an Epic or Legendary weapon or armor. The Sentinel never seals the stairs. |

Successive four-seal Halls use different clue patterns, even if you skipped the last one. See the [puzzle guide](docs/phase20.md) for examples.

The game saves your partial puzzle answers, shrine outcome, rescued scouts and active encounters with the floor. Phase 8 saves keep their current layout. Descend to generate the first floor with the new encounters.

### Enemies and surprises

- **Elites** wear a colored diamond and award extra XP and gold. Ironclad adds 2 DEF, Fierce adds 2 ATK, Stalwart adds 50% HP and Vampiric heals up to 3 HP on a melee hit. Watch the enemy panel as you approach. The gold you win spills out and flies to you.
- **Treasure Goblins** run when spotted, pausing every other turn. The coin counter shows how long you have to catch one. Corner it or use a ranged power to claim gold and a gemstone. A catch bursts the bag and shows what you won.
- **Mimics** can appear from depth 2 onward. Look for red eyes peeking through the lid. You get a turn to react when one wakes up. Defeat it for the original contents and extra gold. The opening chest is always safe.
- **Room events** can reveal a lost Scroll of Teleport, a restorative wind or a pair of bats. Automatic travel stops when the event triggers. The bats spend their first turn landing.

## Regions and guardians

| Depths | Region | Enemy | Boss |
| --- | --- | --- | --- |
| 1–3 | Cinder Keep | Cinder Imps aim firebolts at your tile. | On 3, back away from the Iron Warden’s hammer sweep. |
| 4–6 | Sunken Grove | Sporecaps mark a cross around you. | On 6, step diagonally out of the Briar Queen’s thorn bloom. |
| 7–9 | Prism Vaults | Prism Eyes fire along a straight line. | On 9, sidestep the Prism Drake’s breath. |
| 10 | Ashen Throne | Wraiths and summoned skeletons guard the throne. | Slay the Lich and pick up the Emerald Amulet to unseal the stairs. |
| 11–13 | Drowned Belfry | Bell Sirens cast waves across your path. Anchor Crabs move slowly. | The Bell Leviathan switches from waves to crosses. |
| 14–16 | Brass Foundry | Rivet Drones fire down straight lines while Kiln Guards close in. | The Brass Colossus changes from a ray to a close-range slam. |
| 17–19 | Moon Orchard | Moon Moths scatter petals around Briar Lynxes. | The Winter Stag trades diagonal petals for waves. |
| 20–22 | Star Archive | Ink Scribes mark crosses while Quill Knights pursue you. | The Blind Oracle switches from crosses to petals. |
| 23–25 | Hollow Sun | Sun Kites cast waves over the Ashbound Guard. | The Eclipse King switches from petals to crosses. Step onto the Dawn Ember to win. |

### Beyond the Lich

The Eclipse King stole the Dawn Ember, the piece of the sun that kept Emberfall warm. Mara’s father, Bram, went after it ten years ago and never came back. Beat the Lich on depth 10 to open the King’s door. Then free the stolen light from the four guardians on depths **13, 16, 19 and 22**, and bring the Ember home from depth **25**.

An illustrated prologue opens each campaign. More scenes follow on depths **4, 7, 11, 14, 17, 20 and 23**, when you pick up the Amulet on **10**, and after you win. **New Game Plus** adds one of Bram’s memories on **21**. Each scene ends with your next goal, which stays on screen above the messages. Tap it, or open **Inventory → Story**, to see the goal, the four lights and the story so far.

Press **Enter** or tap **Continue** to advance. **Esc** or **Skip scene** ends the scene. Reading or skipping costs no turns. Press **P** during a scene to save and exit, then resume at the same line. A scene saved in an older version starts again from its first line. Collecting the Dawn Ember records the victory before the epilogue begins.

Eight optional lost pages appear on depths **2, 5, 8, 12, 15, 18, 21 and 24** in the campaign and New Game Plus. Most are from Bram’s journal. Look for a sealed parchment and a white diamond on the minimap. Walk over the page to collect it. Read it in the **Story** tab or in the village Library. Pages stay with your profile even if you die. The upgraded Library also reveals a chronicle for each defeated guardian.

The five new bosses change attack patterns at half health. A gold tick marks the threshold on the health bar. A wave cuts across the direction of attack. Petals hit your square and the diagonal tiles, leaving straight steps open. A cross leaves the diagonals open. Trust the highlighted tiles in narrow passages.

In Boss Rush the camera frames the arena and stays still when the introduction ends. Look for the guardian’s health in the encounter panel. On short landscape screens it sits below your hero stats.

The encounter panel shows health below the warning. The minimap keeps the region name. A separate panel shows blessings, curses, the Daily rule and any current extra melee damage. A status such as **Stun ×2** counts affected enemies. The number above each enemy counts remaining turns.

Red tiles with exclamation marks show where a special attack will land **after your next turn**. A warning at your hero’s feet means you are standing on a targeted tile. Automatic travel stops when the warning appears. Move off the marked tiles or kill the attacker. Use **Q**, **E**, **Z** or **C** for diagonal steps, or tap a neighboring tile. Taking time to think or opening the backpack costs no turns.

When a boss first comes into view, its entrance interrupts automatic travel. It holds the middle of its chamber until you step inside or wound it. On entering you get one free turn while it roars. If you back out, it returns to the middle, though wounding it from the hall draws it to the door for a few turns. A skull marks sealed stairs. Guardians on depths 3, 6, 9, 13, 16, 19 and 22 remove the seal and award a potion plus 8 gold per depth. Well-stocked campaign heroes receive 12 gold per depth instead, as shown in [Campaign supplies](#campaign-supplies). On depth 10 you must pick up the Amulet after defeating the Lich. Stand on the stairs and press **Enter** or tap **Down**.

### Regional hazards

Look for glowing corner marks on the floor. Automatic travel routes around these tiles unless you select one as the destination. They never spawn in the starting room or a boss arena.

- **Lava vents** burn for 4 HP every time you cross one in Cinder Keep, or 9 HP in the Ashen Throne, Brass Foundry and Hollow Sun.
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

Phase 7 and 7.5 profiles keep their equipment tiers, rarity, salvage values and merchant stock. Older saves start with empty accessory slots and an empty gem pouch. Existing Legendary gear gains its named power. Newly generated floors offer the expanded loot and shop stock. The game uses your hero’s class to display each saved item. For example, a Mage’s Epic Dagger becomes an Epic Wooden Staff worth the same 5 ATK.

## Equipment rarity

Open the backpack with **I** or **G**, or tap the pack button, hero panel or pickup banner. Inventory and trade actions cost no turns. Press **Esc** or use the close button to resume.

| Rarity | Diamonds | Color | Bonus to the item’s main stat |
| --- | --- | --- | --- |
| Common | 1 | Silver | +0 |
| Uncommon | 2 | Green | +1 |
| Rare | 3 | Blue | +2 |
| Epic | 4 | Violet | +3 |
| Legendary | 5 | Amber | +4 |
| Unique | 6 | Ember red | +4, then +1 more from depth 14 and again from depth 20 |

The starting chest contains at least Uncommon gear. Deeper floors improve the odds of higher rarities, with Legendary available from depth 4. Equipment in chests takes the better of two rolls. Each item keeps its original roll.

A stronger weapon or armor equips automatically unless the current piece is Legendary, upgraded or socketed. The first item for each empty accessory slot equips immediately. After that, choose which pieces to wear so you can keep your set bonuses. The number in parentheses compares the main stat of a spare or shop item with the equipped piece. The comparison also lists any set bonuses you would gain or lose. Check enchantments and sockets separately.

- **Equip** swaps a spare with the item in the same slot.
- **Salvage** shows the gold value and asks you to confirm before destroying a spare. The value depends on its base tier, rarity and the depth where you acquired it. Any socketed gem returns to your pouch.
- **Trade** by moving into Copper, the fox with the floating coin. Look in the starting room first. Each floor has a fresh selection of potions, scrolls, a weapon, armor, an accessory and three gemstones. Switch between the shop, equipment and blacksmith tabs during a visit.
- **Refresh gear** once per campaign floor from depth 11 for 24 gold times the depth. Buy anything you want to keep first. Copper lists the unsold slots before you pay. Each gets a new roll, which can be weaker. The price covers the refresh alone. Sold gear, supplies and gems stay as they are. The game saves your new stock and payment together without spending a turn.

### Accessories and sets

Look for a helmet in the first room. The starting accessory rotates through gloves, boots, ring and amulet on subsequent floors. Another accessory and a loose gemstone are hidden elsewhere on each floor. Each accessory starts at +1 to its main stat before rarity and upgrades.

| Slot | Main stat |
| --- | --- |
| Helmet | Critical hit chance in percentage points |
| Gloves | Extra damage on a melee critical hit |
| Boots | Chance to dodge melee attacks in percentage points |
| Ring | Percentage bonus to gold pickups |
| Amulet | Extra HP per potion |

Wearable amulets are separate from the Emerald Amulet that opens the way past the Lich. Each accessory belongs to one set. The third piece adds its bonus while keeping the two-piece bonus. The equipment panel highlights active bonuses.

| Set | Two pieces | Three pieces |
| --- | --- | --- |
| Cinder | +3 critical damage | +1 ATK |
| Wildwood | +4 HP per potion | +1 HP per kill |
| Prism | +4% melee dodge | +1 DEF |

### Blacksmith

Open **Inventory → Blacksmith** or visit Copper and choose **Blacksmith**. Select an equipped piece to preview its stats and costs. Starter clothing at tier zero cannot be worked. Smithing saves immediately and costs no turns.

- **Upgrade** adds one point to the main stat. The first upgrade costs 12 gold and the second costs 20, each multiplied by the depth where you acquired the piece. In the campaign and New Game Plus, a third upgrade opens on depth 14 for 90 gold times the current depth and a fourth on depth 20 for 150 times.
- **Enchant** gives plain gear a random effect. Uncommon and Rare finds roll one effect, Epic and Legendary finds roll two different effects. **Reroll** replaces only the chosen effect with a different one. Both services cost 7 gold times the acquisition depth. Enchantments can increase critical chance, critical damage, melee dodge, gold, potion healing or class power damage (**F**).
- **Socket** one gem per item for free. A Ruby adds 3 critical damage, a Sapphire reduces charged hits by 1 damage and an Emerald adds 3% critical chance. Remove or replace a gem whenever you like. The old gem returns to your pouch.

### Legendary powers

In the campaign, the Iron Warden drops a tier 2 class weapon of at least Uncommon quality on depth 3. The Briar Queen drops an Epic or Legendary class weapon on depth 6. The Prism Drake drops a Legendary accessory on depth 9. Guardians on depths 13, 16, 19 and 22 drop a Legendary item for a random slot. Legendary gear also appears in random loot and merchant stock from depth 4 onward. Its power works while equipped and survives rerolls. From depth 11 in the campaign and New Game Plus, Legendary gear also carries the [name and bonus of its region](docs/review3-fixes.md#gear-below-the-lich).

| Item | Power |
| --- | --- |
| Oathcleaver · Knight | Shield Bash restores 2 HP per cast. |
| Widow’s Bite · Rogue | Ambush inflicts 3 bleed damage per turn for 3 turns. |
| Stormcaller · Mage | Arc Bolt recharges 2 turns sooner. |
| Ironroot · Armor | At 30% HP or below, take half melee damage, rounded up. |
| Daybreak Crown · Helmet | Charged hits deal at most 6 damage. |
| Coalgrip · Gloves | Melee critical hits burn for 3 damage per turn for 3 turns. |
| Ashwalkers · Boots | Ignore damage from lava vents and floor spikes. |
| Reaper’s Coil · Ring | Each kill reduces both cooldowns by 1 turn. |
| Heart of Dawn · Amulet | Drinking a potion readies both powers. |

### Uniques

Nine named items sit above Legendary. Each replaces its slot’s Legendary power with one that changes how you fight. In the campaign and New Game Plus, guardians from depth 9 down have a 30% chance to drop one of their favorites. Treasure Goblins and Mimics have a 6% chance from depth 5. You only find uniques that work on your path, and never two of the same in a run. A unique goes to your pack, so you decide when to wear it. **Hall of Heroes → Uniques** keeps every one you have found and shows where to hunt for the rest.

| Item | Hero | Power |
| --- | --- | --- |
| Dawnwall · Armor | Paladin | Judgment strikes every foe in range instead of one. |
| Red Ledger · Weapon | Berserker | Rend heals 4 HP per foe hit. Use it while it recharges for 8% of your maximum HP. |
| Second Shadow · Boots | Assassin | Killing with Ambush gives you a free turn. |
| Splitstring · Gloves | Shadow Ranger | Pinning Shot strikes and stuns every foe in its line. |
| Cinderheart · Amulet | Pyromancer | Burning foes explode when they die, hurting and igniting everything beside them. |
| Winterglass · Weapon | Frost Weaver | Killing a frozen foe freezes everything beside it. |
| Glass Crown · Helmet | Any hero | +10% critical chance, and melee crits deal double damage. Enemies deal 20% more to you. |
| Debtor’s Band · Ring | Any hero | Gold pays for half of every enemy hit. Each point costs gold equal to the depth. |
| Stillwater Boots · Boots | Any hero | After you wait a turn, your next melee attack always hits and crits. |

## Leveling up

Each level grants 6 maximum HP and heals 35% of your new maximum, rounded up. Even levels also add 1 attack. Choose an upgrade with **1**, **2** or **3**, or tap its card. Monsters wait until you finish all pending choices.

- **Might** adds 1 attack.
- **Guard** adds 1 defense.
- The third choice varies. **Vitality** adds 8 maximum HP and heals 8 HP, **Keen edge** raises critical hit chance by 8 percentage points, and **Soul harvest** restores 1 additional HP per kill.

Your backpack, gold and level-up choices carry between floors. A new run starts with your Legacy bonuses and village preparations.

## Project layout

- `index.html` contains the page shell and loads the game scripts in dependency order.
- `src/styles/` contains canvas, page and menu styles.
- `src/scripts/` contains the game code, split by responsibility. The numbered filenames document load order; these are classic scripts so existing shared top-level state remains available between files.
- `assets/` contains the original title and dungeon backgrounds. `assets/realms/` holds the portrait cover, hero portraits, regional scenery and guardian sprites. `assets/fonts/` holds the font licenses.
- `src/styles/fonts.css` embeds Almendra (titles and story), Cabin (interface) and Jersey 10 (numbers), so they work offline.

## Releases

Set `VERSION` in `src/scripts/10-release.js` for each public build. `assets/icons/` holds the favicon and home screen icons, and `assets/social-preview.jpg` is the picture shown when someone shares a link. GitHub Pages serves the `main` branch at https://orlando008.github.io/emberfall-depths/, so merging to `main` updates the live game. The canonical and `og:` tags in `index.html` use that address. Saves belong to the browser and address where they were made. Use the profile backup to move a downloaded game’s saves to the web version.

## Script map

1. Setup and shared canvas helpers
2. Pixel sprites and tile artwork
3. Game data, regions, gear, merchant stock, level-up choices, heroes, skill trees, dungeon encounters, town services, challenge rules and persistent profiles
4. Original score, Web Audio synthesis, sound cues and combat effects
5. Procedural level generation and Boss Rush arenas
6. Field of view, pathfinding, enemy special attacks, hero powers and status effects
7. Game flow and turn-based mechanics
8. Keyboard and pointer input
9. Per-frame state updates
10. Dungeon objects, regional artwork, attack warnings, equipped hero sprites, melee animations, hero power effects, village and trophy artwork, and world rendering
11. Equipment display, HUD, native dialogs, Hall of Heroes, challenges, trophy room, village exploration, cinematic dialogue, sound settings, title screen and run recap
12. Animation loop and run restoration

There is no build step or package install.

## Checks

With Node.js 20 or newer, run `node --test tests/*.cjs` to check image dimensions, guardian transparency, audio sequencing, preferences, visibility, travel, rewards, fountains, hidden vaults, equipment bonuses, set thresholds, legendary powers, gem recovery, smithing, salvage, trading, level-up choices, guardians, elites, mimics, treasure goblins, shrines, rescues, puzzle passages, room events, special attacks, hazards, classes, specializations, status effects, achievements, village construction, contracts, companions, Treasury transfers, profile persistence, reading and skipping chapters, mid-scene saves, the Lich transition, collectible pages, the epilogue and connectivity across all 25 depths. The suite also checks daily seeds and reloads, Boss Rush gates, Endless loops, New Game Plus inheritance, regalia and independent saves. Playing requires only a browser.

Run `node tools/economy.cjs` to compare the original shop, paid refresh and scroll changes. See [Phase 19 results](docs/phase19.md) for the seed list, spending strategy and CSV fields.

Run `node tools/balance.cjs 100` to simulate 100 seeded games per strategy without using powers. Add a class name to activate powers, for example `node tools/balance.cjs 20 mage`. The other options are `knight` and `rogue`. Add a difficulty after the hero and optionally append `max` for all permanent upgrades, as in `node tools/balance.cjs 20 knight nightmare max`. The defaults are Normal and a fresh profile. Both bots know the route to the objective, dodge marked attacks, use ordinary loot and alternate Guard and Might upgrades. The direct route collects nearby loot. The explorer takes longer detours and shops for gear. Both skip optional sites and duels. The output compares wins, deaths by depth and potion supplies on first sight of the Lich and Eclipse King. Each route also reports total bottles found, bought, awarded by guardians and used, plus HP restored by potions, powers, Daily rules, springs, regeneration and level-ups. Use it to compare balance changes across builds. Actual players have to find the route and learn the attacks.

To simulate a specialization, pass the hero, difficulty, starting upgrades and path, for example `node tools/balance.cjs 24 mage nightmare fresh frost`. Use `paladin` or `berserker` for Knight, `assassin` or `ranger` for Rogue, and `pyro` or `frost` for Mage. The simulated player learns the power, one rank in each branch, the mastery and then the remaining ranks.

To simulate a challenge, append `daily`, `rush`, `endless` or `plus` after the path. Endless samples stop after 5,200 turns and count surviving runs as capped. All routes report timber, repeatable Embers, achievement Embers and Daily bonuses per run and per 100 turns. Use `-` to skip specialization. For example, run `node tools/balance.cjs 30 knight normal fresh - rush` or `node tools/balance.cjs 12 mage normal max frost plus`. For daily runs, `node tools/balance.cjs 24 knight normal fresh - daily` samples consecutive UTC dates starting January 1, 2026. Each date sets its own hero.
