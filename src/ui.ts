import type { GameState, GearSlot, UiAction } from "./types";

export class UiLayer {
  private readonly onAction: (action: UiAction) => void;
  private readonly floorEl: HTMLSpanElement;
  private readonly hpEl: HTMLSpanElement;
  private readonly damageEl: HTMLSpanElement;
  private readonly enemiesEl: HTMLSpanElement;
  private readonly creditsEl: HTMLSpanElement;
  private readonly bagEl: HTMLSpanElement;
  private readonly statusEl: HTMLParagraphElement;
  private readonly equippedEl: HTMLDivElement;
  private readonly inventoryListEl: HTMLUListElement;
  private readonly logEl: HTMLUListElement;

  constructor(
    sideContainer: HTMLElement,
    inventoryContainer: HTMLElement,
    onAction: (action: UiAction) => void,
  ) {
    this.onAction = onAction;

    sideContainer.innerHTML = `
      <section class="hud">
        <h1>Dungeon Crawler</h1>
        <p class="sub">Open-source horrors below.</p>
        <div class="stats">
          <p><span>Floor</span><strong id="floor-value">1</strong></p>
          <p><span>HP</span><strong id="hp-value">0/0</strong></p>
          <p><span>Damage</span><strong id="damage-value">0</strong></p>
          <p><span>Enemies</span><strong id="enemy-value">0</strong></p>
          <p><span>Credits</span><strong id="credits-value">0</strong></p>
          <p><span>Bag</span><strong id="bag-value">0/0</strong></p>
        </div>
        <p class="status" id="status-text">Explore carefully.</p>
        <p class="controls">Move: WASD or Arrows | Inventory panel is below | Descend on ></p>
      </section>
      <section class="log">
        <h2>Console of Regret</h2>
        <ul id="log-list"></ul>
      </section>
    `;

    inventoryContainer.innerHTML = `
      <section class="inventory-panel">
        <div class="inventory-split">
          <section class="inventory-col">
            <h2>Equipped Gear</h2>
            <div id="equipped-list" class="equipped-list"></div>
          </section>
          <section class="inventory-col">
            <h2>Inventory Slots</h2>
            <ul id="inventory-list" class="inventory-list"></ul>
          </section>
        </div>
      </section>
    `;

    this.floorEl = queryById<HTMLSpanElement>("floor-value");
    this.hpEl = queryById<HTMLSpanElement>("hp-value");
    this.damageEl = queryById<HTMLSpanElement>("damage-value");
    this.enemiesEl = queryById<HTMLSpanElement>("enemy-value");
    this.creditsEl = queryById<HTMLSpanElement>("credits-value");
    this.bagEl = queryById<HTMLSpanElement>("bag-value");
    this.statusEl = queryById<HTMLParagraphElement>("status-text");
    this.equippedEl = queryById<HTMLDivElement>("equipped-list");
    this.inventoryListEl = queryById<HTMLUListElement>("inventory-list");
    this.logEl = queryById<HTMLUListElement>("log-list");

    inventoryContainer.addEventListener("pointerdown", (event) => {
      const eventTarget = event.target;
      let button: Element | null = null;

      if (eventTarget instanceof HTMLElement) {
        button = eventTarget.closest("button[data-action]");
      } else if (eventTarget instanceof Node) {
        button = eventTarget.parentElement?.closest("button[data-action]") ?? null;
      }

      if (!(button instanceof HTMLButtonElement)) {
        return;
      }

      event.preventDefault();

      const action = button.dataset.action;
      if (action === "equip" || action === "use-potion") {
        const slotIndexRaw = button.dataset.slotIndex;
        if (!slotIndexRaw) {
          return;
        }
        const slotIndex = Number(slotIndexRaw);
        if (!Number.isInteger(slotIndex)) {
          return;
        }
        this.onAction({ kind: action, slotIndex });
        return;
      }

      if (action === "unequip") {
        const gearSlot = button.dataset.gearSlot;
        if (gearSlot !== "weapon" && gearSlot !== "armor" && gearSlot !== "trinket") {
          return;
        }
        this.onAction({ kind: "unequip", gearSlot });
      }
    });
  }

  render(state: GameState): void {
    this.floorEl.textContent = String(state.floor);
    this.hpEl.textContent = `${Math.max(0, state.player.hp)}/${state.player.maxHp}`;
    this.damageEl.textContent = String(state.player.damage);
    this.enemiesEl.textContent = String(state.enemies.length);
    this.creditsEl.textContent = String(state.inventory.credits);

    const bagUsed = state.inventory.slots.filter((item) => item !== null).length;
    this.bagEl.textContent = `${bagUsed}/${state.inventory.capacity}`;

    this.renderEquipped(state);
    this.renderInventorySlots(state);

    if (state.status === "dead") {
      this.statusEl.textContent = "You were merged into production. Press R to restart.";
    } else if (
      state.player.position.x === state.level.stairs.x &&
      state.player.position.y === state.level.stairs.y
    ) {
      this.statusEl.textContent = "You found the stairs. Keep moving to descend.";
    } else {
      this.statusEl.textContent = "Explore carefully.";
    }

    this.logEl.innerHTML = "";
    const entries = state.log.slice(-8).reverse();
    for (const entry of entries) {
      const item = document.createElement("li");
      item.textContent = `[T${entry.turn}] ${entry.text}`;
      this.logEl.append(item);
    }
  }

  private renderEquipped(state: GameState): void {
    this.equippedEl.innerHTML = "";
    const slots: GearSlot[] = ["weapon", "armor", "trinket"];

    for (const slot of slots) {
      const item = state.inventory.equipped[slot];
      const row = document.createElement("div");
      row.className = "equip-row";

      const title = document.createElement("p");
      title.className = "equip-title";
      title.textContent = `${slot}: ${item ? `${item.glyph} ${item.name}` : "(empty)"}`;

      const meta = document.createElement("p");
      meta.className = "equip-meta";
      meta.textContent = item
        ? renderGearMeta(item.gearTier, item.damageBonus, item.healthBonus)
        : "No bonus";

      row.append(title, meta);

      if (item) {
        const button = document.createElement("button");
        button.type = "button";
        button.className = "inventory-action";
        button.dataset.action = "unequip";
        button.dataset.gearSlot = slot;
        button.textContent = "Unequip";
        row.append(button);
      }

      this.equippedEl.append(row);
    }
  }

  private renderInventorySlots(state: GameState): void {
    this.inventoryListEl.innerHTML = "";

    state.inventory.slots.forEach((item, slotIndex) => {
      const row = document.createElement("li");
      row.className = "inventory-slot";

      const text = document.createElement("div");
      text.className = "inventory-slot-text";

      if (!item) {
        text.textContent = `Slot ${slotIndex + 1}: (empty)`;
        row.append(text);
        this.inventoryListEl.append(row);
        return;
      }

      const title = document.createElement("p");
      title.className = "slot-title";
      title.textContent = `${item.glyph} ${item.name}`;

      const meta = document.createElement("p");
      meta.className = "slot-meta";
      if (item.kind === "gear") {
        meta.textContent = `${item.slot ?? "gear"} ${renderGearMeta(item.gearTier, item.damageBonus, item.healthBonus)}`;
      } else if (item.kind === "potion") {
        meta.textContent = `Heals ${item.healAmount ?? 0} HP`;
      } else {
        meta.textContent = "No direct effect";
      }

      text.append(title, meta);
      row.append(text);

      if (item.kind === "gear") {
        const button = document.createElement("button");
        button.type = "button";
        button.className = "inventory-action";
        button.dataset.action = "equip";
        button.dataset.slotIndex = String(slotIndex);
        button.textContent = "Equip";
        row.append(button);
      } else if (item.kind === "potion") {
        const button = document.createElement("button");
        button.type = "button";
        button.className = "inventory-action";
        button.dataset.action = "use-potion";
        button.dataset.slotIndex = String(slotIndex);
        button.textContent = "Drink";
        row.append(button);
      }

      this.inventoryListEl.append(row);
    });
  }
}

function renderGearMeta(gearTier?: number, damageBonus?: number, healthBonus?: number): string {
  const bits: string[] = [];
  bits.push(`Tier +${gearTier ?? 0}`);
  if (damageBonus && damageBonus > 0) {
    bits.push(`+${damageBonus} dmg`);
  }
  if (healthBonus && healthBonus > 0) {
    bits.push(`+${healthBonus} hp`);
  }
  return bits.length > 0 ? bits.join(" ") : "No bonus";
}

function queryById<T extends HTMLElement>(id: string): T {
  const element = document.getElementById(id);
  if (!(element instanceof HTMLElement)) {
    throw new Error(`Missing UI element: ${id}`);
  }
  return element as T;
}
