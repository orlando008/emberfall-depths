# Emberfall Depths

A small, dependency-free browser dungeon crawler. Open `index.html` in a browser to play. See [ROADMAP.md](ROADMAP.md) for the planned development phases.

## Exploring the dungeon

Move with WASD or the arrow keys, or click or tap a destination. Move into a door or chest to open it from an adjacent tile. Opening takes one turn and leaves you in place. Click or tap the object itself to walk up and open it automatically.

- Closed doors block sight and enemies. After opening one, move again to step through.
- Chests hold a share of the floor’s loot. Opening one collects its contents immediately. You can walk across the empty chest.
- A Scroll of Mapping reveals the layout. Automatic travel still stops at closed doors.

## Project layout

- `index.html` contains the page shell and loads the game scripts in dependency order.
- `src/styles/game.css` contains the canvas and page styling.
- `src/scripts/` contains the game code, split by responsibility. The numbered filenames document load order; these are classic scripts so existing shared top-level state remains available between files.
- `assets/` contains the two title and dungeon background images that were previously embedded in the JavaScript.

## Script map

1. Setup and shared canvas helpers
2. Pixel sprites and tile artwork
3. Game data and state
4. Audio and combat effects
5. Procedural level generation
6. Field of view and pathfinding
7. Game flow and turn-based mechanics
8. Keyboard and pointer input
9. Per-frame state updates
10. Dungeon object sprites and animations, then world rendering
11. HUD, title screen, and end screen
12. Animation loop and run restoration

There is no build step or package install.

## Checks

With Node.js 20 or newer, run `node --test tests/dungeon.test.cjs` to check door visibility, travel, chest rewards, diagonal movement and connectivity across all ten depths. Playing requires only a browser.
