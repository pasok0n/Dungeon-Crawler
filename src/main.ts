import "./style.css";
import { GameEngine } from "./game";

const app = document.querySelector<HTMLDivElement>("#app");
if (!app) {
  throw new Error("Missing #app root");
}

app.innerHTML = `
  <div class="layout">
    <div id="left-column">
      <section id="canvas-panel"></section>
      <section id="inventory-panel"></section>
    </div>
    <aside id="ui-panel"></aside>
  </div>
`;

const canvasPanel = document.getElementById("canvas-panel");
const uiPanel = document.getElementById("ui-panel");
const inventoryPanel = document.getElementById("inventory-panel");

if (
  !(canvasPanel instanceof HTMLElement) ||
  !(uiPanel instanceof HTMLElement) ||
  !(inventoryPanel instanceof HTMLElement)
) {
  throw new Error("Failed to mount game panels");
}

const game = new GameEngine(canvasPanel, uiPanel, inventoryPanel);
game.start();
