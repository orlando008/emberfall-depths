# Phase 20 — Hall of Seals

Two Halls in [Review 2](../reviews/claudeReview2.md) asked for the same deductions with different symbols. Now the next four-seal Hall always uses a different combination of clue types. This holds even if you walk past the obelisk, pass through a floor with no Hall or save and return later.

| Depth | Seals | What to expect |
| --- | --- | --- |
| 1–3 | Sun, Moon, Leaf | The introduction checks each press. |
| 4–10 | Add Star | Six patterns with three clues each. The Hall checks all four seals together. |
| 11–25 | Same four | Eight patterns with four clues each. Every clue matters. |

## Try a Hall

![Three clues on a phone at depth 4](phase20-hall.png)

Read the seals as positions in a line. **Somewhere between** allows either direction. Moon can sit between Sun and Leaf even if another seal separates Moon from Leaf. **Closer** compares the number of steps along that line. A tie fails the clue. **Immediately follows** requires the very next position.

<details>
<summary>How to solve the example</summary>

Moon has to be inside the line, with Sun and Leaf on opposite sides. Star takes the spot immediately after Moon. The seal to the right of Star must be Leaf because Star is closer to Leaf than to Sun. That gives **Sun → Moon → Star → Leaf**.

</details>

## Playtest

Find a second Hall and compare what you had to deduce. Try leaving after two presses, including a deliberate mistake. Reload and return to the obelisk. The same clues and choices should still be there. Undo the mistake or submit a wrong order and try again. Neither costs a turn.

![A depth 11 Hall in short landscape with three selections and Undo available](phase20-guess.png)

A correct answer spends one turn, opens the tunnel and awards one gemstone. Every Hall is optional. The remaining playtest question is whether the extra clue after the Lich feels more challenging while still being clear on a phone.

## Verification

- `node --test tests/*.cjs` passed 145 tests. The [independent solver](../tests/dungeon.test.cjs) reads the displayed sentences and tries all 24 possible answers for each of the 14 new patterns and 24 symbol assignments. All 336 puzzles have exactly one answer. Dropping any single clue leaves at least two. It also checks 144 original four-seal puzzles and all six introductory orders.
- The [generator](../src/scripts/02-living-dungeon.js) excludes the previous pattern before choosing from the current depth band. It records the pattern on the obelisk and remembers it on the hero when the floor changes. A suspended four-seal puzzle without a pattern ID keeps the original tile-based clues. Three-seal saves keep their original progress.
- A replay of seeds 1100–1119 across all 25 depths matched Phase 19 on all 500 generated floors for loot, merchant stock, enemies, encounter placements, seal orders, tunnels and the random number stream.
- Chromium opened real Phase 19 checkpoints made at depths 10 and 11 with an incorrect partial answer. Both kept their clues, accepted Undo and paid out once. New puzzles passed the same interaction checks at 1600×900, 390×844, 320×568, 844×390 and 568×320 with reduced motion on and off. All 336 new inscriptions fit at each size.
