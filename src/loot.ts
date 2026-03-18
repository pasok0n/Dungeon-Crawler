import {
  GEAR_BONUS_FLOOR_STEP,
  GEAR_DAMAGE_BONUS_PER_STEP,
  GEAR_HEALTH_BONUS_PER_STEP,
  LOOT_TABLE,
  PICKUP_LINES,
} from "./data";
import type { Enemy, Item, LootTemplate } from "./types";

let nextLootId = 1;

export function createEnemyLootDrop(enemy: Enemy, floor: number): Item | null {
  const candidates = LOOT_TABLE[enemy.name] ?? LOOT_TABLE.default;
  if (!candidates || candidates.length === 0) {
    return null;
  }

  const template = pickWeighted(candidates);
  if (!template) {
    return null;
  }

  const roll = Math.random();
  if (roll > template.dropChance) {
    return null;
  }

  const gearSteps = Math.max(0, Math.floor((floor - 1) / GEAR_BONUS_FLOOR_STEP));

  return {
    id: `loot-${nextLootId++}`,
    kind: template.kind,
    name: template.name,
    glyph: template.glyph,
    color: template.color,
    value: template.baseValue + Math.max(0, floor - 1),
    gearTier: template.kind === "gear" ? gearSteps : undefined,
    slot: template.slot,
    damageBonus:
      template.kind === "gear" && template.damageBonus !== undefined
        ? template.damageBonus + gearSteps * GEAR_DAMAGE_BONUS_PER_STEP
        : template.damageBonus,
    healthBonus:
      template.kind === "gear" && template.healthBonus !== undefined
        ? template.healthBonus + gearSteps * GEAR_HEALTH_BONUS_PER_STEP
        : template.healthBonus,
    healAmount: template.healAmount
      ? template.healAmount + Math.floor(Math.max(0, floor - 1) / 2)
      : undefined,
  };
}

export function pickupLine(item: Item): string {
  const line = pickOne(PICKUP_LINES) ?? "You pocket a suspicious artifact.";
  return `${line} +${item.value} credits from ${item.name}.`;
}

function pickWeighted(items: LootTemplate[]): LootTemplate | null {
  const totalWeight = items.reduce((sum, item) => sum + item.weight, 0);
  if (totalWeight <= 0) {
    return null;
  }

  let ticket = Math.random() * totalWeight;
  for (const item of items) {
    ticket -= item.weight;
    if (ticket <= 0) {
      return item;
    }
  }

  return items[items.length - 1] ?? null;
}

function pickOne(lines: string[]): string | null {
  if (lines.length === 0) {
    return null;
  }
  const index = Math.floor(Math.random() * lines.length);
  return lines[index] ?? null;
}
