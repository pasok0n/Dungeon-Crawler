import { MAP_HEIGHT, MAP_WIDTH, ROOM_COUNT, ROOM_MAX, ROOM_MIN } from "./data";
import type { Level, Tile, Vec2 } from "./types";

interface Room {
  x: number;
  y: number;
  w: number;
  h: number;
}

export function generateLevel(): Level {
  const width = MAP_WIDTH;
  const height = MAP_HEIGHT;
  const tiles: Tile[] = Array.from({ length: width * height }, () => ({
    type: "wall",
  }));

  const rooms: Room[] = [];

  for (let i = 0; i < ROOM_COUNT; i += 1) {
    const w = randomInt(ROOM_MIN, ROOM_MAX);
    const h = randomInt(ROOM_MIN, ROOM_MAX);
    const x = randomInt(1, width - w - 2);
    const y = randomInt(1, height - h - 2);

    const room: Room = { x, y, w, h };
    carveRoom(tiles, width, room);

    const previous = rooms[rooms.length - 1];
    if (previous) {
      const a = roomCenter(previous);
      const b = roomCenter(room);
      carveCorridor(tiles, width, a, b);
    }

    rooms.push(room);
  }

  if (rooms.length < 2) {
    throw new Error("Level generator failed to create enough rooms");
  }

  const spawn = roomCenter(rooms[0]);
  const stairs = roomCenter(rooms[rooms.length - 1]);
  setTile(tiles, width, stairs, "stairs");

  return {
    width,
    height,
    tiles,
    spawn,
    stairs,
  };
}

export function tileIndex(level: Level, position: Vec2): number {
  return position.y * level.width + position.x;
}

export function isInside(level: Level, position: Vec2): boolean {
  return (
    position.x >= 0 && position.x < level.width && position.y >= 0 && position.y < level.height
  );
}

export function isWalkable(level: Level, position: Vec2): boolean {
  if (!isInside(level, position)) {
    return false;
  }
  const tile = level.tiles[tileIndex(level, position)];
  return tile?.type !== "wall";
}

export function getTile(level: Level, position: Vec2): Tile {
  return level.tiles[tileIndex(level, position)] ?? { type: "wall" };
}

function carveRoom(tiles: Tile[], width: number, room: Room): void {
  for (let y = room.y; y < room.y + room.h; y += 1) {
    for (let x = room.x; x < room.x + room.w; x += 1) {
      setTile(tiles, width, { x, y }, "floor");
    }
  }
}

function carveCorridor(tiles: Tile[], width: number, a: Vec2, b: Vec2): void {
  let x = a.x;
  let y = a.y;

  while (x !== b.x) {
    setTile(tiles, width, { x, y }, "floor");
    x += Math.sign(b.x - x);
  }

  while (y !== b.y) {
    setTile(tiles, width, { x, y }, "floor");
    y += Math.sign(b.y - y);
  }

  setTile(tiles, width, { x, y }, "floor");
}

function setTile(tiles: Tile[], width: number, position: Vec2, type: Tile["type"]): void {
  const index = position.y * width + position.x;
  if (index >= 0 && index < tiles.length) {
    tiles[index] = { type };
  }
}

function roomCenter(room: Room): Vec2 {
  return {
    x: Math.floor(room.x + room.w / 2),
    y: Math.floor(room.y + room.h / 2),
  };
}

function randomInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

export function randomFloorCell(level: Level, blocked: Vec2[]): Vec2 {
  for (let attempts = 0; attempts < 2000; attempts += 1) {
    const position: Vec2 = {
      x: randomInt(1, level.width - 2),
      y: randomInt(1, level.height - 2),
    };

    if (!isWalkable(level, position)) {
      continue;
    }

    const occupied = blocked.some((item) => item.x === position.x && item.y === position.y);
    if (!occupied) {
      return position;
    }
  }

  return { ...level.spawn };
}
