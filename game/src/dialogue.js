// Every spoken line in the game, in one place. Momo the cat baker speaks for
// herself; Professor Hoot the owl is the NPC who remembers what the player did,
// so his lines change with the flags the player has already set.

/** Momo's opening line, shown when a new game starts. */
export const INTRO_LINE = {
  speaker: 'Momo',
  text: 'Tonight I bake the moon-cake — but the oven is cold, the pantry is locked, and dawn is coming.',
};

/** One-off lines Momo says when a hotspot is examined or a step is done. */
export const MOMO_LINES = {
  pantryLocked: { speaker: 'Momo', text: 'Locked tight. The keyhole glints — something brass might open it.' },
  pantryOpen: { speaker: 'Momo', text: 'The key fits! Firewood, at last. The oven will eat well tonight.' },
  pantryEmpty: { speaker: 'Momo', text: 'The pantry smells of cinnamon and old jam. The firewood is all taken.' },
  ovenCold: { speaker: 'Momo', text: 'Cold as moonlight. It needs wood first, then a spark.' },
  ovenWood: { speaker: 'Momo', text: 'Wood stacked. Now I need a spark — who around here carries fire?' },
  ovenLit: { speaker: 'Momo', text: 'The oven roars! Warmth at last. Something sweet should go in.' },
  ovenWaiting: { speaker: 'Momo', text: 'The oven hums, ready. The dough comes first — something sweet for the bowl.' },
  ovenBake: { speaker: 'Momo', text: 'Into the oven it goes. Moon, do your work now!' },
  bowlNeeds: { speaker: 'Momo', text: 'Flour and milk, waiting. It needs something sweet — honey, perhaps.' },
  bowlReady: { speaker: 'Momo', text: 'Honey in! The dough smells of summer. Into the oven it goes.' },
  bowlDone: { speaker: 'Momo', text: 'The dough is ready. The oven is waiting — click it!' },
  lantern: { speaker: 'Momo', text: 'The lantern sways. Its flame dances, too high to reach.' },
  wrongItem: { speaker: 'Momo', text: 'That does not belong there. Think, Momo — what does this need?' },
  nothing: { speaker: 'Momo', text: 'Nothing to do here right now.' },
};

/**
 * What Professor Hoot says. He remembers: each line is chosen from the flags the
 * player has already set, so a second visit is never the same as the first.
 */
export function hootLine(flags) {
  if (flags.cakeDone) return { speaker: 'Professor Hoot', text: 'The moon-cake! Momo, you did it — golden as the moon itself!' };
  if (flags.ovenLit) return { speaker: 'Professor Hoot', text: 'I can smell the warmth from my branch! What are you baking, little baker?' };
  if (flags.emberGiven) return { speaker: 'Professor Hoot', text: 'The ember! Quick, before it cools — the oven is waiting.' };
  if (flags.woodInOven) return { speaker: 'Professor Hoot', text: 'Ah, wood is stacked! Take an ember from my lantern — careful, it is warm.' };
  if (flags.metHoot) return { speaker: 'Professor Hoot', text: 'I can wait. Owls are patient. Mostly. Is the oven lit yet?' };
  return { speaker: 'Professor Hoot', text: 'Hoot! Is the bakery open yet, little baker? The night is hungry.' };
}
