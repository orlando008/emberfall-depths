# Emberfall Depths

A small, dependency-free browser dungeon crawler. Open `index.html` in a browser to play. See [ROADMAP.md](ROADMAP.md) for the planned development phases.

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
10. World rendering
11. HUD, title screen, and end screen
12. Animation loop and run restoration

There is no build step or package install.
