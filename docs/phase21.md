# Phase 21 — Combat, corners and the first skill point

[Review 2](../reviews/claudeReview2.md) reported a crowded Prism Drake warning, a missing region name, overlapping feedback, two victory sound controls and missed diagonal interactions. It also found that players could miss their first skill point.

## Combat and victory

The encounter panel gives health its own row below the attack warning. On narrow screens the instruction can wrap onto a second line. The panel avoids the guardian, danger tiles, stairs and enemy status counters. Damage numbers remain independent. Equipment gains and status labels have separate preferred positions. **Stun ×2** means two distinct targets. Each enemy keeps its own duration counter.

The results panel has one sound control and shows turns beside kills and gold. The gameplay interface stops drawing when the result appears.

These screenshots use staged encounters and run totals to reproduce the crowded cases. The combat scene combines Prism breath at 104/104 HP, two stunned enemies, separate hits and a defense upgrade.

| Layout | Prism Drake | Victory |
| --- | --- | --- |
| Desktop · 1600×900 | [Combat](phase21-desktop-combat.jpg) | [Victory](phase21-desktop-victory.jpg) |
| Phone · 390×844 | [Combat](phase21-phone-combat.jpg) | [Victory](phase21-phone-victory.jpg) |
| Short landscape · 568×320 | [Combat](phase21-landscape-combat.jpg) | [Victory](phase21-landscape-victory.jpg) |

![Prism breath and health on separate rows in short landscape](phase21-landscape-combat.jpg)

The [Daily example](phase21-daily.jpg) keeps Cinder Keep under the map. The separate conditions panel shows Last stand and Cursed together. The extra melee damage is **+5** from the rule’s +3 and the curse’s +2.

## Diagonal interactions

An adjacent tap on a chest or obelisk used to request a route. If a side was blocked, the route could take extra steps or fail silently. Keys already checked both sides of a diagonal. Adjacent taps now use the same immediate check as keys and attacks. A blocked corner explains why the bump failed and costs no turn. A distant tap still uses automatic travel.

Try a diagonal chest with both side tiles open, then with a wall or closed door on either side. A legal chest opens once and spends one turn. A legal Hall opens for inspection without spending a turn. Leaving is free.

## The first point

After the level 2 stat choice in a Normal campaign, the invitation shows the two paths for the current hero. It waits for any remaining stat choices and story pages. A hero who already chose a path skips it. Opening Skills is free, and **Maybe later** or **Escape** keeps the point. Saving while the invitation is open preserves it. Dismissing it prevents a repeat on that run.

![Knight skill invitation on a phone](phase21-skills.png)

## Verification

- All 152 tests passed with `node --test tests/*.cjs`. The diagonal matrix covered two objects, four directions, four combinations of blocked sides and three input methods. Queued steps rechecked the corner before acting.
- Chromium covered 32 keypresses, 32 adjacent taps and eight routes to distant objects. The crowded encounter, combined Daily penalty, victory sound control and skill invitation were checked at the three sizes above plus 320×568 and 844×390, with reduced motion on and off.
- A suspended invitation reopened after save and exit. Both opening and deferring preserved the point across reload. A test hero reached level 7 with all six points unused.
- The 60 rows from `node tools/economy.cjs knight final` matched the [previous Normal Knight results](phase19-runs.csv) for seeds 1100–1119 on the direct, shopping and spending routes. The simulator does not measure how often people choose a path after seeing the invitation.
