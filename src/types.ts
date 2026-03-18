export type TileType = "wall" | "floor" | "stairs";

export type Direction = "up" | "down" | "left" | "right";

export type ItemKind = "gear" | "potion" | "junk";

export type GearSlot = "weapon" | "armor" | "trinket";

export interface Vec2 {
  x: number;
  y: number;
}

export interface Tile {
  type: TileType;
}

export interface BaseEntity {
  id: string;
  name: string;
  glyph: string;
  color: string;
  position: Vec2;
  hp: number;
  maxHp: number;
  damage: number;
}

export interface Player extends BaseEntity {
  kind: "player";
}

export interface Enemy extends BaseEntity {
  kind: "enemy";
}

export interface EnemyTemplate {
  name: string;
  glyph: string;
  color: string;
  maxHp: number;
  damage: number;
}

export interface LootTemplate {
  kind: ItemKind;
  name: string;
  glyph: string;
  color: string;
  weight: number;
  dropChance: number;
  baseValue: number;
  slot?: GearSlot;
  damageBonus?: number;
  healthBonus?: number;
  healAmount?: number;
}

export interface Item {
  id: string;
  kind: ItemKind;
  name: string;
  glyph: string;
  color: string;
  value: number;
  gearTier?: number;
  slot?: GearSlot;
  damageBonus?: number;
  healthBonus?: number;
  healAmount?: number;
}

export interface GroundItem {
  item: Item;
  position: Vec2;
}

export interface Inventory {
  credits: number;
  capacity: number;
  slots: Array<Item | null>;
  equipped: Record<GearSlot, Item | null>;
}

export interface PlayerBaseStats {
  damage: number;
  maxHp: number;
}

export type InventoryAction =
  | { kind: "equip"; slotIndex: number }
  | { kind: "use-potion"; slotIndex: number }
  | { kind: "unequip"; gearSlot: GearSlot };

export type UiAction = InventoryAction;

export interface GearBonuses {
  damageBonus: number;
  healthBonus: number;
}

export interface Level {
  width: number;
  height: number;
  tiles: Tile[];
  stairs: Vec2;
  spawn: Vec2;
}

export interface CombatLogEntry {
  turn: number;
  text: string;
}

export interface GameState {
  floor: number;
  turn: number;
  level: Level;
  baseStats: PlayerBaseStats;
  player: Player;
  enemies: Enemy[];
  loot: GroundItem[];
  inventory: Inventory;
  log: CombatLogEntry[];
  status: "playing" | "dead";
}
