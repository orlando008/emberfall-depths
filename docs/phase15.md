# Phase 15 — Restoring Emberfall

A new profile can still repair the Alchemist and brew a potion before its first descent. A campaign victory now supplies **21 timber** before scouts and contracts. A full village costs **56 timber**, so players can choose between preparing for the next descent and saving up for another shop.

## Village at each rank

These are the same map and camera in Chromium, with the names hidden and reduced motion on. Open a picture to inspect the individual buildings.

| Ruins | Restored | Masterwork |
| --- | --- | --- |
| ![Rafters, debris and boarded doors](village-0.png) | ![Repaired roofs, lit windows and open doors](village-1.png) | ![Seven working shops and their decorations](village-2.png) |

Look for sparks from the smith’s second chimney, bubbles in the Alchemist’s glassware, lamps above the Tavern, pennants at the Guild Hall, a turning page over the Library, lights around the Temple window and a glint on the Treasury coins. Reduced motion freezes the effects and keeps the decorations visible.

## Rewards

The **Profiles** tab keeps total Embers and timber for new runs. It lists repeatable earnings under Play, with achievements and the Daily first-clear bonus shown separately. Earlier history keeps its original totals. A Guild contract can span multiple runs and pays at the Guild Hall, so it stays outside individual run totals.

| Normal mode | Timber per run | Repeatable Embers per run | Timber per 100 turns | Repeatable Embers per 100 turns | Achievement Embers per run | Achievement Embers per 100 turns |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Campaign, Phase 14 | 42 | 47 | 1.38 | 1.55 | 36 | 1.19 |
| Campaign, Phase 15 | 21 | 47 | 0.69 | 1.55 | 36 | 1.19 |
| Boss Rush, Phase 14 | 16.40 | 23.60 | 10.76 | 15.48 | 24 | 15.74 |
| Boss Rush, Phase 15 | 0.90 | 2.70 | 0.59 | 1.77 | 24 | 15.74 |
| Daily, both phases | 2 | 2 | 0.71 | 0.71 | 10.10 | 3.59 |
| Endless, both phases | 26.50 | 26.50 | 0.51 | 0.51 | 34 | 0.65 |
| New Game Plus, both phases | 16.60 | 21.60 | 0.49 | 0.64 | 31.60 | 0.93 |

The Daily also paid 3 Embers per first clear of a date, or 1.07 per 100 turns in this sample. Replaying the same date gives no further date bonus. Achievement columns reflect fresh profiles. A repeat player who already has those achievements earns zero from them.

### Boss Rush

The reward for a full Normal clear changed from 26 Embers and 18 timber to **3 Embers and 1 timber** before achievements. Bosses 3, 6 and 9 each pay 1 Ember on Normal, 2 on Hard or 3 on Nightmare. Picking up the Dawn Ember awards the timber and one guardian credit for Break the seals. Every kill still counts for the bestiary and general hunt contract.

In both builds the Paladin won 18 of 20 gauntlets over 3,049 turns. The two losses came before the first milestone. The new Normal rate is about 15% above campaign Embers per turn. Boss Rush still rewards efficient play. The rates exclude optional rescues and Guild payouts, and will vary with build, difficulty and route.

### Method

For each build, use 20 seeds starting at 1100 per mode and route. Each run starts fresh with no permanent upgrades. New Game Plus uses the unlock and fallback weapon. The Daily sets its own class for January 1–20, 2026 UTC. The table uses the exploration and shopping route except for the fixed Boss Rush arenas. Divide total rewards by total turns and multiply by 100. Include losses in both averages.

Campaign and Daily each had 20 wins, New Game Plus had 10. All Endless runs reached the 5,200-turn observation limit. The simulator counts those as capped runs and reports rewards up to that point. Wins, deaths, turns and potion metrics matched Phase 14 on both routes for all modes.

```sh
node tools/balance.cjs 20 knight normal fresh paladin
node tools/balance.cjs 20 knight normal fresh paladin rush
node tools/balance.cjs 20 knight normal fresh - daily
node tools/balance.cjs 20 knight normal fresh paladin endless
node tools/balance.cjs 20 knight normal fresh paladin plus
```

For the Phase 14 baseline, the same simulator instrumentation counted achievements as two Embers per new feat and separated the first Daily clear. The Phase 14 game scripts were unchanged.

## Profile checks

- Repair the Alchemist for 3 timber and spend the last timber brewing. Reach the Warden, defeat it and fall on depth 3. Reach depth 2 on a second run. The resulting 3 timber can restore the Tavern. Hire Pip for 1 Ember.
- Win a campaign without contracts or rescues. Spend 5 of the 21 timber on a Masterwork Tavern and hire Vale. A potion still costs 1 timber.
- Complete Boss Rush twice on Normal. Check the second run has no repeated guardian achievements and a single Break the seals contract can be claimed once.
- Import a profile with existing repairs, both currencies, older history and a saved run. Check that restoring the save retains its earnings and a later run adds a breakdown to the history.
