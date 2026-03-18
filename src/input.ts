import type { Direction } from "./types";

const KEY_TO_DIRECTION: Record<string, Direction> = {
  ArrowUp: "up",
  ArrowDown: "down",
  ArrowLeft: "left",
  ArrowRight: "right",
  w: "up",
  a: "left",
  s: "down",
  d: "right",
  W: "up",
  A: "left",
  S: "down",
  D: "right",
};

export class InputController {
  private queuedDirection: Direction | null = null;

  constructor() {
    window.addEventListener("keydown", (event) => {
      const direction = KEY_TO_DIRECTION[event.key];
      if (!direction) {
        return;
      }

      event.preventDefault();
      this.queuedDirection = direction;
    });
  }

  consumeDirection(): Direction | null {
    const direction = this.queuedDirection;
    this.queuedDirection = null;
    return direction;
  }
}
