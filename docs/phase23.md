# Phase 23 · Movement and guardian warnings

[Watch the 12-second recording](phase23-motion.mp4) · [Phase 23 plan](../ROADMAP.md#phase-23)

The recording uses the game’s renderer at 30 frames per second with a fixed clock, staged starting positions and sound off. The frame times below come from a separate benchmark.

| Time | What to watch |
| --- | --- |
| 0–4.4 s | The Rogue, Mage and Knight cross a room. Their boots alternate under the armor. The weapon follows the hand. |
| 4.4–5.1 s | The Knight descends on turn 6. A wait input 100 ms later ends the reveal on turn 7. |
| 5.1–7.5 s | The Warden raises its hammer. Shield Bash interrupts the sweep and clears the red tiles. |
| 7.5–9.7 s | The Drake draws breath. The Rogue steps off the ray and the attack misses. |
| 9.7–12.3 s | The Knight walks to the Blacksmith. The boards lift, the windows light up and the dust settles. Timber drops from five to two. |

## Reading an attack

The first pose appears with the warning. After 155 ms the guardian holds the second pose until the player takes a turn. Red tiles appear immediately. Waiting in real time never advances an attack. With reduced motion enabled the second pose appears immediately.

Each pair below shows the two poses at the same scale. Read across each row in campaign order.

![Warden, Briar Queen and Prism Drake above the Lich, Leviathan and Colossus, followed by the Stag, Oracle and Eclipse King](phase23-guardians.png)

Eight guardians use the same list of tiles as combat. The Lich has a different tell. It raises its emerald before every seventh turn if there is room for a skeleton, it can act and it has summoned fewer than four. Occupying the last open spot, freezing or stunning the Lich can prevent the summon. The pose draws no random numbers and chooses no spawn location.

| Phone · 390 × 844 | Short landscape · 568 × 320 |
| --- | --- |
| ![Drake warning and marked path on a phone](phase23-phone.png) | ![Drake health, attack name and ray visible in short landscape](phase23-landscape.png) |

## Movement and purchases

- A manual step takes 150 ms. The next valid input can redirect it immediately. Automatic travel keeps its 75 ms cadence. The village uses the same gait over 27 canvas pixels. You can use a service while the hero walks there.
- The game saves the destination before the 280 ms stair reveal. The next turn clears the effect. A chapter can open immediately.
- A successful restoration or upgrade saves the new rank and timber first. The 960 ms effect draws over the finished building. Picking another destination or service clears the effect. Closing and reopening the village shows the completed building.
- **Reduced motion** skips stepping, breathing, the stair reveal and construction effects. Press **O** to change it. No new save fields are required.

## Verification

- All 158 tests passed with `node --test tests/*.cjs`. Paired Daily and Boss Rush tests compared saved profiles with motion on and off, including movement, a turn during the stair reveal, a reload during a live warning and a Shield Bash interruption.
- Chromium checks covered 1600 × 900, 390 × 844 and 568 × 320 with both motion settings. They exercised all nine guardians, movement with held keys, a second input during the stair reveal, interrupted repairs, repeated clicks and saved timber. The hero checks compared 1,296 poses across the three classes, six paths, six regalia options and starting and top equipment tiers.
- Campaign and Boss Rush saves made in Phase 22 and Phase 23 resumed in Phase 23. The Drake’s marked tiles survived the reload. Dodging cost one turn in either motion setting.
- All 60 seeded Knight runs from `node tools/economy.cjs knight final` matched the corresponding [Phase 19 results](phase19-runs.csv) byte for byte.

### Frame times

Median milliseconds per frame in headless Chromium at 1152 × 720, device scale 1, software rendering. Each build ran a warmup followed by nine alternating batches of 24 frames per scene. The timer included a canvas pixel readback. These figures compare the builds on one machine. They do not measure phone hardware.

| Scene | [Efficiency build](https://github.com/orlando008/emberfall-depths/pull/27) | Phase 23 |
| --- | ---: | ---: |
| Daily | 4.03 | 4.19 |
| Daily after mapping | 4.62 | 4.53 |
| Winter Stag arena | 3.18 | 2.85 |
| Winter Stag warning | 3.60 | 3.57 |
