import { isWalkable } from "./map";
import type { Enemy, Level, Vec2 } from "./types";

const CARDINALS: Vec2[] = [
  { x: 1, y: 0 },
  { x: -1, y: 0 },
  { x: 0, y: 1 },
  { x: 0, y: -1 },
];

export type EnemyIntent =
  | { kind: "idle"; mode: "hesitate" | "blocked" }
  | { kind: "step"; mode: "chase" | "wander"; next: Vec2 };

interface DecideEnemyIntentParams {
  enemy: Enemy;
  level: Level;
  playerPosition: Vec2;
  occupiedByEnemies: Set<string>;
  moveChance: number;
  chaseRange: number;
}

export function decideEnemyIntent(params: DecideEnemyIntentParams): EnemyIntent {
  const { enemy, level, playerPosition, occupiedByEnemies, moveChance, chaseRange } = params;

  const inRange = manhattan(enemy.position, playerPosition) <= chaseRange;

  if (inRange) {
    const chaseStep = bestChaseStep(enemy.position, playerPosition, level, occupiedByEnemies);
    if (chaseStep) {
      return {
        kind: "step",
        mode: "chase",
        next: chaseStep,
      };
    }
  }

  if (Math.random() > moveChance) {
    return {
      kind: "idle",
      mode: "hesitate",
    };
  }

  const wanderStep = randomWanderStep(enemy.position, level, occupiedByEnemies);
  if (wanderStep) {
    return {
      kind: "step",
      mode: "wander",
      next: wanderStep,
    };
  }

  return {
    kind: "idle",
    mode: "blocked",
  };
}

function bestChaseStep(
  from: Vec2,
  target: Vec2,
  level: Level,
  occupiedByEnemies: Set<string>,
): Vec2 | null {
  const steps = CARDINALS.map((delta) => ({
    x: from.x + delta.x,
    y: from.y + delta.y,
  }));

  steps.sort((a, b) => manhattan(a, target) - manhattan(b, target));

  for (const step of steps) {
    if (!isWalkable(level, step)) {
      continue;
    }

    const isEnemyOccupied = occupiedByEnemies.has(positionKey(step));
    if (!isEnemyOccupied) {
      return step;
    }
  }

  return null;
}

function randomWanderStep(from: Vec2, level: Level, occupiedByEnemies: Set<string>): Vec2 | null {
  const steps = shuffled(
    CARDINALS.map((delta) => ({
      x: from.x + delta.x,
      y: from.y + delta.y,
    })),
  );

  for (const step of steps) {
    if (!isWalkable(level, step)) {
      continue;
    }

    if (!occupiedByEnemies.has(positionKey(step))) {
      return step;
    }
  }

  return null;
}

function shuffled<T>(items: T[]): T[] {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    const current = result[i];
    result[i] = result[j] as T;
    result[j] = current as T;
  }
  return result;
}

function manhattan(a: Vec2, b: Vec2): number {
  return Math.abs(a.x - b.x) + Math.abs(a.y - b.y);
}

export function positionKey(position: Vec2): string {
  return `${position.x},${position.y}`;
}
