# Dungeon Crawler

A minimal dungeon crawler inspired by Wizardry, where the player descends through a dungeon full of bugs, maintainers, abandoned packages, cryptic documentation, and cursed dependency trees. The tone is comedic and packed with open-source developer jokes, but the gameplay stays intentionally simple and lightweight.

## Core concept

This game is based on Wizardry. It’s a minimal dungeon crawler where the player goes through a dungeon floor by floor, encountering strange enemies, collecting weird developer-themed loot, and trying to survive the horrors of unpaid maintenance.

The dungeon is a metaphor for the open source ecosystem:

- every floor is an increasingly chaotic software project
- monsters are bugs, bikeshedders, flaky tests, and dependency goblins
- treasure includes old licenses, magical README files, and legendary merge rights
- NPCs are burned-out maintainers, overconfident contributors, and mysterious package authors who vanished 8 years ago

The game should feel like:

- old-school dungeon crawling
- very simple to play
- highly text-and-theme driven
- funny in short bursts
- easy to expand with more jokes, events, and loot

## Gameplay style

Top-down tile-based crawler

- easier to implement visually
- move with arrow keys / WASD
- bump into enemies to trigger combat
- find stairs to next floor

## Techinfo

- Using Vite+, check out the [Vite+ docs](./.docs/viteplus.md) for more info on how to use it.

## Current implementation (v1 slice)

This project now includes a first playable prototype:

- Canvas-based ASCII-style dungeon rendering
- Random room-and-corridor floor generation
- Turn-based movement with arrow keys or WASD
- Wall collision and enemy bump-combat
- Enemy AI: short-range chase plus random wandering
- 3 enemy archetypes with floor-based scaling
- Enemy loot drops with floor-scaled credit value
- Stair descent to generate deeper floors
- HUD + combat log with dev-joke flavor text
- Inventory screen with clickable bag slots
- Equipment slots: weapon, armor, trinket
- Gear bonuses that increase damage and max HP
- Health potions that regenerate HP when consumed
- Death state + restart (`R`)

## Controls

- Move: Arrow keys or `W`, `A`, `S`, `D`
- Inventory actions: click `Equip`, `Unequip`, and `Drink` buttons in the side panel
- Descend: Step on `>` stairs tile
- Restart after death: `R`
