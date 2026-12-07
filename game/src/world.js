// The game's state and its rules: one small story puzzle, solved from the story
// rather than by combining everything with everything. The chain is:
//   key opens the pantry -> firewood -> firewood into the oven -> the owl, who
//   remembers the wood is stacked, lends an ember -> ember lights the oven ->
//   honey sweetens the dough -> dough into the oven -> the moon-cake is baked.
import { HOTSPOTS } from './config.js';
import { INTRO_LINE, MOMO_LINES, hootLine } from './dialogue.js';
import { createInventory, giveItem, takeItem, toggleSelect } from './inventory.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_WIN = 'win';

/** A fresh game: title screen, Momo's intro line, key and honey in the pocket. */
export function createWorld() {
  const world = {
    screen: SCREEN_TITLE,
    flags: {
      metHoot: false,
      pantryOpen: false,
      woodInOven: false,
      emberGiven: false,
      ovenLit: false,
      doughReady: false,
      cakeDone: false,
    },
    inventory: createInventory(),
    dialogue: INTRO_LINE,
    hover: null,
    focus: -1,
  };
  return world;
}

/** Back to the title screen, everything forgotten. */
export function resetWorld(world) {
  const fresh = createWorld();
  world.screen = fresh.screen;
  world.flags = fresh.flags;
  world.inventory = fresh.inventory;
  world.dialogue = fresh.dialogue;
  world.hover = null;
  world.focus = -1;
}

/** The hotspot whose rect holds the logical point, or null. */
export function hotspotAt(x, y) {
  for (let index = HOTSPOTS.length - 1; index >= 0; index -= 1) {
    const spot = HOTSPOTS[index];
    if (x >= spot.x && x <= spot.x + spot.w && y >= spot.y && y <= spot.y + spot.h) return spot;
  }
  return null;
}

function say(world, line) {
  world.dialogue = line;
}

/** Use the selected item (or nothing) on a hotspot. Every click answers at once. */
export function clickHotspot(world, id) {
  const used = world.inventory.selected;
  world.inventory.selected = null;
  const flags = world.flags;

  if (id === 'pantry') {
    if (!flags.pantryOpen) {
      if (used === 'key') {
        flags.pantryOpen = true;
        takeItem(world.inventory, 'key');
        giveItem(world.inventory, 'firewood');
        say(world, MOMO_LINES.pantryOpen);
      } else {
        say(world, used ? MOMO_LINES.wrongItem : MOMO_LINES.pantryLocked);
      }
    } else {
      say(world, MOMO_LINES.pantryEmpty);
    }
    return;
  }

  if (id === 'oven') {
    if (flags.cakeDone) {
      say(world, MOMO_LINES.nothing);
      return;
    }
    if (!flags.woodInOven) {
      if (used === 'firewood') {
        flags.woodInOven = true;
        takeItem(world.inventory, 'firewood');
        say(world, MOMO_LINES.ovenWood);
      } else {
        say(world, used ? MOMO_LINES.wrongItem : MOMO_LINES.ovenCold);
      }
      return;
    }
    if (!flags.ovenLit) {
      if (used === 'ember') {
        flags.ovenLit = true;
        takeItem(world.inventory, 'ember');
        say(world, MOMO_LINES.ovenLit);
      } else {
        say(world, used ? MOMO_LINES.wrongItem : MOMO_LINES.ovenWood);
      }
      return;
    }
    if (flags.doughReady) {
      flags.cakeDone = true;
      world.screen = SCREEN_WIN;
      say(world, hootLine(flags));
    } else {
      say(world, MOMO_LINES.ovenWaiting);
    }
    return;
  }

  if (id === 'bowl') {
    if (flags.cakeDone) {
      say(world, MOMO_LINES.nothing);
      return;
    }
    if (!flags.doughReady) {
      if (used === 'honey') {
        flags.doughReady = true;
        takeItem(world.inventory, 'honey');
        say(world, MOMO_LINES.bowlReady);
      } else {
        say(world, used ? MOMO_LINES.wrongItem : MOMO_LINES.bowlNeeds);
      }
    } else {
      say(world, MOMO_LINES.bowlDone);
    }
    return;
  }

  if (id === 'hoot') {
    if (!flags.metHoot) flags.metHoot = true;
    // The owl remembers the wood is stacked: only then does he lend the ember.
    if (flags.woodInOven && !flags.emberGiven && !flags.ovenLit) {
      flags.emberGiven = true;
      giveItem(world.inventory, 'ember');
    }
    say(world, hootLine(flags));
    return;
  }

  if (id === 'lantern') {
    say(world, MOMO_LINES.lantern);
    return;
  }
  say(world, MOMO_LINES.nothing);
}

/** Click an inventory slot (by index); returns the selected item id or null. */
export function clickInventory(world, index) {
  return toggleSelect(world.inventory, index);
}
