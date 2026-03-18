import { ENEMY_ARCHETYPES, PLAYER_START } from "./data";
import type { Enemy, EnemyTemplate, Player, Vec2 } from "./types";

let nextEntityId = 1;

function makeId(prefix: string): string {
  const id = `${prefix}-${nextEntityId}`;
  nextEntityId += 1;
  return id;
}

export function createPlayer(position: Vec2): Player {
  return {
    id: makeId("player"),
    kind: "player",
    name: "You",
    glyph: "@",
    color: "#7ad7f0",
    position: { ...position },
    hp: PLAYER_START.maxHp,
    maxHp: PLAYER_START.maxHp,
    damage: PLAYER_START.damage,
  };
}

export function createEnemy(position: Vec2, floor: number): Enemy {
  const depthBoost = Math.max(0, floor - 1);
  const base = pickTemplate();

  return {
    id: makeId("enemy"),
    kind: "enemy",
    name: base.name,
    glyph: base.glyph,
    color: base.color,
    position: { ...position },
    hp: base.maxHp + depthBoost,
    maxHp: base.maxHp + depthBoost,
    damage: base.damage + Math.floor(depthBoost / 2),
  };
}

function pickTemplate(): EnemyTemplate {
  const index = Math.floor(Math.random() * ENEMY_ARCHETYPES.length);
  return ENEMY_ARCHETYPES[index] ?? ENEMY_ARCHETYPES[0];
}
