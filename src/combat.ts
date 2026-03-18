import { COMBAT_LINES } from "./data";
import { createEnemyLootDrop } from "./loot";
import type { Enemy, Item, Player } from "./types";

export interface CombatResult {
  events: string[];
  enemyDefeated: boolean;
  playerDefeated: boolean;
  droppedItem: Item | null;
}

export function resolveBumpCombat(player: Player, enemy: Enemy, floor: number): CombatResult {
  const events: string[] = [];

  enemy.hp -= player.damage;
  events.push(`${pick(COMBAT_LINES.playerHit)} ${enemy.name} takes ${player.damage}.`);

  if (enemy.hp <= 0) {
    events.push(`${pick(COMBAT_LINES.enemyDefeated)} ${enemy.name} is deleted.`);
    return {
      events,
      enemyDefeated: true,
      playerDefeated: false,
      droppedItem: createEnemyLootDrop(enemy, floor),
    };
  }

  player.hp -= enemy.damage;
  events.push(`${pick(COMBAT_LINES.enemyHit)} You take ${enemy.damage}.`);

  return {
    events,
    enemyDefeated: false,
    playerDefeated: player.hp <= 0,
    droppedItem: null,
  };
}

function pick(lines: string[]): string {
  const index = Math.floor(Math.random() * lines.length);
  return lines[index] ?? lines[0] ?? "";
}
