import type { EnemyTemplate, LootTemplate } from "./types";

export const MAP_WIDTH = 48;
export const MAP_HEIGHT = 30;

export const ROOM_COUNT = 11;
export const ROOM_MIN = 4;
export const ROOM_MAX = 10;

export const ENEMY_ARCHETYPES: EnemyTemplate[] = [
  {
    name: "Null Pointer Ghoul",
    glyph: "n",
    color: "#e76f51",
    maxHp: 8,
    damage: 2,
  },
  {
    name: "Dependency Goblin",
    glyph: "d",
    color: "#f4a261",
    maxHp: 10,
    damage: 3,
  },
  {
    name: "Flaky Test Wraith",
    glyph: "f",
    color: "#e9c46a",
    maxHp: 7,
    damage: 4,
  },
];

export const PLAYER_START = {
  maxHp: 24,
  damage: 4,
};

export const INVENTORY_CAPACITY = 12;

export const ENEMY_MOVE_CHANCE = 0.72;
export const ENEMY_CHASE_RANGE = 6;
export const ENEMY_INTENT_LOG_CHANCE = 0.4;

export const GEAR_BONUS_FLOOR_STEP = 3;
export const GEAR_DAMAGE_BONUS_PER_STEP = 1;
export const GEAR_HEALTH_BONUS_PER_STEP = 2;

export const LOOT_TABLE: Record<string, LootTemplate[]> = {
  "Null Pointer Ghoul": [
    {
      kind: "potion",
      name: "Null-Safe Charm",
      glyph: "!",
      color: "#90be6d",
      weight: 3,
      dropChance: 0.62,
      baseValue: 4,
      healAmount: 7,
    },
    {
      kind: "gear",
      name: "Optional Chain",
      glyph: "?",
      color: "#43aa8b",
      weight: 1,
      dropChance: 0.35,
      baseValue: 7,
      slot: "trinket",
      damageBonus: 1,
    },
  ],
  "Dependency Goblin": [
    {
      kind: "gear",
      name: "Pinned Lockfile",
      glyph: "$",
      color: "#f8961e",
      weight: 3,
      dropChance: 0.7,
      baseValue: 5,
      slot: "armor",
      healthBonus: 4,
    },
    {
      kind: "gear",
      name: "Legacy SemVer Relic",
      glyph: "&",
      color: "#f9c74f",
      weight: 1,
      dropChance: 0.42,
      baseValue: 9,
      slot: "weapon",
      damageBonus: 2,
    },
  ],
  "Flaky Test Wraith": [
    {
      kind: "potion",
      name: "Green Build Screenshot",
      glyph: "*",
      color: "#4cc9f0",
      weight: 3,
      dropChance: 0.58,
      baseValue: 6,
      healAmount: 10,
    },
    {
      kind: "gear",
      name: "Deterministic Seed",
      glyph: "+",
      color: "#577590",
      weight: 1,
      dropChance: 0.3,
      baseValue: 11,
      slot: "trinket",
      healthBonus: 3,
      damageBonus: 1,
    },
  ],
  default: [
    {
      kind: "junk",
      name: "Unused Lint Waiver",
      glyph: "~",
      color: "#adb5bd",
      weight: 1,
      dropChance: 0.5,
      baseValue: 3,
    },
  ],
};

export const PICKUP_LINES = [
  "You salvage value from abandoned tooling.",
  "You commit the artifact directly to your backpack branch.",
  "You unearth a cursed but profitable snippet.",
];

export const COMBAT_LINES = {
  playerHit: [
    "You open an issue directly on their face.",
    "You squash a bug with stern maintainer energy.",
    "A clean refactor strike lands.",
  ],
  enemyHit: [
    "The backlog bites back.",
    "A stale PR slaps your confidence.",
    "CI fails at the worst possible time.",
  ],
  enemyDefeated: [
    "Enemy archived and set to read-only.",
    "Issue closed as fixed.",
    "Dependency conflict resolved by force.",
  ],
  floorStart: [
    "Another cursed repository appears.",
    "You descend into deeper technical debt.",
    "A new floor of unpaid maintenance awaits.",
  ],
};
