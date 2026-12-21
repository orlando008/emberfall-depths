# Phase 22 · Copper and the eighth keeper

**Story spoilers through the ending.** [Review 2](../reviews/claudeReview2.md) pointed out that the stranded scout looked just like Mara and that Copper disappeared after the Star Archive. The [Phase 22 plan](../ROADMAP.md#phase-22) brings Copper’s family craft back into the story before the King makes his offer.

## Two scouts at phone size

These are crops from a 390 × 844 viewport. The wounded scout sits low, with a broad amber hat, a bandaged knee and a staff. Mara keeps her teal hood. The rescue still costs one potion and one turn, and awards two Embers, a Scroll of Mapping and one timber.

| Dungeon · depth 2 | Rescue prompt | Mara · depth 1 |
| --- | --- | --- |
| ![Wounded scout beside the hero](phase22-field.png) | ![Rescue offer and amber hat](phase22-rescue.png) | ![Mara with her lantern](phase22-mara.png) |

## The empty line · depth 20

Advance once to see the Amulet light the ledger. The green thumbprint and the promise match the optional page on depth 21. The Lich explains the mark only after it appears. The caption carries the whole reveal for anyone who advances quickly.

| Seven signatures | The eighth mark | The keeper speaks |
| --- | --- | --- |
| ![Copper points to the empty line](phase22-ledger.png) | ![The Amulet reveals the signature](phase22-signature.png) | ![The Lich explains why he used his thumb](phase22-echo.png) |

## The crooked ray · depth 23

At depth 7 Copper tells the story of Gran bending the family punch on a cider barrel. At depth 14 he identifies the chains as his family’s work. Now he hears the uneven tick, finds the same crooked sun and knocks the pin loose. Mara knows which rope to pull when the crown breaks. The player still has to defeat the King and collect the Dawn Ember.

| Copper finds the stamp | The pin slides right |
| --- | --- |
| ![Crooked sun above the pin](phase22-chain.png) | ![Copper frees the pin while Mara stands by the bell](phase22-pin.png) |

## What changes on replay

| Depth | Campaign | New Game Plus |
| --- | --- | --- |
| 17 · Moon Orchard | Mara recalls the apple on the windowsill. | She also describes the peel she still leaves on her plate. |
| 20 · Star Archive | The Amulet reveals the eighth signature. | Same reveal. |
| 21 · Star Archive | No scene. The optional page records the keeper’s promise. | The keeper remembers who the peel was for and what the window gave away. |
| 23 · Hollow Sun | Copper loosens the pin. The King offers the crown and Mara warns the hero. | After the offer, Mara asks to see the road home. Her reflection gives her the answer. The same warning follows. |
| 25 · Emberfall | Three bells, Copper’s shadow and the apple on the sill. | Same reunion. |

| The habit | The memory | Mara’s answer |
| --- | --- | --- |
| ![Mara remembers peeling apples](phase22-peel.png) | ![The keeper remembers his daughter saving the peel](phase22-memory.png) | ![Mara sees herself in the window](phase22-window.png) |

## Verification

- All 154 tests passed with `node --test tests/*.cjs`. The campaign and Plus tests reload at each playable line and also run with every scene skipped. They check turns, random state, loot, shop stock, supplies, rewards and victory history. Daily, Boss Rush and Endless have no story scenes.
- In Chromium, five saves made with the previous scripts and five made with this build resumed on the same line after **P**, reload and **Resume**. Each could then skip the scene. Older saves finish the current scene with its original dialogue. The next chapter uses the current script.
- Checked all 29 campaign and Plus captions across depths 17, 20, 21 and 23 at 1600 × 900, 390 × 844, 320 × 568, 844 × 390 and 568 × 320. No overflow appeared with motion on or off. Reduced motion shows the completed signature and displaced pin immediately.
- The 60 runs from `node tools/economy.cjs knight final` matched the corresponding [Phase 19 results](phase19-runs.csv) byte for byte.

**For playtesters.** When Copper finds the stamp, do you remember how the ray got bent? On a second run, does the apple peel make sense when the keeper speaks? Try answering before reading the optional pages.
