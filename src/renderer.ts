import { getTile } from "./map";
import type { GameState, Tile, Vec2 } from "./types";

const TILE_SIZE = 24;
const BASE_BG = "#0d1b1e";

export class CanvasRenderer {
  readonly canvas: HTMLCanvasElement;
  private readonly ctx: CanvasRenderingContext2D;

  constructor(levelWidth: number, levelHeight: number) {
    this.canvas = document.createElement("canvas");
    this.canvas.width = levelWidth * TILE_SIZE;
    this.canvas.height = levelHeight * TILE_SIZE;
    this.canvas.className = "game-canvas";

    const context = this.canvas.getContext("2d");
    if (!context) {
      throw new Error("Canvas 2D context unavailable");
    }

    this.ctx = context;
    this.ctx.imageSmoothingEnabled = false;
    this.ctx.textAlign = "center";
    this.ctx.textBaseline = "middle";
    this.ctx.font = "18px 'IBM Plex Mono', monospace";
  }

  render(state: GameState): void {
    const ctx = this.ctx;

    ctx.fillStyle = BASE_BG;
    ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

    for (let y = 0; y < state.level.height; y += 1) {
      for (let x = 0; x < state.level.width; x += 1) {
        const position = { x, y };
        const tile = getTile(state.level, position);
        this.drawTile(position, tile);
      }
    }

    for (const groundItem of state.loot) {
      this.drawEntity(groundItem.position, groundItem.item.glyph, groundItem.item.color);
    }

    for (const enemy of state.enemies) {
      this.drawEntity(enemy.position, enemy.glyph, enemy.color);
    }

    this.drawEntity(state.player.position, state.player.glyph, state.player.color);

    if (state.status === "dead") {
      this.drawOverlay("Run Ended - Press R to Restart");
    }
  }

  private drawTile(position: Vec2, tile: Tile): void {
    const x = position.x * TILE_SIZE;
    const y = position.y * TILE_SIZE;

    const palette = tilePalette(tile.type);
    this.ctx.fillStyle = palette.bg;
    this.ctx.fillRect(x, y, TILE_SIZE, TILE_SIZE);

    this.ctx.fillStyle = palette.fg;
    this.ctx.fillText(palette.glyph, x + TILE_SIZE / 2, y + TILE_SIZE / 2 + 1);
  }

  private drawEntity(position: Vec2, glyph: string, color: string): void {
    const x = position.x * TILE_SIZE;
    const y = position.y * TILE_SIZE;
    this.ctx.fillStyle = color;
    this.ctx.fillText(glyph, x + TILE_SIZE / 2, y + TILE_SIZE / 2 + 1);
  }

  private drawOverlay(text: string): void {
    this.ctx.fillStyle = "rgba(0, 0, 0, 0.6)";
    this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

    this.ctx.fillStyle = "#ffca3a";
    this.ctx.font = "28px 'Bebas Neue', sans-serif";
    this.ctx.fillText(text, this.canvas.width / 2, this.canvas.height / 2);
    this.ctx.font = "18px 'IBM Plex Mono', monospace";
  }
}

function tilePalette(type: Tile["type"]): {
  bg: string;
  fg: string;
  glyph: string;
} {
  switch (type) {
    case "wall":
      return { bg: "#132a2f", fg: "#24454d", glyph: "#" };
    case "floor":
      return { bg: "#102026", fg: "#1e3d45", glyph: "." };
    case "stairs":
      return { bg: "#16303a", fg: "#ffca3a", glyph: ">" };
  }
}
