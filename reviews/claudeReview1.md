# Emberfall Depths — Review

**Reviewed by Claude · Build: `main` at Phase 12 ("Endgame and challenges"), first reviewed at Phase 11 · Platform: Chrome, 1600×900, keyboard and mouse**

> **Verdict: 8/10** (up from 7). A handsome, generous dungeon crawler that is far deeper than its "open index.html" origins suggest. Phase 12 adds the challenge the main campaign has been missing, but only if you go looking for it. The default difficulty is still badly undertuned, and the story still doesn't show up until the game is nearly half over.

---

## Update: Phase 12

Since my first review, `main` gained a full endgame layer: a **Daily challenge**, **Boss Rush**, **Endless** and **New Game Plus**, plus a **Trophy room** with cosmetic hero regalia. I went back in and played the new modes.

- **Daily challenge** (Mage, given +2 DEF by the day's rules). I cleared it in 336 turns. It's three Normal floors ending at the Iron Warden, with the hero and a starting bonus set by the date, so everyone plays the same setup. It's a pleasant ten-minute snack, but no real test: the repo's simulator clears it **24 of 24** times.
- **Boss Rush** (Knight into Paladin). I won all nine arenas and unlocked the Hellfire regalia. This is the best-tuned content in the game. You start with two potions and standard gear, and each gate heals only 35%. The simulator wins **17 of 20** times and arrives at the Lich with an average of **1.7 potions**. Compare that with the 12-potion surplus a Normal campaign gives you. Every telegraph matters here.
- **New Game Plus** (Knight into Berserker). I died on NG+ floor 13 to a Bell Siren, with no potions left. You start at level 7 with your last winning weapon, but the enemy scaling has real teeth. The simulator wins **0 of 12** on the direct route and **8 of 12** when exploring and shopping. That's the "Hard, but fair" experience the campaign never quite gives you.
- **Trophy room.** It's a genuinely nice touch. Five trophy alcoves light up as you earn them, and there are counters for achievements, bestiary and lore. Each regalia set re-colors your hero in the dungeon. They're palette swaps, but well-chosen ones.

**What didn't change:** Normal campaign tuning, the story's empty first ten floors, the "Find the Amulet on depth 10" opening line, the untouched-looking village and the HUD overlaps I flagged. Phase 12 also adds a few new rough edges:

- **The boss banner hides the boss.** In Boss Rush arenas, the guardian spawns at the top of the screen, directly behind the name banner. You see a pair of horns poking out above it.
- **Site labels clip.** On a crowded starting room, the "Shrine of Embers" label rendered behind my hero as "Shr…rs."
- **The daily date can surprise players.** It follows UTC, so at 7:51 PM Eastern on December 19 the game was already serving the December 20 daily. It's documented, but a US evening player will be confused.
- **The meta economy got looser still.** One ~200-turn Boss Rush paid **46 Embers and 18 timber**, more than half of what an entire 3,200-turn campaign win pays.

Phase 12 earns back a point in Gameplay and Overall. Sound, Art and Story stand.

---

## How I played

**Phase 11 session (two campaign runs):**

- **Knight on Normal**, specced into Paladin at level 3. I cleared all 25 floors, beat all nine guardians and brought the Dawn Ember home. That took 3,205 turns, 267 kills and 2,104 gold, and I finished at level 16.
- **Mage on Nightmare**, specced into Frost Weaver. The Blind Oracle killed me on depth 22 at turn 2,900, with no potions left.

**Phase 12 session:** one Daily challenge, one Boss Rush and one New Game Plus run, all described above. My Phase 12 session ran in a fresh browser profile. To unlock New Game Plus there, I marked the campaign win I had already earned in the Phase 11 session rather than replaying all 25 floors.

I played the boss fights, menus, puzzles, shrine, skill tree, inventory, village, challenge screens and trophy room by hand. For the long walks between rooms, I let a pathing helper handle travel. It was built from the repo's own `tools/balance.cjs` bot: it walks to loot and stairs and steps off telegraphed tiles. The simulator figures quoted here come from running that same tool against this build. My review machine had no speakers, so I judged the score from its composition and synthesis code rather than by ear, and I've scored Sound accordingly.

---

## Sound — ★★★★★★☆☆☆☆ (6/10)

The ambition is real. There are thirteen original themes, one for each region, boss tier and the Hall. Every note is written into a compact score format and played back through a Web Audio synth with lute, reed, flute and glass voices. Nothing is downloaded, so the whole game stays offline. That's a clever engineering choice, and the track names, like "Two Bells Below," "Teeth of the Mill" and "Under a Black Sun," show more care than most indie soundtracks get.

The problem is the material itself. Every theme is built on the same D natural minor scale with one set of nine chord voicings, shifted up or down a few semitones. The loops are short, roughly 35 to 55 seconds of sixteen bars each. When a Normal run lasts more than 3,000 turns, a 40-second loop in the same key as the last region will wear out. Phase 12 adds four new modes and not a single new cue, so Boss Rush and the Daily recycle the campaign tracks. Separate music and effects sliders, a track previewer and a real reduced-motion toggle are features many commercial games still skip, so they deserve credit.

**What would raise it:** at least one region in a major key or a different mode, longer A/B song structures, distinctive hit and pickup sounds for each class, and a theme for Boss Rush.

---

## Art — ★★★★★★★★☆☆ (8/10)

This is the game's strongest suit. Each of the eight regions has its own identity:

- Cinder Keep is ember-orange torchlight on cold stone.
- Sunken Grove has teal moss and glowing mushrooms.
- Prism Vaults has violet crystal and floor diamonds.
- Hollow Sun has gold sigils on scorched brick.

The torch lighting and fog of war give rooms a real sense of depth. The hero sprite changes as you equip new gear and pick a specialization: my Knight visibly became a white-and-gold Paladin, and that payoff never got old. The guardians read clearly at a glance. The Eclipse King in particular looks like a final boss. Phase 12's challenge banners and trophy alcoves are some of the best UI art in the game.

The weak points are small but add up:

- **The title art and the game art don't match.** The title cover is a painted, high-detail illustration. The game is crisp 8-bit-style tiles. Each is good, but they don't feel like the same product.
- **Overlapping UI.** The boss HP bar sits on top of the sealed-stairs skull. Floating combat text like "Stun Stun" drifts down into the action bar. Diagonal cast warnings clip the edges of the hero sprite. New in Phase 12, the guardian name banner covers the boss itself in Boss Rush arenas.
- **The ruined village doesn't look ruined.** The village map says "0 of 7 buildings restored," but every building is drawn intact and freshly painted. The restoration system has no visual before-and-after.

---

## Gameplay — ★★★★★★★★☆☆ (8/10, up from 7)

The core combat is excellent. Bosses and casters mark red tiles one turn ahead, and every encounter becomes a small positioning puzzle: step out of the Iron Warden's hammer sweep, cut diagonally out of the Briar Queen's thorn bloom, sidestep the Prism Drake's breath down a corridor. The late bosses switch patterns at half health, from waves to crosses or petals to crosses, and that keeps late fights from being solved on sight. Class powers, specialization trees, burn, bleed, freeze and stun, set bonuses, gem sockets, enchant rerolls, elites, mimics, treasure goblins and a merchant fox all fit together better than they should in a vanilla-JS project.

Phase 12 is the first time the game asks you to play that combat well. Boss Rush strips away the potion cushion and turns the guardians into a gauntlet where one missed telegraph costs a run. New Game Plus finally makes the late regions dangerous. Both are well tuned. If you've finished the campaign, this is where Emberfall becomes a good roguelike rather than a pleasant one.

The original problems still stand:

- **Normal is barely a game.** I walked into the Lich with **17 healing potions** and finished the Eclipse King with **24** unused. Guardians routinely fell within about 20 turns. The simulator still agrees on this build: a fresh Knight wins **18 of 20** campaigns on the direct route and **20 of 20** while exploring and shopping, carrying 9 to 12 potions into the Lich on average.
- **Nightmare is still a cliff.** The simulator wins **0 of 20** fresh Nightmare campaigns. The best-tuned difficulty is now hidden behind a campaign win, in New Game Plus, instead of sitting where new players choose a difficulty.
- **Optional content is too easy or skippable.** The Hall of Seals puzzle gives two clues for three symbols, so there is exactly one answer and it takes about four seconds. The shrine cursed me on floor one and the curse barely mattered. The Daily is a guaranteed clear.
- **The meta economy is too generous, and Phase 12 makes it worse.** One campaign win paid 83 Embers and 42 timber, and restoring all seven buildings costs only 21 timber. Boss Rush now pays 46 Embers for about 200 turns. A rebuild loop should take more than one evening.
- **Gear pacing is uneven.** On the direct route my Knight carried a Rusty Sword to depth 4, then picked up a Legendary Oathcleaver from the Briar Queen on depth 6, and nothing else mattered after that.

---

## Story — ★★★★★☆☆☆☆☆ (5/10)

The writing that exists is good. The post-Lich vignettes are spare and evocative: a bell keeper's missing rope, a council ledger with an eighth chair, a pressed blossom with a child's note. The epilogue's final image, a single apple ripening on a windowsill, earns more feeling in one sentence than many RPGs manage in an hour. Mara and Copper are likeable, and the lost pages reward exploration.

The trouble is structure and consistency, and Phase 12 touched none of it:

- **For the first ten floors there is no story.** You get a title tagline and "Find the Amulet on depth 10." Nearly half the campaign is a plot-free dungeon dive.
- **The Lich speaks after you kill him.** He appears in dialogue on depths 11, 17 and 20 with no framing as a ghost, echo or memory, and the confusion undercuts what should be the game's biggest reveal.
- **The game contradicts itself on its goal.** The title promises 25 floors and the Dawn Ember, while the campaign's opening log line still says to find the Amulet on depth 10. The new challenge modes got their own intro lines, but the campaign's wasn't fixed.
- **The scenes are very short.** Two or three lines per region. New Game Plus replays the same chapters rather than adding anything, which was an obvious place to deepen the Lich and the eighth keeper.

---

## Overall — ★★★★★★★★☆☆ (8/10, up from 7)

*Emberfall Depths* is a dependency-free browser roguelike with three classes, six specializations, twenty-five floors, nine telegraphed guardian fights, a crafting layer, a village to rebuild, a soundtrack generated in code, and now four endgame modes and a trophy room. That it runs smoothly from a double-clicked HTML file is impressive.

Phase 12 changes the recommendation. Boss Rush and New Game Plus are tight, demanding and well balanced, and they show that the developer can tune this game when the developer wants to. That makes the default campaign more frustrating, not less. A new player still starts on a Normal mode that hands out potions faster than they can drink them, still meets a story halfway through and still rebuilds a village that never looked broken. The foundations are excellent. What's left is tuning and polish, the cheapest kind of work, and the game has already proven it can do it.

**Recommended:** play the campaign on Hard, then go straight to Boss Rush.

| Category | Score |
| --- | --- |
| Sound | ★★★★★★☆☆☆☆ 6/10 |
| Art | ★★★★★★★★☆☆ 8/10 |
| Gameplay | ★★★★★★★★☆☆ 8/10 (was 7) |
| Story | ★★★★★☆☆☆☆☆ 5/10 |
| **Overall** | **★★★★★★★★☆☆ 8/10 (was 7)** |

### Top fixes before the next review

1. Bring Boss Rush's potion economy to the Normal campaign: cut potion income roughly in half, or cap potions carried.
2. Add a difficulty between Hard and Nightmare, or borrow New Game Plus's scaling for it.
3. Change the campaign's opening log line to match the 25-floor goal, and frame the Lich's post-death dialogue.
4. Add story beats on depths 1–10, and give New Game Plus at least one new scene.
5. Draw ruined and restored versions of the village buildings, and slow the Ember and timber payouts.
6. Fix the HUD overlaps: the boss banner over Boss Rush guardians, the boss HP bar over the stairs skull, floating text over the action bar and clipped site labels.
7. Show the daily's reset time in the player's local time.
