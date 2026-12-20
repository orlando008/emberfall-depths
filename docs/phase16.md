# Phase 16 — Combat readability

## Boss Rush

The camera frames the arena from the first turn. The health bar stays in the encounter panel, away from the guardian sprite and the skull on sealed stairs. The camera holds its position when the introductory banner closes. Movement, sight range and attack timing are unchanged.

### Desktop · 1600 × 900

![The Iron Warden visible beneath its introduction, with the hero and controls in view](phase16-desktop.png)

### Landscape · 844 × 390

![The encounter and log sit on the left, outside the arena](phase16-landscape.png)

## Crowded rooms

These two test scenes place a shrine, a merchant, a chest and several opponents beside the hero. The layout reserves space for sprites, danger tiles, the combat log and the action bar before drawing nearby site names and damage numbers.

### Shield Bash · 844 × 390

The shared **Stun ×3** caption counts affected enemies. Each enemy keeps its own damage number and remaining duration. The Shrine of Embers label sits below the shrine.

![Shield Bash hitting three orcs next to the Shrine of Embers](phase16-bash.png)

### Diagonal warning · 390 × 844

A Prism Eye targets a diagonal. The red floor is behind the characters. The outer corners mark the ray and the diamond at the hero’s feet identifies the current tile as unsafe.

![Diagonal warning marks and the full shrine name on a narrow phone](phase16-warning.png)

## Verification

- Chromium checks covered the nine arena openings at 1600 × 900, 1280 × 720, 390 × 844, 320 × 568, 844 × 390, 667 × 320 and 568 × 320. Each ran with reduced motion on and off. Checks included banner expiry, sealed stairs, an active warning, crowded rooms and a pointer move using the arena camera.
- Run `node --test tests/*.cjs` for the layout, targeting, status and gameplay regressions.
- The 20-seed Normal Paladin Boss Rush simulation matched Phase 15, including 18 wins, 3,049 turns, potion counts and rewards. Reproduce it with `node tools/balance.cjs 20 knight normal fresh paladin rush`.
