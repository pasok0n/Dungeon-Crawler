import { isWalkable } from "./map";
import type { Direction, Enemy, GameState, Vec2 } from "./types";

export type MoveResolution =
  | { kind: "blocked" }
  | { kind: "moved"; position: Vec2 }
  | { kind: "enemy"; enemy: Enemy; position: Vec2 };

export function directionDelta(direction: Direction): Vec2 {
  switch (direction) {
    case "up":
      return { x: 0, y: -1 };
    case "down":
      return { x: 0, y: 1 };
    case "left":
      return { x: -1, y: 0 };
    case "right":
      return { x: 1, y: 0 };
  }
}

export function resolvePlayerMove(state: GameState, direction: Direction): MoveResolution {
  const delta = directionDelta(direction);
  const next = {
    x: state.player.position.x + delta.x,
    y: state.player.position.y + delta.y,
  };

  if (!isWalkable(state.level, next)) {
    return { kind: "blocked" };
  }

  const enemy = state.enemies.find(
    (item) => item.position.x === next.x && item.position.y === next.y,
  );

  if (enemy) {
    return { kind: "enemy", enemy, position: next };
  }

  return { kind: "moved", position: next };
}

export function isOccupied(position: Vec2, occupied: Vec2[]): boolean {
  return occupied.some((item) => item.x === position.x && item.y === position.y);
}
