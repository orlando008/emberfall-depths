# Phase 13 campaign balance

The campaign keeps three difficulties. Normal gives players a larger potion reserve. Hard rewards shopping and careful positioning. Nightmare still asks players to invest in a specialization and plan for the late guardians. The large gap between direct and shopping routes warrants playtesting before adding another difficulty.

## What changed

- **Healing.** Random bottles become scarce when the player has several. A well-stocked hero gets extra guardian gold. After the Lich, low supplies improve the odds of finding a potion. [Supply thresholds](../README.md#campaign-supplies) apply only to new rolls. Saved items, merchant purchases and village preparations keep their value.
- **Gear.** The Iron Warden offers a tier 2 weapon to anyone still using starter gear. The Briar Queen guarantees at least Epic quality. Her old guaranteed Legendary weapon could keep a weaker weapon equipped because the game protects Legendary gear from automatic replacement. Removing that guarantee also makes the combination of Oathcleaver and Paladin healing less common.
- **Combat.** Lower Hard and Nightmare enemy bonuses offset reduced healing. Berserkers and Assassins can invest in stronger protection against bleeding enemies. A Shadow Ranger chooses between a safer ranged Ambush and a stronger adjacent hit. The Paladin keeps both healing abilities.

## Seeded campaign results

Each cell shows **Phase 12 → Phase 13 wins out of 60** across the six specializations, ten seeds per path. The [full results](phase13-runs.csv) include all three unspecialized heroes, deaths on each depth, encounter counts and mean potion reserves at first sight of each major boss. Empty means indicate no encounters.

| Campaign | Fresh direct | Fresh shopping | Max direct | Max shopping |
| --- | ---: | ---: | ---: | ---: |
| Normal | 60 → 60 | 60 → 60 | 60 → 60 | 58 → 60 |
| Hard | 36 → 30 | 54 → 57 | 53 → 42 | 60 → 58 |
| Nightmare | 6 → 5 | 19 → 33 | 14 → 13 | 38 → 46 |

Normal remains forgiving for specialized heroes who dodge telegraphs. On fresh Nightmare shopping runs, deaths on depth 22 fell from 14 to 11 and deaths on depth 25 fell from 10 to 7. Direct Nightmare remains difficult. Three paths had no fresh direct wins in this sample.

### Where the healing came from

Totals for ten fresh Normal Paladin runs on the shopping route. All ten reached the Eclipse King on both builds.

| Resource | Phase 12 | Phase 13 |
| --- | ---: | ---: |
| Potions found | 175 | 25 |
| Potions from guardians | 70 | 25 |
| Potions bought | 5 | 5 |
| Potions consumed | 36 | 26 |
| HP from potions | 2,073 | 1,407 |
| HP from powers, including weapon effects | 6,428 | 6,225 |
| HP from passive regeneration | 2,074 | 2,061 |
| HP from level-ups | 2,003 | 1,971 |
| HP from springs | 84 | 100 |
| Mean bottles at the Lich | 10.7 | 5.1 |
| Mean bottles at the Eclipse King | 23.0 | 4.2 |

The largest change came from fewer spare bottles. Power healing remained close to its previous level. A player can still deliberately stock up for the final fight.

## Reproduction and limits

Run the [simulator](../tools/balance.cjs) with Node.js 24. The baseline used commit `4ae4d70` and the same measurement code for healing. Both versions start at seeds 1100–1109. Changes to loot rolls can change later floors even with the same starting seed. Each build covers 1,080 campaigns across nine builds, three difficulties, two profiles and two routes.

```sh
node tools/balance.cjs 10 knight normal fresh paladin
node tools/balance.cjs 10 rogue nightmare max assassin
node tools/balance.cjs 10 mage hard fresh -
```

Use the hero, difficulty, profile and specialization columns to repeat any row. Pass `-` for an unspecialized hero. Max includes all Legacy upgrades and both Temple blessings. The bot knows the route, steps off warnings and skips optional encounters. It can salvage stronger gear that a human would equip manually. These small samples measure the scripts under those conditions.

The following challenge replays matched the baseline for wins, deaths, supplies and healing.

```sh
node tools/balance.cjs 20 knight normal fresh - rush
node tools/balance.cjs 12 mage normal max frost plus
node tools/balance.cjs 24 knight normal fresh - daily
```

## Human playtest priorities

1. On Normal, take a few imperfect fights and check whether saving a potion for a scout feels like a real choice.
2. Compare the Warden and Queen weapons with later finds. Watch for protected equipment that obscures a stronger upgrade.
3. Try Assassin, Berserker and Pyromancer on Nightmare without visiting every shop. Record supplies entering the Blind Oracle and whether the fight felt recoverable.
