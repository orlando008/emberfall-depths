# Phase 19 · Copper’s second offer

**Ready for player feedback.** After the Lich, Copper can replace unsold gear once per floor. The fee is 24 gold per depth, from 264 on depth 11 to 600 on depth 25. It buys a new selection. Each piece still has its own price. Buy a strong item before refreshing the other slots.

[Shop preview](phase19-shop.jpg) · [Confirmation](phase19-confirm.jpg) · [560 campaign runs](phase19-runs.csv) · [240 follow-up runs](phase19-frost.csv)

## What changed

- Copper shows the fee, affected slots and a separate confirmation. Each unsold piece keeps its slot and rolls again using normal stock rules. An identical roll gets a different affix. Sold pieces, bottles, scrolls and gems stay untouched. The checkpoint includes the payment, stock and once-per-floor flag. Existing saves with no flag get the offer on eligible floors.
- The first three floors keep the original scroll rolls. Later floors halve Mapping drops at 2–3 in hand and skip them at 4 or more. Teleport halves at 1–2 and stops at 3 or more. These thresholds apply when generating ordinary floor loot and chests. Shops, preparations, scouts, lost packs and vaults can take a player above them. Challenges keep their original economies.
- Each skipped scroll becomes a ruby, sapphire or emerald using the same random draw. The 240 final runs replaced 2,957 Mapping and 3,824 Teleport rolls with gems. Those counts include loot left on the floor. No skipped roll became gold or healing. The median winning run generated **30 extra gems**, so watch for a crowded gem pouch. Gold income, salvage values, potion rules and existing prices are unchanged.

## Matched finishes

The original Normal Knight reference reproduced at **7/20 direct and 18/20 shopping**. Every direct and shopping seed kept its outcome, turn count, ending gold and potion count. On the spending route, median gold fell by **24–27%** across the four builds that finished in both conditions. Mapping fell to two spare scrolls in every build. Teleport reserves remained higher, partly because lost packs still award them.

Each win column counts all 20 seeds. The paired column counts seeds that won in both control and final. Arrows compare medians for just those pairs. The refresh-only experiment applies only to the spending route.

| Build | Route | Control wins | Refresh wins | Final wins | Paired | Gold | Mapping | Teleport | Potions |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Knight | direct | 7 | — | 7 | 7 | 13,538 → 13,538 | 10 → 4 | 15 → 6 | 0 → 0 |
| Knight | shop | 18 | — | 18 | 18 | 22,741 → 22,741 | 11.5 → 4 | 16.5 → 6.5 | 1 → 1 |
| Knight | spend | 20 | 20 | 19 | 19 | 25,986 → 19,343 | 6 → 2 | 18 → 8 | 2 → 1 |
| Assassin | direct | 18 | — | 18 | 18 | 12,802 → 12,802 | 12 → 4 | 15 → 5.5 | 2 → 2 |
| Assassin | shop | 19 | — | 19 | 19 | 24,900 → 24,900 | 12 → 4 | 16 → 6 | 2 → 2 |
| Assassin | spend | 20 | 20 | 20 | 20 | 27,433 → 20,028.5 | 8 → 2 | 15.5 → 7 | 3 → 3 |
| Paladin | direct | 15 | — | 15 | 15 | 11,908 → 11,908 | 11 → 4 | 13 → 5 | 1 → 1 |
| Paladin | shop | 18 | — | 18 | 18 | 22,850 → 22,850 | 13 → 4 | 14.5 → 6 | 1 → 1 |
| Paladin | spend | 19 | 19 | 19 | 19 | 26,347 → 19,443 | 9 → 2 | 16 → 7 | 1 → 1 |
| Frost Weaver | direct | 3 | — | 3 | 3 | 12,485 → 12,485 | 10 → 4 | 15 → 6 | 0 → 0 |
| Frost Weaver | shop | 8 | — | 8 | 8 | 21,620.5 → 21,620.5 | 14.5 → 4 | 16 → 6.5 | 1 → 1 |
| Frost Weaver | spend | 10 | 13 | 15 | 8 | 26,523.5 → 20,063 | 7.5 → 2 | 17.5 → 7.5 | 0.5 → 0.5 |

### Nightmare follow-up

Frost Weaver exceeded the two-win review threshold. Refresh alone moved wins from 10 to 13 and adding the scroll changes took them to 15. Seven original losses became wins and two wins became losses. A paid refresh rolls new gear, advancing the campaign random stream. Scroll use can also change the route. Pairing seeds therefore controls the starting conditions while later encounters can diverge.

On 80 new seeds (1120–1199), control won **54**, refresh alone **55** and both changes **56**. Seventeen losses turned into wins and fifteen wins into losses between control and final. That smaller net change leaves the benefit uncertain. Keep Nightmare under observation. Across both samples combined the counts were 64, 68 and 71 out of 100.

## Where gold builds up

These are winning runs for each condition separately. Each cell shows median / 90th percentile using the nearest rank for the percentile. Gold is measured on first sight of the Lich and Eclipse King and on entering depth 16 before salvage.

| Build | Spending route | Wins | Lich | Depth 16 | Eclipse King | Refreshes |
| --- | --- | ---: | ---: | ---: | ---: | ---: |
| Knight | control | 20 | 2,017.5 / 2,782 | 6,811.5 / 7,819 | 25,735 / 29,775 | 0 / 0 |
| Knight | refresh | 20 | 2,017.5 / 2,782 | 4,890 / 6,842 | 20,468 / 22,689 | 14.5 / 15 |
| Knight | final | 19 | 1,986 / 2,782 | 4,821 / 6,842 | 19,343 / 22,689 | 15 / 15 |
| Assassin | control | 20 | 2,042 / 2,496 | 7,007 / 8,170 | 27,433 / 31,085 | 0 / 0 |
| Assassin | refresh | 20 | 2,042 / 2,496 | 5,259.5 / 6,513 | 20,550 / 25,517 | 14 / 15 |
| Assassin | final | 20 | 2,042 / 2,528 | 5,192 / 6,513 | 20,028.5 / 23,649 | 14 / 15 |
| Paladin | control | 19 | 2,299 / 2,782 | 6,521 / 8,539 | 26,347 / 30,867 | 0 / 0 |
| Paladin | refresh | 19 | 2,299 / 2,782 | 5,695 / 7,395 | 19,785 / 25,281 | 14 / 15 |
| Paladin | final | 19 | 2,299 / 3,029 | 5,640 / 7,395 | 19,443 / 25,281 | 14 / 15 |
| Frost Weaver | control | 10 | 2,423.5 / 3,412 | 6,854.5 / 7,875 | 25,985 / 27,593 | 0 / 0 |
| Frost Weaver | refresh | 13 | 2,459 / 3,412 | 5,365 / 7,104 | 18,392 / 25,184 | 15 / 15 |
| Frost Weaver | final | 15 | 2,459 / 3,412 | 5,365 / 7,104 | 18,392 / 25,184 | 15 / 15 |

The spending bot already held about 2,000 gold at the Lich and over 6,500 by depth 16 in the controls. It salvages every spare each floor. On matched final runs, median salvage alone ranged from 18,737.5 to 21,195.5 gold. This explains why it can refresh almost every floor and still finish far above the [reviewer’s 3,533 gold](../reviews/claudeReview2.md). The bot provides a high-spending comparison. A human deciding whether to buy a new selection may see a much tighter budget.

## Ending reserves by condition

Each row includes all winners of that condition. Different seeds can win in different conditions, so these medians can differ from the matched table above. Cells show median / 90th percentile.

| Build | Route | Condition | Wins | Gold | Mapping | Teleport | Potions |
| --- | --- | --- | ---: | ---: | ---: | ---: | ---: |
| Knight | direct | control | 7 | 13,538 / 15,935 | 10 / 13 | 15 / 20 | 0 / 3 |
| Knight | direct | final | 7 | 13,538 / 15,935 | 4 / 5 | 6 / 7 | 0 / 3 |
| Knight | shop | control | 18 | 22,741 / 28,462 | 11.5 / 17 | 16.5 / 25 | 1 / 2 |
| Knight | shop | final | 18 | 22,741 / 28,462 | 4 / 5 | 6.5 / 8 | 1 / 2 |
| Knight | spend | control | 20 | 25,735 / 29,775 | 6 / 14 | 18 / 23 | 2 / 4 |
| Knight | spend | refresh | 20 | 20,468 / 22,689 | 8 / 10 | 16.5 / 24 | 1 / 3 |
| Knight | spend | final | 19 | 19,343 / 22,689 | 2 / 4 | 8 / 9 | 1 / 3 |
| Assassin | direct | control | 18 | 12,802 / 14,879 | 12 / 16 | 15 / 19 | 2 / 4 |
| Assassin | direct | final | 18 | 12,802 / 14,879 | 4 / 5 | 5.5 / 8 | 2 / 4 |
| Assassin | shop | control | 19 | 24,900 / 28,772 | 12 / 18 | 16 / 21 | 2 / 3 |
| Assassin | shop | final | 19 | 24,900 / 28,772 | 4 / 4 | 6 / 8 | 2 / 3 |
| Assassin | spend | control | 20 | 27,433 / 31,085 | 8 / 13 | 15.5 / 23 | 3 / 4 |
| Assassin | spend | refresh | 20 | 20,550 / 25,517 | 8.5 / 13 | 17.5 / 22 | 3 / 5 |
| Assassin | spend | final | 20 | 20,028.5 / 23,649 | 2 / 3 | 7 / 8 | 3 / 5 |
| Paladin | direct | control | 15 | 11,908 / 15,782 | 11 / 16 | 13 / 15 | 1 / 2 |
| Paladin | direct | final | 15 | 11,908 / 15,782 | 4 / 4 | 5 / 8 | 1 / 2 |
| Paladin | shop | control | 18 | 22,850 / 26,041 | 13 / 20 | 14.5 / 22 | 1 / 3 |
| Paladin | shop | final | 18 | 22,850 / 26,041 | 4 / 4 | 6 / 10 | 1 / 3 |
| Paladin | spend | control | 19 | 26,347 / 30,867 | 9 / 13 | 16 / 22 | 1 / 3 |
| Paladin | spend | refresh | 19 | 19,785 / 25,281 | 8 / 13 | 16 / 21 | 1 / 4 |
| Paladin | spend | final | 19 | 19,443 / 25,281 | 2 / 3 | 7 / 10 | 1 / 4 |
| Frost Weaver | direct | control | 3 | 12,485 / 13,918 | 10 / 12 | 15 / 17 | 0 / 1 |
| Frost Weaver | direct | final | 3 | 12,485 / 13,918 | 4 / 4 | 6 / 6 | 0 / 1 |
| Frost Weaver | shop | control | 8 | 21,620.5 / 22,901 | 14.5 / 17 | 16 / 20 | 1 / 2 |
| Frost Weaver | shop | final | 8 | 21,620.5 / 22,901 | 4 / 5 | 6.5 / 8 | 1 / 2 |
| Frost Weaver | spend | control | 10 | 25,985 / 27,593 | 8 / 14 | 18 / 25 | 0.5 / 2 |
| Frost Weaver | spend | refresh | 13 | 18,392 / 25,184 | 9 / 16 | 17 / 23 | 1 / 2 |
| Frost Weaver | spend | final | 15 | 18,392 / 25,184 | 2 / 4 | 6 / 8 | 1 / 2 |

### Deaths by depth

Each number is a depth. A multiplier gives the count at that depth. Both means the control and final distributions matched. Omitted rows had no deaths. The CSV files include each death’s remaining supplies and leave unreached checkpoints blank.

| Build | Route | Condition | Deaths |
| --- | --- | --- | --- |
| Knight | direct | both | 10, 12, 16×4, 19, 21, 22×3, 24, 25 |
| Knight | shop | both | 24, 25 |
| Knight | spend | final | 23 |
| Assassin | direct | both | 22, 25 |
| Assassin | shop | both | 22 |
| Paladin | direct | both | 22, 25×4 |
| Paladin | shop | both | 23, 25 |
| Paladin | spend | control | 22 |
| Paladin | spend | refresh | 22 |
| Paladin | spend | final | 22 |
| Frost Weaver | direct | both | 3, 6, 11, 13, 16×2, 17, 19×3, 20, 22×3, 24×3 |
| Frost Weaver | shop | both | 17, 19, 22×3, 24×4, 25×3 |
| Frost Weaver | spend | control | 22×3, 24×4, 25×3 |
| Frost Weaver | spend | refresh | 22×3, 24, 25×3 |
| Frost Weaver | spend | final | 21, 22×2, 24, 25 |

## Reproduce the experiment

Run `node tools/economy.cjs` for seeds 1100–1119 on fresh profiles. The builds are Normal Knight without a path, Normal Rogue with Assassin, Hard Knight with Paladin and Nightmare Mage with Frost Weaver. To reproduce the follow-up, run `node tools/economy.cjs frost control spend 1120 80` and repeat with `refresh` and `final` in place of `control`.

- **Direct** collects visible loot within three tiles. **Shop** uses eight tiles, salvages spares and visits Copper for gear with a higher main stat and a potion when below three. Both use the original navigation and combat rules.
- **Spend** adds Mapping every third floor when carrying at least two, and Teleport when threatened in melee without a potion at 30% health or less on non-boss floors. From depth 11 it upgrades equipped Epic or Legendary weapons and armor while keeping two potion prices in reserve. It buys a refresh before forging if at least two slots remain and it can cover the fee, an accessory and two potions. It checks the new gear for upgrades. All actions use the game’s normal inventory and turn rules.
- **Control** uses the original shop and drops. **Refresh** enables only the new paid offer. **Final** enables both changes. All variants use the same spending policy when comparing the spending route.
- Gold earned excludes starting gold and salvage. Spending sums shop purchases, forging and refresh fees. For each scroll, found counts non-purchase gains including rewards. The ledger reconciles the final balance with starting stock, purchases and uses. Replaced counts generated items. The four checkpoint prefixes are `lich`, `entry`, `king` and `end`.

## Playtest still needed

Automated checks covered payment, cancellation, reloading, older checkpoints, partial and sold-out stock, reserve boundaries, challenge exclusions and unchanged random draws for scroll replacements. Chromium checks used 1600×900, 390×844, 320×568 and 667×320 with reduced motion on and off.

Ask players to try a normal campaign and describe their first decision after the Lich. Which item was worth protecting? What did they save gold for? Did the fee feel optional? Did the replacement gems help with socketing or just accumulate? Record their potions and scrolls at the King. Revisit the fee or remove the offer if players feel compelled to refresh.
