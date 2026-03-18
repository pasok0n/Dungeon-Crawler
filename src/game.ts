import { decideEnemyIntent, positionKey } from "./ai";
import {
  COMBAT_LINES,
  ENEMY_CHASE_RANGE,
  ENEMY_INTENT_LOG_CHANCE,
  ENEMY_MOVE_CHANCE,
  INVENTORY_CAPACITY,
} from "./data";
import { resolvePlayerMove } from "./collision";
import { resolveBumpCombat } from "./combat";
import { createEnemy, createPlayer } from "./entities";
import { InputController } from "./input";
import { pickupLine } from "./loot";
import { generateLevel, randomFloorCell } from "./map";
import { CanvasRenderer } from "./renderer";
import type {
  Enemy,
  GameState,
  GearSlot,
  GroundItem,
  Inventory,
  Item,
  Level,
  UiAction,
  Vec2,
} from "./types";
import { UiLayer } from "./ui";

export class GameEngine {
  private readonly renderer: CanvasRenderer;
  private readonly ui: UiLayer;
  private readonly input = new InputController();
  private state: GameState;
  private rafId: number | null = null;

  constructor(
    canvasContainer: HTMLElement,
    sidePanelContainer: HTMLElement,
    inventoryContainer: HTMLElement,
  ) {
    this.state = this.buildFreshState();

    this.renderer = new CanvasRenderer(this.state.level.width, this.state.level.height);
    canvasContainer.append(this.renderer.canvas);
    this.ui = new UiLayer(sidePanelContainer, inventoryContainer, (action) => {
      this.handleUiAction(action);
    });

    window.addEventListener("keydown", (event) => {
      if (event.key === "r" || event.key === "R") {
        if (this.state.status === "dead") {
          this.restart();
        }
      }
    });
  }

  start(): void {
    const loop = () => {
      this.update();
      this.renderer.render(this.state);
      this.ui.render(this.state);
      this.rafId = window.requestAnimationFrame(loop);
    };

    loop();
  }

  stop(): void {
    if (this.rafId !== null) {
      window.cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
  }

  private restart(): void {
    this.state = this.buildFreshState();
    this.state.log = [{ turn: 0, text: "A fresh run begins." }];
  }

  private update(): void {
    if (this.state.status === "dead") {
      return;
    }

    const direction = this.input.consumeDirection();
    if (!direction) {
      return;
    }

    const move = resolvePlayerMove(this.state, direction);

    switch (move.kind) {
      case "blocked": {
        this.state.turn += 1;
        this.pushLog("You bump into unresolved architecture.");
        break;
      }
      case "moved": {
        this.state.turn += 1;
        this.state.player.position = move.position;
        this.collectLootAtPlayerPosition();
        this.tryDescend();
        this.runEnemyTurn();
        break;
      }
      case "enemy": {
        this.state.turn += 1;
        const result = resolveBumpCombat(this.state.player, move.enemy, this.state.floor);
        for (const event of result.events) {
          this.pushLog(event);
        }

        if (result.enemyDefeated) {
          this.dropLoot(result.droppedItem, move.enemy.position);
          this.state.enemies = this.state.enemies.filter((item) => item.id !== move.enemy.id);
        }

        if (result.playerDefeated) {
          this.state.status = "dead";
          this.pushLog("Your pager goes off forever. Run ended.");
          return;
        }

        this.runEnemyTurn();
        break;
      }
    }
  }

  private runEnemyTurn(): void {
    const enemyIds = this.state.enemies.map((enemy) => enemy.id);

    for (const enemyId of enemyIds) {
      if (this.state.status === "dead") {
        return;
      }

      const enemy = this.findEnemy(enemyId);
      if (!enemy) {
        continue;
      }

      const occupiedByEnemies = new Set(
        this.state.enemies
          .filter((other) => other.id !== enemy.id)
          .map((other) => positionKey(other.position)),
      );

      const intent = decideEnemyIntent({
        enemy,
        level: this.state.level,
        playerPosition: this.state.player.position,
        occupiedByEnemies,
        moveChance: ENEMY_MOVE_CHANCE,
        chaseRange: ENEMY_CHASE_RANGE,
      });

      if (intent.kind === "idle") {
        if (intent.mode === "blocked" && this.shouldLogIntent()) {
          this.pushLog(`${enemy.name} paces in place, boxed in by technical debt.`);
        }
        continue;
      }

      const collidesPlayer =
        intent.next.x === this.state.player.position.x &&
        intent.next.y === this.state.player.position.y;

      if (collidesPlayer) {
        this.pushLog(
          `${enemy.name} ${intent.mode === "chase" ? "charges" : "wanders into"} melee.`,
        );
        const result = resolveBumpCombat(this.state.player, enemy, this.state.floor);
        for (const event of result.events) {
          this.pushLog(event);
        }

        if (result.enemyDefeated) {
          this.dropLoot(result.droppedItem, enemy.position);
          this.removeEnemy(enemy.id);
        }

        if (result.playerDefeated) {
          this.state.status = "dead";
          this.pushLog("Your pager goes off forever. Run ended.");
          return;
        }

        continue;
      }

      enemy.position = intent.next;
      if (intent.mode === "chase" && this.shouldLogIntent()) {
        this.pushLog(`${enemy.name} closes in.`);
      }
      if (intent.mode === "wander" && this.shouldLogIntent()) {
        this.pushLog(`${enemy.name} shuffles through the codebase.`);
      }
    }
  }

  private tryDescend(): void {
    const onStairs =
      this.state.player.position.x === this.state.level.stairs.x &&
      this.state.player.position.y === this.state.level.stairs.y;

    if (!onStairs) {
      return;
    }

    const nextFloor = this.state.floor + 1;
    const level = generateLevel();
    this.state.floor = nextFloor;
    this.state.level = level;
    this.state.player.position = { ...level.spawn };
    this.state.enemies = this.spawnEnemies(level, level.spawn, nextFloor);
    this.state.loot = [];
    this.pushLog(`You descend to floor ${nextFloor}. ${pick(COMBAT_LINES.floorStart)}`);
  }

  private handleUiAction(action: UiAction): void {
    if (this.state.status === "dead") {
      return;
    }

    switch (action.kind) {
      case "equip": {
        this.equipItemFromInventory(action.slotIndex);
        return;
      }
      case "unequip": {
        this.unequipIntoInventory(action.gearSlot);
        return;
      }
      case "use-potion": {
        this.usePotionFromInventory(action.slotIndex);
        return;
      }
    }
  }

  private dropLoot(item: GroundItem["item"] | null, position: Vec2): void {
    if (!item) {
      return;
    }

    const occupied = this.state.loot.some(
      (entry) => entry.position.x === position.x && entry.position.y === position.y,
    );
    if (occupied) {
      return;
    }

    this.state.loot.push({
      item,
      position: { ...position },
    });
    this.pushLog(`${item.name} drops on the floor.`);
  }

  private collectLootAtPlayerPosition(): void {
    const index = this.state.loot.findIndex(
      (entry) =>
        entry.position.x === this.state.player.position.x &&
        entry.position.y === this.state.player.position.y,
    );

    if (index < 0) {
      return;
    }

    const pickup = this.state.loot[index];
    if (!pickup) {
      return;
    }

    const wasAdded = this.addItemToInventory(pickup.item);
    if (!wasAdded) {
      this.pushLog("Inventory full. Loot stays on the ground.");
      return;
    }

    this.state.loot.splice(index, 1);
    this.state.inventory.credits += pickup.item.value;
    this.pushLog(pickupLine(pickup.item));
  }

  private equipItemFromInventory(slotIndex: number): void {
    const item = this.state.inventory.slots[slotIndex];
    if (!item) {
      return;
    }

    if (item.kind !== "gear" || !item.slot) {
      this.pushLog("That item cannot be equipped.");
      return;
    }

    const equippedItem = this.state.inventory.equipped[item.slot];
    this.state.inventory.equipped[item.slot] = item;
    this.state.inventory.slots[slotIndex] = equippedItem;
    this.recalculatePlayerStats();
    this.pushLog(`Equipped ${item.name} in ${item.slot}.`);
  }

  private unequipIntoInventory(gearSlot: GearSlot): void {
    const equippedItem = this.state.inventory.equipped[gearSlot];
    if (!equippedItem) {
      return;
    }

    const freeSlot = this.findFirstFreeInventorySlot();
    if (freeSlot < 0) {
      this.pushLog("No free inventory slot to unequip.");
      return;
    }

    this.state.inventory.equipped[gearSlot] = null;
    this.state.inventory.slots[freeSlot] = equippedItem;
    this.recalculatePlayerStats();
    this.pushLog(`Unequipped ${equippedItem.name}.`);
  }

  private usePotionFromInventory(slotIndex: number): void {
    const item = this.state.inventory.slots[slotIndex];
    if (!item) {
      return;
    }

    if (item.kind !== "potion") {
      this.pushLog("That item is not a potion.");
      return;
    }

    const healAmount = item.healAmount ?? 0;
    if (healAmount <= 0) {
      this.pushLog("This potion has gone stale.");
      return;
    }

    if (this.state.player.hp >= this.state.player.maxHp) {
      this.pushLog("HP is already full.");
      return;
    }

    const healed = Math.min(healAmount, this.state.player.maxHp - this.state.player.hp);
    this.state.player.hp += healed;
    this.state.inventory.slots[slotIndex] = null;
    this.state.turn += 1;
    this.pushLog(`You drink ${item.name} and recover ${healed} HP.`);
    this.runEnemyTurn();
  }

  private findFirstFreeInventorySlot(): number {
    return this.state.inventory.slots.findIndex((item) => item === null);
  }

  private addItemToInventory(item: Item): boolean {
    const index = this.findFirstFreeInventorySlot();
    if (index < 0) {
      return false;
    }

    this.state.inventory.slots[index] = item;
    return true;
  }

  private recalculatePlayerStats(): void {
    const oldMaxHp = this.state.player.maxHp;

    let damageBonus = 0;
    let healthBonus = 0;

    const equippedItems = Object.values(this.state.inventory.equipped);
    for (const item of equippedItems) {
      if (!item) {
        continue;
      }
      damageBonus += item.damageBonus ?? 0;
      healthBonus += item.healthBonus ?? 0;
    }

    this.state.player.damage = this.state.baseStats.damage + damageBonus;
    this.state.player.maxHp = this.state.baseStats.maxHp + healthBonus;

    if (this.state.player.maxHp > oldMaxHp) {
      this.state.player.hp += this.state.player.maxHp - oldMaxHp;
    }
    this.state.player.hp = Math.min(this.state.player.hp, this.state.player.maxHp);
  }

  private buildFreshState(): GameState {
    const level = generateLevel();
    const player = createPlayer(level.spawn);
    const inventory = createInventory();

    return {
      floor: 1,
      turn: 0,
      level,
      baseStats: {
        damage: player.damage,
        maxHp: player.maxHp,
      },
      player,
      enemies: this.spawnEnemies(level, level.spawn, 1),
      loot: [],
      inventory,
      log: [{ turn: 0, text: pick(COMBAT_LINES.floorStart) }],
      status: "playing",
    };
  }

  private findEnemy(enemyId: string): Enemy | undefined {
    return this.state.enemies.find((enemy) => enemy.id === enemyId);
  }

  private removeEnemy(enemyId: string): void {
    this.state.enemies = this.state.enemies.filter((enemy) => enemy.id !== enemyId);
  }

  private shouldLogIntent(): boolean {
    return Math.random() < ENEMY_INTENT_LOG_CHANCE;
  }

  private spawnEnemies(level: Level, playerPos: Vec2, floor: number): Enemy[] {
    const count = Math.min(4 + floor, 14);
    const enemies: Enemy[] = [];
    const blocked: Vec2[] = [playerPos];

    for (let i = 0; i < count; i += 1) {
      const position = randomFloorCell(level, blocked);
      blocked.push(position);
      enemies.push(createEnemy(position, floor));
    }

    return enemies;
  }

  private pushLog(text: string): void {
    this.state.log.push({ turn: this.state.turn, text });
    if (this.state.log.length > 60) {
      this.state.log.splice(0, this.state.log.length - 60);
    }
  }
}

function createInventory(): Inventory {
  const slots: Array<Item | null> = Array.from({ length: INVENTORY_CAPACITY }, () => null);
  const starterPotions: Item[] = [
    {
      id: "starter-potion-1",
      kind: "potion",
      name: "Emergency Patch",
      glyph: "!",
      color: "#95d96b",
      value: 0,
      healAmount: 8,
    },
    {
      id: "starter-potion-2",
      kind: "potion",
      name: "Rollback Elixir",
      glyph: "!",
      color: "#7bdff2",
      value: 0,
      healAmount: 10,
    },
  ];

  starterPotions.forEach((item, index) => {
    slots[index] = item;
  });

  return {
    credits: 0,
    capacity: INVENTORY_CAPACITY,
    slots,
    equipped: {
      weapon: null,
      armor: null,
      trinket: null,
    },
  };
}

function pick(lines: string[]): string {
  const index = Math.floor(Math.random() * lines.length);
  return lines[index] ?? lines[0] ?? "";
}
