# Emberfall Depths — Review

**Reviewed by Claude · Build: `main` at Phase 11 ("Beyond the Lich") · Platform: Chrome, 1600×900, keyboard and mouse**

> **Verdict: 7/10.** A handsome, generous dungeon crawler that is far deeper than its "open index.html" origins suggest. It's also badly undertuned on its default difficulty and has a story that doesn't show up until the game is nearly half over.

---

## How I played

I played two full runs.

- **Run one:** Knight on Normal, specced into Paladin at level 3. I cleared all 25 floors, killed all eight guardians and brought the Dawn Ember home. That took 3,205 turns, 267 kills and 2,104 gold, and I finished at level 16.
- **Run two:** Mage on Nightmare, specced into Frost Weaver. The Blind Oracle killed me on depth 22 at turn 2,900, with no potions left.

I played the boss fights, menus, puzzles, shrine, skill tree, inventory and village by hand. To get through 47 floors' worth of corridors in a reasonable time, I let a pathing helper handle the travel between rooms. It was built from the repo's own `tools/balance.cjs` bot: it walks to loot and stairs and steps off telegraphed tiles. My review machine had no speakers, so I judged the score from its composition and synthesis code rather than by ear. I've scored Sound accordingly.

---

## Sound — ★★★★★★☆☆☆☆ (6/10)

The ambition is real. There are thirteen original themes, one for each region, boss tier and the Hall. Every note is written into a compact score format and played back through a Web Audio synth with lute, reed, flute and glass voices. Nothing is downloaded, so the whole game stays offline. That's a clever engineering choice, and the track names, like "Two Bells Below," "Teeth of the Mill" and "Under a Black Sun," show more care than most indie soundtracks get.

The problem is the material itself. Every theme is built on the same D natural minor scale with one set of nine chord voicings, shifted up or down a few semitones. The loops are short, roughly 35 to 55 seconds of sixteen bars each. When a Normal run lasts more than 3,000 turns, a 40-second loop in the same key as the last region will wear out. The effects are functional but thin, and they come from the same small synth palette. Separate music and effects sliders, a track previewer and a real reduced-motion toggle are features many commercial games still skip, so they deserve credit.

**What would raise it:** at least one region in a major key or a different mode, longer A/B song structures, and more distinctive hit and pickup sounds for each class.

---

## Art — ★★★★★★★★☆☆ (8/10)

This is the game's strongest suit. Each of the eight regions has its own identity:

- Cinder Keep is ember-orange torchlight on cold stone.
- Sunken Grove has teal moss and glowing mushrooms.
- Prism Vaults has violet crystal and floor diamonds.
- Hollow Sun has gold sigils on scorched brick.

The torch lighting and fog of war give rooms a real sense of depth. The hero sprite changes as you equip new gear and pick a specialization: my Knight visibly became a white-and-gold Paladin, and that payoff never got old. The guardians read clearly at a glance. The Eclipse King in particular looks like a final boss.

The weak points are small but add up:

- **The title art and the game art don't match.** The title cover is a painted, high-detail illustration. The game is crisp 8-bit-style tiles. Each is good, but they don't feel like the same product.
- **Overlapping UI.** The boss HP bar sits on top of the sealed-stairs skull. Floating combat text like "Stun Stun" drifts down into the action bar. Diagonal cast warnings clip the edges of the hero sprite.
- **The ruined village doesn't look ruined.** The village map says "0 of 7 buildings restored," but every building is drawn intact and freshly painted. The restoration system has no visual before-and-after.

---

## Gameplay — ★★★★★★★☆☆☆ (7/10)

The core combat is excellent. Bosses and casters mark red tiles one turn ahead, and every encounter becomes a small positioning puzzle: step out of the Iron Warden's hammer sweep, cut diagonally out of the Briar Queen's thorn bloom, sidestep the Prism Drake's breath down a corridor. The Phase 11 bosses switch patterns at half health, from waves to crosses or petals to crosses, and that keeps late fights from being solved on sight. Class powers, specialization trees, burn, bleed, freeze and stun, set bonuses, gem sockets, enchant rerolls, elites, mimics, treasure goblins and a merchant fox all fit together better than they should in a vanilla-JS project. It's a lot of systems, and none of them felt bolted on.

Then I looked at my potion count.

- **Normal is barely a game.** I walked into the Lich with **17 healing potions** and finished the Eclipse King with **24** unused. Guardians fell in under 20 turns, most before landing a second telegraphed attack. The repo's own balance simulator agrees: a fresh Knight with no stat choices won **18 of 20** runs on the direct route and **20 of 20** while exploring and shopping.
- **Nightmare is a cliff.** The same simulator wins **0 of 20** on Nightmare. My Frost Weaver started at 13 potions on depth 5 and was down to 6 by depth 16 and zero against the Oracle. The difficulty curve doesn't climb; it jumps.
- **Optional content is too easy or skippable.** The Hall of Seals puzzle gives two clues for three symbols, so there is exactly one answer and it takes about four seconds. The shrine cursed me on floor one and the curse barely mattered.
- **The meta economy is too generous.** One win paid 83 Embers and 42 timber. Restoring all seven buildings costs 21 timber, so a single run nearly buys the whole village. A rebuild loop should take more than one evening.
- **Gear pacing is uneven.** On the direct route my Knight carried a Rusty Sword to depth 4, then picked up a Legendary Oathcleaver from the Briar Queen on depth 6, and nothing else mattered after that.

Fix the Normal tuning and add a real middle step between Hard and Nightmare, and this score goes up a full point.

---

## Story — ★★★★★☆☆☆☆☆ (5/10)

The writing that exists is good. The post-Lich vignettes are spare and evocative: a bell keeper's missing rope, a council ledger with an eighth chair, a pressed blossom with a child's note. The epilogue's final image, a single apple ripening on a windowsill, earns more feeling in one sentence than many RPGs manage in an hour. Mara and Copper are likeable, and the lost pages reward exploration.

The trouble is structure and consistency:

- **For the first ten floors there is no story.** You get a title tagline and "Find the Amulet on depth 10." Nearly half the campaign is a plot-free dungeon dive.
- **The Lich speaks after you kill him.** He appears in dialogue on depths 11, 17 and 20 with no framing as a ghost, echo or memory, and the confusion undercuts what should be the game's biggest reveal.
- **The game contradicts itself on its goal.** The title promises 25 floors and the Dawn Ember, while the opening log line still says to find the Amulet on depth 10, a leftover from the original campaign.
- **The scenes are very short.** Two or three lines per region. The material is there for a fuller arc; it just isn't on screen yet.

---

## Overall — ★★★★★★★☆☆☆ (7/10)

*Emberfall Depths* is a dependency-free browser roguelike with three classes, six specializations, twenty-five floors, eight telegraphed boss fights, a crafting layer, a village to rebuild and a soundtrack generated in code. That it runs smoothly from a double-clicked HTML file is impressive.

But a review grades the game, not the effort. As shipped, its default difficulty hands you a potion surplus big enough to make every system optional. Its story starts at the halfway point. Its finest art sits beside a village that never looks broken. The foundations are excellent and the remaining problems are tuning and polish, which are the cheapest kind to fix.

**Recommended, with a caveat:** start on Hard.

| Category | Score |
| --- | --- |
| Sound | ★★★★★★☆☆☆☆ 6/10 |
| Art | ★★★★★★★★☆☆ 8/10 |
| Gameplay | ★★★★★★★☆☆☆ 7/10 |
| Story | ★★★★★☆☆☆☆☆ 5/10 |
| **Overall** | **★★★★★★★☆☆☆ 7/10** |

### Top fixes before the next review

1. Cut Normal's potion income roughly in half, or cap potions carried.
2. Add a difficulty between Hard and Nightmare, or smooth Nightmare's scaling past depth 12.
3. Change the opening log line to match the 25-floor goal, and frame the Lich's post-death dialogue.
4. Add story beats on depths 1–10, even one line per region.
5. Draw ruined and restored versions of the village buildings.
6. Fix the boss HP bar sitting over the stairs skull, and floating text spilling onto the action bar.
