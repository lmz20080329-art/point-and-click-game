// Input only: mouse hover and clicks, and the keyboard. Clicking a hotspot
// answers at once; hovering one turns the cursor into a pointer and shows its
// label. The renderer owns the canvas transform, this file only asks it.
import { HOTSPOTS, STRIP } from './config.js';
import { clickHotspot, clickInventory, hotspotAt, resetWorld, SCREEN_PLAY, SCREEN_TITLE, SCREEN_WIN } from './world.js';

export const ACTION_CONFIRM = 1;

/** Wire the canvas and the keyboard to the world; `onChange` announces for screen readers. */
export function createInput(canvas, renderer, world, onChange) {
  let actions = 0;

  function announce(message) {
    onChange(message);
  }

  function slotAt(x, y) {
    const strip = STRIP;
    if (y < strip.y || y > strip.y + strip.h) return -1;
    const startX = strip.x + 96;
    for (let index = 0; index < world.inventory.items.length; index += 1) {
      const sx = startX + index * (strip.slot + strip.gap);
      if (x >= sx && x <= sx + strip.slot) return index;
    }
    return -1;
  }

  function activateHotspot(spot) {
    clickHotspot(world, spot.id);
    announce(`${spot.label}. ${world.dialogue.speaker}: ${world.dialogue.text}`);
  }

  function beginGame() {
    world.screen = SCREEN_PLAY;
    announce(`Playing. ${world.dialogue.text}`);
  }

  canvas.addEventListener('mousemove', (event) => {
    const point = renderer.toLogical(event.clientX, event.clientY);
    const spot = world.screen === SCREEN_PLAY ? hotspotAt(point.x, point.y) : null;
    world.hover = spot ? spot.id : null;
    const slot = world.screen === SCREEN_PLAY ? slotAt(point.x, point.y) : -1;
    canvas.style.cursor = spot || slot >= 0 ? 'pointer' : 'default';
  });

  canvas.addEventListener('mouseleave', () => {
    world.hover = null;
    canvas.style.cursor = 'default';
  });

  canvas.addEventListener('click', (event) => {
    const point = renderer.toLogical(event.clientX, event.clientY);
    if (world.screen === SCREEN_TITLE) {
      beginGame();
      return;
    }
    if (world.screen === SCREEN_WIN) {
      resetWorld(world);
      announce('A new night. Momo is ready to bake again.');
      return;
    }
    const slot = slotAt(point.x, point.y);
    if (slot >= 0) {
      const selected = clickInventory(world, slot);
      announce(selected ? `Holding the ${selected}.` : 'Hands empty.');
      return;
    }
    const spot = hotspotAt(point.x, point.y);
    if (spot) activateHotspot(spot);
  });

  window.addEventListener('keydown', (event) => {
    if (event.key === 'Enter' || event.key === ' ') {
      actions |= ACTION_CONFIRM;
      event.preventDefault();
      return;
    }
    if (world.screen !== SCREEN_PLAY) return;
    if (event.key === 'Escape') {
      world.inventory.selected = null;
      return;
    }
    if (event.key >= '1' && event.key <= '4') {
      const index = Number(event.key) - 1;
      const selected = clickInventory(world, index);
      announce(selected ? `Holding the ${selected}.` : 'Hands empty.');
      return;
    }
    if (event.key === 'Tab') {
      event.preventDefault();
      world.focus = (world.focus + 1) % HOTSPOTS.length;
      world.hover = HOTSPOTS[world.focus].id;
    }
  });

  /** Actions queued by the keyboard, read once a frame. */
  function takeActions() {
    const taken = actions;
    actions = 0;
    return taken;
  }

  return { takeActions, activateHotspot, beginGame };
}
