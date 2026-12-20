# Emberfall Depths — Review 2

**Reviewed by Claude · Build: `main` at `62265e2` (Phases 13–18, the realm art pass and the efficiency pass) · Platform: Chrome, 1600×900, keyboard and mouse**

> **Verdict: 9/10** (up from 8). Six phases after my last review, nearly every complaint I filed has been addressed, and most of them have been fixed properly rather than patched. The campaign finally has stakes, a story and a sense of place. What's left is an overstuffed wallet, a puzzle that repeats its own logic, and a handful of cramped labels.

---

## What changed since Review 1

| Review 1 complaint | Status |
| --- | --- |
| Normal hands out potions (17 at the Lich, 24 at the end) | **Fixed.** I carried 5 into the Lich and finished with 3. |
| Nightmare is a cliff (0 of 20 simulated wins) | **Fixed.** Now 3 to 8 of 20, and my own run died on depth 24 of 25. |
| No story on depths 1–10 | **Fixed.** Scenes on depths 1, 4, 7 and 10 build to the Lich. |
| The Lich speaks after death with no framing | **Fixed.** He now speaks as an echo carried in the Amulet. |
| Opening log says the goal is the Amulet on depth 10 | **Fixed.** Title and log both name both goals. |
| Ruined village is drawn intact | **Fixed.** Ruins are boarded and collapsed; restored buildings light up. |
| Boss banner hides Boss Rush guardians | **Fixed.** Arenas are framed and the guardian is in clear view. |
| Boss HP bar sits on the stairs skull | **Fixed.** Health now lives in the encounter panel at the top. |
| Hall of Seals is trivial | **Fixed, with a caveat** (see Gameplay). |
| Meta rewards too generous | **Mostly fixed.** Boss Rush repeats pay 5 Embers and 1 timber. Gold is the new problem. |
| Daily reset shown in UTC | **Fixed.** The card shows the local reset time. |
| Short, same-key music loops | **Improved.** Loops now run 56–113 seconds with a contrasting B section. |

---

## How I played

I started a fresh profile on this build and played four runs:

- **Rogue on Normal**, specced into Assassin. I won: 3,057 turns, 234 kills, level 16. I read every chapter scene, solved both Halls of Seals I found, gave a potion to a stranded scout and took a shrine blessing.
- **Daily challenge for 2026-12-20** (Mage, "Hunters' feast" rule). I cleared it in 333 turns.
- **Boss Rush** (Rogue into Assassin). I won all nine arenas in 151 turns.
- **Mage on Nightmare**, specced into Pyromancer. An Ashbound Guard killed me on depth 24 at turn 2,798.

As in Review 1, I played the puzzles, encounters, menus, village, story scenes and boss warnings by hand. A pathing helper built from the repo's own `tools/balance.cjs` bot handled the long walks between rooms. The simulator figures below are from my own runs of that tool against this build, 20 seeded runs per line. My review machine has no speakers, so Sound is judged from the score, the synth code and the developer's listening notes, not by ear.

---

## Sound — ★★★★★★★☆☆☆ (7/10, up from 6)

This is real progress. Every regional theme now has a second 16-bar section with a different lead instrument, drum pattern and answering bass voice, so the full loops run from 56 seconds (Boss Rush) to 113 seconds (Ashen Throne). That roughly doubles the time before a track repeats.

The best idea is the Moon Orchard theme, "The Last Apple." It's the first piece written in D major, and after you bring the Dawn Ember home, the same tune returns in the rebuilt village on lute at a quicker tempo. That's how you score a story: the music itself tells you the sunrise worked. Boss Rush gets its own theme, "Nine Iron Gates," which keeps time across all nine arenas and adds layers as you go. The three classes now sound different when they hit and pick things up, and the music briefly dips under a guardian's warning cue so you can hear it. The new **Sound & motion** panel lets you preview every track and compare the class sounds.

What holds it back: outside the orchard and the village, the whole score still lives in D minor with one set of chord voicings. The lead instruments trade places, but the harmonic color barely moves from region to region. And the developer's own notes say a listening pass on real headphones and phone speakers is still to do, so I can't give credit for a mix nobody has confirmed by ear.

---

## Art — ★★★★★★★★★☆ (9/10, up from 8)

In Review 1 I said the painted title cover and the 8-bit play field didn't feel like the same product. The fix wasn't to tone down the cover. Instead, every one of the nine realms now has its own painted backdrop around the pixel play field: lava falls behind Cinder Keep, mossy stairs and waterfalls in the Sunken Grove, giant violet crystals in the Prism Vaults. The Hall of Heroes got painted portraits to match. The painted art now frames the pixel art instead of competing with it, and the game finally looks like one product.

The village is the other big win. Ruins are boarded up with collapsed roofs and broken beams. Restore one and it gets a fresh roof, an open door and lit windows. The Blacksmith even shows a glowing forge. Watching three ruins turn into the Blacksmith, Alchemist and Tavern after my first win was the most satisfying moment of the session.

Boss Rush arenas now sit inside a framed stone platform with the guardian clearly visible, and warning tiles around the hero are outlined with a "!" marker that reads instantly.

Remaining nitpicks:

- **The encounter panel is cramped.** During the Prism Drake's breath it read "Prism breath · Move off red!104/104", with the health number jammed against the warning text.
- **The minimap's region label gets replaced by status text.** On a blessed floor or during a Daily it says "Blessed" or "Hunters' feast" instead of the region name.
- **On the victory screen,** a second sound button overlaps the minimap's turn counter.
- **The stranded scout uses Mara's sprite.** It's distracting when Mara's own story is about her missing father.

---

## Animation — ★★★★★★★☆☆☆ (7/10, new)

*Review 1 had no animation section, and neither did the first draft of this one. My playthroughs captured single frames between turns, and the travel helper skips the in-between motion. For this section I recorded about 100 seconds at normal speed in Chrome at 25 frames per second. The recording covered a Knight on depths 1–4 including the Iron Warden, the first Boss Rush arena with the Rogue and with the Mage, a stretch with "Reduce motion" on, and a walk and building restore in Emberfall. I went through it frame by frame.*

The animation is built for responsiveness first, and it succeeds. A step glides the camera and hero to the next tile in about four frames, roughly 150 milliseconds, easing out so it never feels mechanical. Attacks lunge toward the target and snap back in about the same time. A struck unit flashes pure white for a frame or two. None of it ever holds up your next input, which is exactly right for a turn-based game you play by holding a direction key.

The class powers are the highlight. Each hero has a distinct, readable signature that plays out in under half a second:

- **Knight, Shield Bash:** a gold ring with diamond studs bursts outward from the hero over about a quarter second and fades. Stunned foes get a "Stun" tag at once.
- **Rogue, Ambush:** two curved blades sweep across the target in an X, the second a beat behind the first, like a real double strike.
- **Mage, Arc Bolt:** a jittering violet lightning bolt crackles from staff to target, re-drawing its zigzag every few frames, and ends in a bright spark.
- **Paladin, Judgment:** a shaft of light drops from above onto the target with a golden shield emblem. It's the most dramatic effect in the game.

The world has small signs of life too: torch flames flicker, bats flap between two frames, flying enemies bob, other monsters breathe with a slight sway, loose items hover, and pickups leave a brief trail of green sparkles. **Reduce motion** in the Sound & motion panel is honest: it removes screen shake, attack lunges, enemy bobbing and power effects, and the village hero jumps straight to a door instead of walking. The game stays fully readable without them.

Where it falls short:

- **The hero never animates.** There's no walk cycle and no idle breathing. The hero slides from tile to tile in a single pose, like a chess piece, while the goblins and bats next to it are visibly alive. The village is the same: the hero glides along the path to a door without a step.
- **Guardians don't wind up.** When the Iron Warden or Prism Drake prepares a big attack, the red warning tiles pop onto the floor in a single frame, but the boss sprite itself doesn't change. No crouch, no glow, no raised weapon. The tiles carry all the information. A two-frame wind-up pose would make the best fights in the game feel even better.
- **Floors and payoffs cut instead of transitioning.** Taking the stairs is a hard cut from one floor to the next. Restoring a building swaps the boarded-up ruin for the finished house in one frame, with no dust, scaffolding or sparkle. The village restore is the game's emotional payoff, and it deserves a second of ceremony.
- **Floating text piles up.** In a busy fight, damage numbers, "+1 DEF", "Stun" and the stun counter all stack above the same unit for about a second, and the newest number sometimes lands on top of the previous one.

---

## Gameplay — ★★★★★★★★★☆ (9/10, up from 7)

The difference between this build and Phase 12 is that potions are now a resource instead of something you have too many of to care about. On Normal my Rogue carried 4–5 potions for most of the campaign, entered the Lich with 5 and finished the Eclipse King with 3. When a stranded scout on depth 4 asked for a potion in exchange for 2 Embers and a Scroll of Mapping, I actually had to think about it. Dodging a telegraph now matters, because a missed one costs something you'll miss three floors later.

The simulator shows a proper difficulty curve now:

| Mode (20 seeded runs each) | Straight to the stairs | Explore and shop |
| --- | ---: | ---: |
| Normal, Knight, no specialization | 7 wins | 18 wins |
| Hard, Paladin | 15 wins | 18 wins |
| Nightmare, Frost Weaver | 3 wins | 8 wins |
| Boss Rush, Knight, no specialization | 17 wins | — |

My Nightmare Pyromancer reached depth 24 before an Ashbound Guard finished her with no potions left. That's what Nightmare should feel like: close, earned and lost.

The optional content got smarter too:

- **The Hall of Seals is now a real puzzle.** From depth 4 on, four seals and three clues ("Moon comes before Sun," "One seal lies between Moon and Star," "Moon never touches Leaf") produce exactly one answer, and you have to work it out. Wrong guesses cost no turns, and solving one opens a secret tunnel and awards a gem.
- **Shrines show what they offer before you accept,** so taking one is a decision rather than a gamble.
- **The Daily now rotates rules.** "Hunters' feast" made me chase kills on each floor to shed a damage penalty, which is a nice twist on a three-floor sprint.
- **Boss Rush repeat payouts are trimmed** to 5 Embers and 1 timber, so it's no longer the fastest way to farm the village.

What keeps it from a 10:

- **The puzzle repeats its logic.** Both four-seal halls I saw used the same three clue types in the same order with the symbols shuffled. By the second one I was solving a template rather than a riddle. Starting on depth 11 a fourth clue is added, but more variety in the clue types themselves would help.
- **Gold and scrolls pile up.** I finished the Normal campaign with **3,533 unspent gold, 18 Scrolls of Mapping and 13 Scrolls of Teleport**. Healing is now scarce; everything else is not. The merchant needs things worth buying late in the game, or drops need to taper the way potions did.
- **Normal may now be harsh on players who skip the skill tree.** An unspecialized Knight who goes straight for the stairs wins only 7 of 20 simulated Normal runs. The bot ignores specializations, so a human will do better, but the label "a larger potion reserve" should come with a nudge to choose a path at level 2.
- **You can't interact diagonally.** Diagonal bumps into chests and puzzle obelisks don't register, while diagonal attacks do. It's minor, but it broke my rhythm twice.

---

## Story — ★★★★★★★★☆☆ (8/10, up from 5)

This is the most improved part of the game. The opening scene, "A lantern at noon," does in four lines what the old build never did: Mara lights a lantern at midday because the daylight is fading, tells you the two goals, and promises to leave the light in her window so you can find your way home. On depth 4 she hears two bells beneath the Grove and explains the signal her father taught her: three means everyone's home, two means someone's still below. On depth 7, Copper recognizes his family's maker's mark on a chain, a sun with one crooked ray, and feels something still ticking under the Ashen Throne.

Those threads pay off. The Lich, now speaking as an echo inside the Amulet, turns out to be the eighth keeper who sealed the Eclipse King away. The Eclipse King offers you the same bargain he once offered Mara's father. And the epilogue's first line, "One. Two. Three. That last note is for you, Father. Everyone is home.", hits because the game spent 25 floors teaching you what three bells mean. The apple on the windowsill from my first review now has a setup too, in the Moon Orchard scene.

The writing is lean and confident. The remaining weaknesses are length and balance. Most scenes are two to four lines, Copper gets far fewer lines than Mara and disappears after the Star Archive, and the Lich's reveal on depth 20 is told in a single line of dialogue rather than shown. New Game Plus still replays the same chapters, which was an obvious place to add something.

---

## Overall — ★★★★★★★★★☆ (9/10, up from 8)

In Review 1 I said the remaining problems were "tuning and polish, which are the cheapest kind to fix." This build fixed almost all of them. The potion economy now gives the guardians' warnings real stakes. Difficulty climbs instead of jumping. The first ten floors have a reason to exist. The village shows its own recovery. The art has a single, confident identity from title screen to final arena. Few games respond to a critique this thoroughly, and fewer do it without losing what made them good.

It isn't perfect. Gold and scrolls pile up just as potions used to, the seal puzzles repeat their logic, the soundtrack still mostly sits in one key, and the encounter panel needs more room. None of that stops *Emberfall Depths* from being one of the best-built browser roguelikes I've played.

**Recommended without reservation.** Start on Normal and pick a specialization at level 2. Then try Nightmare.

| Category | Review 1 | Review 2 |
| --- | --- | --- |
| Sound | 6/10 | ★★★★★★★☆☆☆ **7/10** |
| Art | 8/10 | ★★★★★★★★★☆ **9/10** |
| Animation | — | ★★★★★★★☆☆☆ **7/10** |
| Gameplay | 8/10 | ★★★★★★★★★☆ **9/10** |
| Story | 5/10 | ★★★★★★★★☆☆ **8/10** |
| **Overall** | **8/10** | ★★★★★★★★★☆ **9/10** |

### Top fixes before the next review

1. Give late-game gold a use, or taper gold and scroll drops the way potions now taper.
2. Add new clue types to the Hall of Seals, not just new symbol orders.
3. Move one or two more regional themes out of D minor, and complete the headphone and phone-speaker listening pass.
4. Give the encounter panel's health number its own line, keep the region name on the minimap, and remove the extra sound button on the victory screen.
5. Give the stranded scout a sprite of their own, and give Copper a scene in the final regions.
6. Let diagonal bumps open chests and obelisks, and nudge Normal players to pick a specialization at level 2.
7. Give the hero a walk cycle and idle loop, give guardians a wind-up pose when they telegraph, and add a short transition between floors and a small celebration when a building is restored.
