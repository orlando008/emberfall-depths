# Emberfall Depths

A small, dependency-free browser dungeon crawler. Open `index.html` in a browser to play. See [ROADMAP.md](ROADMAP.md) for the planned development phases.

## Exploring the dungeon

Move with WASD or the arrow keys, or click or tap a destination. Move into an object from an adjacent tile to use it. This takes one turn and leaves you in place. Clicking or tapping the object walks you up to it and performs the action.

- Closed doors block sight and enemies. After opening one, move again to step through.
- Chests hold a share of the floor’s loot. Opening one collects its contents immediately. You can walk across the empty chest.
- Smash oak barrels for a chance at gold. Splinters are safe to walk over.
- Blue fountains restore 30% of maximum health, rounded up, then run dry. At full health you keep the charge and spend no turn trying to drink.
- Strike a glowing crack in the masonry to reveal a hidden vault with a chest and gold. Mapping and teleport scrolls cannot reveal or enter a sealed vault.
- A Scroll of Mapping reveals the main floor layout. Automatic travel stops at closed doors and avoids using objects along the way.

## Equipment rarity

Press **G** or tap the hero panel or pickup banner to inspect equipped gear. The panel shows the item’s base stat, rarity bonus and total power. Inspecting gear costs no turns.

| Rarity | Diamonds | Color | Weapon ATK or armor DEF bonus |
| --- | --- | --- | --- |
| Common | 1 | Silver | +0 |
| Uncommon | 2 | Green | +1 |
| Rare | 3 | Blue | +2 |
| Epic | 4 | Violet | +3 |
| Legendary | 5 | Amber | +4 |

The starting chest contains at least Uncommon gear. Deeper floors improve the odds of higher rarities, with Legendary available from depth 4. Equipment in chests takes the better of two rolls. Each item keeps its original roll.

Stronger gear equips automatically. Equal or weaker finds turn into gold, with rarer items worth more. For example, an Epic Dagger gives 5 ATK and beats a Common Short Sword with 4 ATK.

## Project layout

- `index.html` contains the page shell and loads the game scripts in dependency order.
- `src/styles/game.css` contains the canvas and page styling.
- `src/scripts/` contains the game code, split by responsibility. The numbered filenames document load order; these are classic scripts so existing shared top-level state remains available between files.
- `assets/` contains the two title and dungeon background images that were previously embedded in the JavaScript.

## Script map

1. Setup and shared canvas helpers
2. Pixel sprites and tile artwork
3. Game data, equipment rarity and stat calculations
4. Audio and combat effects
5. Procedural level generation
6. Field of view and pathfinding
7. Game flow and turn-based mechanics
8. Keyboard and pointer input
9. Per-frame state updates
10. Dungeon object sprites and animations, then world rendering
11. Equipment display, HUD, title screen, and end screen
12. Animation loop and run restoration

There is no build step or package install.

## Checks

With Node.js 20 or newer, run `node --test tests/dungeon.test.cjs` to check visibility, travel, rewards, fountains, hidden vaults, equipment bonuses, salvage and connectivity across all ten depths. Playing requires only a browser.
