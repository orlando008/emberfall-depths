# Phase 18 — Puzzles, optional encounters and Daily challenges

## Hall of Seals

Use each symbol once, in a straight line. “Touches” means adjacent in either order. “Immediately follows” means the very next position.

- Depths 1–3 introduce Sun, Moon and Leaf. The hall checks each press.
- Depths 4–10 add Star and three clues. Starting at depth 11, four clues constrain the same four symbols.
- Four-seal halls check the entire order on the fourth press. Use **Undo** to change a guess. Leaving, undoing or submitting a wrong order costs no turns. Solving costs one turn, opens the tunnel and awards a gem.

![Two seals entered in a landscape Hall of Seals](phase18-seals.png)

Old three-seal saves keep their symbols and progress, including on deeper floors. New puzzles save the order you entered, even if the first symbol is wrong.

## Optional encounters

Inspect either offer for free. **Leave** keeps the offer available. Accepting spends one turn, so check nearby enemies first.

| Shrine of Embers | Gilded Sentinel |
| --- | --- |
| ![A cursed shrine offers full healing in return for extra damage](phase18-shrine.png) | ![The Sentinel shows its stats, Sunburst damage and prize](phase18-duel.png) |

A shrine reveals its offer before you accept. Two in three offer a blessing. The other shrines restore full health and cure poison in exchange for taking 2 more damage per melee hit on that floor. Revisiting a shrine keeps its offer.

The Sentinel preview uses the same enemy scaling and Sunburst calculation as combat. Winning gives a potion and Epic or Legendary gear. The duel never seals the stairs.

## Daily challenge

Each UTC date sets a hero, kit, rule and three seeded floors. The five rules, four kits and three heroes cycle through 60 combinations. The first clear per date pays 3 bonus Embers. Retries can improve your fewest-turns record. An unfinished challenge keeps its date across midnight.

| Rule | Decision |
| --- | --- |
| Quick march | Descend by turn 85 on floor 1 and turn 170 on floor 2 for up to 10 HP at each gate. Missing a deadline adds 4 incoming melee damage until you leave that floor. |
| Last stand | Take 3 extra melee damage. Staying below half health grants 3 ATK. |
| Hunters’ feast | Every third kill heals up to 5 HP. Take 3 extra melee damage until you reach 3, 6 or 9 cumulative kills on floors 1, 2 or 3 respectively. |
| First strike | Gain 2 ATK for the first 150 turns. Then the bonus expires and incoming melee damage rises by 4. |
| Empty belt | Each carried potion adds 1 incoming melee damage, capped at 4. Carrying none grants 2 ATK. |

The Challenges screen shows the next reset in local time and refreshes at midnight UTC. The example below shows the evening after the US spring clock change.

![Daily challenge with local reset and Quick march rule](phase18-daily.png)

## Verification

- `node --test tests/*.cjs` passed 129 tests. The puzzle solver checked the displayed clues for all 144 combinations of later templates and symbol orders, plus the six introductory orders. Every puzzle had one solution. Removing any later clue left multiple solutions.
- The map tests checked routes past optional sites on 500 generated floors. With `node tools/balance.cjs 8 knight normal max paladin`, both routes completed all eight campaigns while skipping sites.
- With `node tools/balance.cjs 60 knight normal fresh - daily`, the direct route cleared 57 of 60 dates and the shopping route cleared 58. These bots know the way to the exit and dodge marked attacks. Human playtesting is still needed to judge the deadlines.
- Chromium produced identical Daily starts in New York, Los Angeles, Kolkata and Auckland. Saving and reopening the next UTC day preserved each run. In New York the reset shifted from 7 PM to 8 PM in March and back in November.
- Checked the encounter panels at 1600×900, 390×844, 320×568, 844×390 and 568×320 in Chromium.
