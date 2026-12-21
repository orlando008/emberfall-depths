# Emberfall Depths — Review 3

**Reviewed by Claude · Build: `main` at `3f32e43` (Phases 19–24 and the new guardian and region music) · Platform: Chrome, 1600×900, keyboard and mouse, with layout checks at 390×844 and 844×390**

> **Verdict: 9/10** (unchanged, but a stronger 9). The heroes walk, the guardians wind up, Copper gets his scene and the music has learned to tell the story. Five of my seven fixes landed in full. The one that matters most, gold, didn’t, and this time I can see why: your gear is finished by depth 10, and there are 15 floors left to spend money on.

---

## What changed since Review 2

| Review 2 fix | Status |
| --- | --- |
| 1. Give late gold a use, taper gold and scrolls | **Half fixed.** I finished with 8 Mapping and 8 Teleport scrolls, down from 18 and 13. Gold is still a problem (see Gameplay). |
| 2. New clue types in the Hall of Seals | **Fixed.** I solved six four-seal Halls and no two used the same set of clues. |
| 3. Move themes out of D minor, finish the listening pass | **Partly fixed.** Four themes were rebuilt with new instruments and structure. The listening pass on headphones and phone speakers is still listed as open. |
| 4. Encounter panel, region name, extra sound button | **Fixed.** Health has its own row, the region name stays put and the victory screen has one sound button. |
| 5. A sprite for the scout, a late scene for Copper | **Fixed.** The scout has an amber hat and a staff. Copper has a real job on depth 23. |
| 6. Diagonal bumps, a nudge to pick a path | **Fixed.** A diagonal chest opened first try, and Normal now offers both paths at level 2. |
| 7. Walk cycle, guardian wind-ups, transitions, restoration | **Fixed.** All four are in. |

Phase 24's profile backups are also new. I read the guide and the project's tests pass, but I didn't transfer a save between browsers myself.

---

## How I played

I started from a fresh profile and played these runs:

- **Knight on Hard**, specced into Berserker. I won: 3,111 turns, 265 kills, level 16.
- **New Game Plus on Normal** (Rogue into Shadow Ranger). I won in 3,131 turns.
- **Daily challenge for 2026-12-21** (Knight, "First strike" rule). I cleared it in 296 turns.
- **Boss Rush on Nightmare** (Knight), three attempts. The Briar Queen killed me twice and the Prism Drake once.

As before, a helper built from the repo's own `tools/balance.cjs` bot handled the long walks, routine fights and shopping. It salvages every spare item, so my gold totals run higher than a typical player's. I read the scenes, solved the eight campaign Halls from their clues and played the Iron Warden turn by turn. I opened the Eclipse King fight by hand and scripted the rest. Simulator figures are my own runs of the repo's tool, 20 seeded runs per line.

For Animation, I stepped the game's clock and looked at staged scenes frame by frame. My review machine has no speakers, so Sound is judged from the score, the synth code and measurements of rendered audio, not by ear.

---

## Sound — ★★★★★★★★☆☆ (8/10, up from 7)

The new guardian and region music is the best writing in the soundtrack.

- **The Lich** opens with the Hall of Heroes theme played slow and hollow on glass, a hint about who he used to be. A drum roll turns it into his battle theme. When he falls, two bells ring and the third doesn't.
- **The Eclipse King** gets a dirge, then a battle theme that "The Last Apple" breaks into in a major key. When he dies, a ten-second sunrise plays.
- **Drowned Belfry** ends its phrases on a bell struck twice, with an empty beat where the third would be.
- **Brass Foundry** has a clock with seven even ticks and one late one. That's Gran's crooked ray, turned into rhythm.

I rendered all 15 tracks. None clipped, and they sit within about 2.5 dB of each other.

What holds it back:

- **The ending plays over itself.** Stepping on the Dawn Ember fires the victory fanfare and the three homecoming bells at the same moment, and usually while the sunrise is still playing. The Ember drops where the King stood, so that's normally one step away. The sunrise is in B major and the fanfare is in D. The fanfare also measured about 10 dB louder than the bells. The game spends 25 floors teaching you to listen for a third bell, then buries it.
- **The big intros can outlast the fight.** The Lich's runs about 30 seconds before his battle theme starts. My whole Lich fight took 17 turns, walk included.
- **Boss Rush never uses the new boss themes.** "Nine Iron Gates" plays through all nine arenas, including the Lich and the King.

---

## Art — ★★★★★★★★★☆ (9/10, unchanged)

Still the game's strongest suit, and cleaner than before. The encounter panel is easy to read at a glance, and the scout is no longer Mara's twin. The phone layouts are properly designed: at 390×844 the whole Boss Rush arena, the warning and every button fit with room to spare. The depth 20 ledger scene, with the Amulet casting green light onto the eighth signature, is the best story picture in the game.

The remaining problems are all in the story scenes:

- **The final image isn't drawn.** The last line of the game is "On a bright windowsill above the old road, a single apple ripens." The picture shows the same sunrise as the two lines before it. There's no windowsill and no apple.
- **Mara's father is a stock Knight.** In the New Game Plus memory, the eighth keeper uses the ordinary Knight sprite. He's the most important person in the story and deserves his own.
- **Copper brings his shop counter everywhere.** He knocks the pin out of the chain, and greets the first sunrise in years, from behind his stall.

---

## Animation — ★★★★★★★★★☆ (9/10, up from 7)

This is the biggest improvement in the build. The hero's boots now alternate through a step, there's a quiet idle, and the weapon swings through an arc when you attack. None of it slows you down. A step still takes 150 milliseconds and the next key press can interrupt it.

The guardian wind-ups are what I hoped for. The Iron Warden hoists a glowing hammer over his shoulder. The Eclipse King gathers light in his chest and hand. The red tiles still tell you where the attack lands, but now the boss tells you it's coming. Taking the stairs reveals the new floor tile by tile, and restoring a building lifts the boards, kicks up dust and lights the windows one at a time.

What's left:

- **Guardians don't die, they vanish.** On the killing blow the sprite is gone in one frame, replaced by a puff of purple sparks. It's the same puff for all nine, the Eclipse King included. They now have great entrances and wind-ups, and no exits.
- **The ruin still swaps in one frame.** The new roof is already finished when the boards start to lift. A beat where the roof goes up would complete the moment.

---

## Gameplay — ★★★★★★★★★☆ (9/10, unchanged)

The core is as good as ever, and the fights read better with the wind-ups. The Eclipse King took me 21 turns from first sight and cost more than half my health. Using Shield Bash to interrupt Totality, or stepping straight out of the petals to keep swinging, is exactly the kind of decision this game does well.

The Halls of Seals went from a weakness to a highlight. "Star is closer to Sun than to Leaf" makes you picture the line in your head, and I never felt I was filling in a template. The one leftover is the three-seal introduction: my first two Halls had identical clues and an identical answer.

What keeps it from a 10:

**Your gear is finished too early.** I bought my armor on depth 7 and my sword on depth 9. I was still wearing both when I beat the Eclipse King. After that, Copper had nothing to sell me. I paid for his new gear refresh on 14 floors, 6,192 gold in total, and not one refreshed piece beat the main stat of what I was wearing. A few accessories improved along the way, but the weapon and armor race was over with 15 floors to go. I still ended with **18,601 gold** and 44 spare gems. The refresh is a sensible idea aimed at the wrong problem. Players don't need another roll at the same table, they need something better to roll for.

**New Game Plus kept the old economy.** It skips the supply changes made to the campaign, so the harder mode is the one that showers you with healing. I met the Eclipse King with **14 potions** and beat him with all 14 unused. I finished with 16 Mapping and 21 Teleport scrolls too. That's the complaint I had about Normal in Review 1, now living in the endgame.

**Boss Rush falls off a cliff above Normal.** You start at level 1 whatever the difficulty, and the second arena is a wall:

| Boss Rush (20 seeded runs each) | Normal | Hard | Nightmare |
| --- | ---: | ---: | ---: |
| Knight, no specialization | 17 wins | 0 wins | 0 wins |
| Knight, Paladin | — | 6 wins | 0 wins |
| Rogue, Shadow Ranger | 18 wins | 4 wins | 0 wins |
| Mage, Frost Weaver | 13 wins | — | 0 wins |

On Nightmare, 17 of the 20 Paladin runs ended at the Briar Queen. In one of my own attempts she took 22 of my 30 health in a single critical hit while I had three potions in hand. A careful human will beat the bot, but dying at full supplies to one roll isn't a lesson in positioning.

The campaign's difficulty is in much better shape:

| Campaign (20 seeded runs each) | Straight to the stairs | Explore and shop |
| --- | ---: | ---: |
| Normal, Knight, no specialization | 7 wins | 18 wins |
| Normal, Shadow Ranger | 20 wins | 20 wins |
| Hard, Berserker | 4 wins | 20 wins |
| Hard, Paladin | 15 wins | 18 wins |
| Nightmare, Shadow Ranger | 5 wins | 15 wins |
| Nightmare, Frost Weaver | 3 wins | 8 wins |
| Nightmare, Assassin | 0 wins | 6 wins |

Exploring is rewarded and Nightmare still bites. Shadow Ranger is the standout path at both ends of the scale.

---

## Story — ★★★★★★★★★☆ (9/10, up from 8)

The two scenes I asked for are the two best in the campaign. On depth 20 the reveal now happens in front of you: a green thumbprint blooms on the empty line, and the Lich explains it. "Mara was asleep on my arm, so I signed with my thumb." One sentence tells you who he is, who she is and what he gave up.

On depth 23 Copper hears "seven ticks and a hitch," finds Gran's crooked ray and knocks the pin loose. A joke about a cider barrel on depth 7 turns out to be the way to break the King's chain. That's proper setup and payoff.

New Game Plus finally has a reason to exist as a story. Mara mentions that she peels her apples in one long curl. Four floors later you learn who used to save that peel for whom. When the King makes his offer, she catches him out: "Show me the road home. All I see is my own face." It's the best exchange in the game.

Two things keep it from a 10:

- **Mara misses her own reveal.** She isn't in the depth 20 scene, and the campaign never shows her finding out. By depth 23 she simply knows. Her reaction to learning that the voice in the Amulet is her father is the most important line this story hasn't written.
- **The best material is locked behind a win.** The keeper's memory explains the two bells, the mystery that opens the story on depth 4. Many players will never start New Game Plus and never hear the answer.

---

## Overall — ★★★★★★★★★☆ (9/10, unchanged)

Three categories went up and none went down. *Emberfall Depths* now moves as well as it looks, and its music, story and animation are all pulling in the same direction. When a clock in the Foundry ticks late because a fox's grandmother opened a barrel with the family stamp, you're playing something made with real care.

It stays at 9 because the biggest remaining problem is structural. The back half of the campaign has new regions, enemies and scenes, but no new reason to open a chest. Fix that, and give the ending the quiet it has earned, and I'd have a hard time not going higher.

**Recommended without reservation.** Play the campaign on Hard, then go straight into New Game Plus for the story.

| Category | Review 1 | Review 2 | Review 3 |
| --- | --- | --- | --- |
| Sound | 6/10 | 7/10 | ★★★★★★★★☆☆ **8/10** |
| Art | 8/10 | 9/10 | ★★★★★★★★★☆ **9/10** |
| Animation | — | 7/10 | ★★★★★★★★★☆ **9/10** |
| Gameplay | 8/10 | 9/10 | ★★★★★★★★★☆ **9/10** |
| Story | 5/10 | 8/10 | ★★★★★★★★★☆ **9/10** |
| **Overall** | **8/10** | **9/10** | ★★★★★★★★★☆ **9/10** |

### Top fixes before the next review

1. Give depths 11–25 their own gear: a sixth tier, a third tempering level or region-specific Legendaries. Give gold something to chase with it.
2. Let the ending breathe. Hold the victory fanfare, let the sunrise finish, then ring the three bells on Mara's line.
3. Draw the apple on the windowsill for the last line of the game.
4. Bring the campaign's potion and scroll limits to New Game Plus.
5. Soften arena two of Boss Rush on Hard and Nightmare, with a few starting levels or a cap on early critical hits.
6. Give each guardian a death, starting with the Eclipse King's crown breaking.
7. Put Mara in the room on depth 20, and give her father a sprite of his own.
8. Shorten the Lich's musical intro or let the battle theme cut in on the first hit, and use both new boss themes in Boss Rush.
