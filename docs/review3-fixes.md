# Review 3 fixes

**Ready for playtesting.** This branch works through the [Review 3 priorities](../reviews/claudeReview3.md#top-fixes-before-the-next-review). It contains spoilers through the ending.

| Review 3 item | What changed |
| --- | --- |
| 1. Gear for depths 11–25 | Region Legendaries and two deeper tempering levels |
| 2. Let the ending breathe | Sunrise, then three bells, then the fanfare on the last page |
| 3. Draw the apple | The last line has its own picture |
| 4. New Game Plus supplies | Potion and scroll drops taper, with room for two more potions than the campaign |
| 5. Boss Rush above Normal | Hard starts at level 2, Nightmare at level 4 |
| 6. Guardian deaths | All nine break apart. The Eclipse King goes last and longest. |
| 7. Mara at the ledger | Three new lines on depth 20, and sprites for her father and for Copper without his counter |
| 8. Long boss intros | The first wound cuts the intro short at the next bar |

Boss Rush still uses **Nine Iron Gates** throughout. Its clock is built to run unbroken across all nine arenas, so the new boss themes stay in the campaign.

## Gear below the Lich

A Legendary generated on depth 11 or deeper takes on its region. It keeps its class power and adds to its main stat. No extra random numbers are drawn.

| Depths | Name | Main stat | Bonus |
| --- | --- | ---: | --- |
| 11–13 | Tidebound | +1 | Charge resist 1, potions heal 4 more |
| 14–16 | Foundry | +1 | +5 critical damage |
| 17–19 | Moonlit | +1 | +1 HP per kill |
| 20–22 | Starlit | +2 | +2 class power damage |
| 23–25 | Dawnlit | +2 | +4% critical chance, charge resist 1 |

The Blacksmith adds a third temper on depth 14 for 90 gold times the current depth, and a fourth on depth 20 for 150 times. Both features apply to the campaign and New Game Plus. Gear carried into another run loses its region bonus and drops back to +2.

Nightmare enemies below the Lich gain up to 23% health and 20% damage, up from 17% and 16%, to answer the new gear.

## Simulator results

Wins out of 40 seeds (1100–1139) from `tools/balance.cjs`, exploring and shopping. The simulator doesn't buy the deeper tempers on this route.

| Build | Before | After |
| --- | ---: | ---: |
| Normal, Knight, no path | 37 | 39 |
| Hard, Paladin | 37 | 37 |
| Nightmare, Paladin | 23 | 27 |
| Nightmare, Shadow Ranger | 31 | 31 |
| Nightmare, Frost Weaver | 19 | 27 |
| Nightmare, Assassin | 15 | 10 |
| New Game Plus, Shadow Ranger | 32 | 32 |
| New Game Plus, Paladin | 23 | 21 |
| New Game Plus, Frost Weaver | 14 | 22 |

The New Game Plus Shadow Ranger now meets the King with 2.4 potions on average, down from 4.8.

| Boss Rush | Before | After |
| --- | ---: | ---: |
| Hard, Paladin | 12 | 25 |
| Hard, Shadow Ranger | 14 | 29 |
| Hard, Frost Weaver | 11 | 17 |
| Nightmare, Paladin | 0 | 5 |
| Nightmare, Shadow Ranger | 0 | 16 |
| Nightmare, Frost Weaver | 0 | 1 |

The "after" simulator also spends the Boss Rush starting skill points, as a player would. Spark effects share the simulator's random stream, so the same seed no longer replays the same run as earlier phases. Treat small differences as noise.

On 20 Hard Paladin seeds using the spending route in `tools/economy.cjs`, median forge spending rose from 640 to 9,205 gold and the median winner finished with 12,215 gold, down from 19,443. That run predates the final spark change.

## Playtest

- Does a region Legendary make you give up a weapon you like? Is the fourth temper worth saving for?
- Kill the Eclipse King, step straight onto the Dawn Ember and listen for all three bells. This was checked by scheduled times, not by ear.
- Try Boss Rush on Nightmare. Frost Weaver is still very hard for the simulator.
