// The screenshot scenes behind ?shot=start|pantry|oven|win. Each one plays the
// real rules forward from a fresh world, pressing the same buttons a player
// would press, so the frame is what a short game really looks like and the same
// seed always gives the same frame.
import { clickHotspot, SCREEN_PLAY } from './world.js';

/** Drive the world to the named scene and return the screen to draw. */
export function stageShot(name, world) {
  world.screen = SCREEN_PLAY;
  if (name === 'pantry') {
    // Key opens the pantry: firewood joins the pocket.
    world.inventory.selected = 'key';
    clickHotspot(world, 'pantry');
    return SCREEN_PLAY;
  }
  if (name === 'oven') {
    // The full lighting chain: key, firewood, the owl's ember, then the oven.
    world.inventory.selected = 'key';
    clickHotspot(world, 'pantry');
    world.inventory.selected = 'firewood';
    clickHotspot(world, 'oven');
    clickHotspot(world, 'hoot');
    world.inventory.selected = 'ember';
    clickHotspot(world, 'oven');
    return SCREEN_PLAY;
  }
  if (name === 'win') {
    // The whole story: light the oven, sweeten the dough, bake the moon-cake.
    world.inventory.selected = 'key';
    clickHotspot(world, 'pantry');
    world.inventory.selected = 'firewood';
    clickHotspot(world, 'oven');
    clickHotspot(world, 'hoot');
    world.inventory.selected = 'ember';
    clickHotspot(world, 'oven');
    world.inventory.selected = 'honey';
    clickHotspot(world, 'bowl');
    clickHotspot(world, 'oven');
    return world.screen;
  }
  // Any other name is the opening: a fresh kitchen, Momo ready, oven cold.
  return SCREEN_PLAY;
}
