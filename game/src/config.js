// Every tuning number and colour in one place. The scene is a fixed 1280x720 logical
// area; the renderer scales it to the window, so no rule below depends on screen size.
// Layout: the painted bakery fills y 0..600, the dialogue bar y 600..652, the
// inventory strip y 656..716.

export const FIELD = { width: 1280, height: 720 };

export const PALETTE = {
  wallTop: '#2e2a55',
  wallBottom: '#4a3560',
  wainscot: '#5d3f2a',
  floor: '#6b4a2f',
  floorDark: '#54371f',
  counter: '#8a5a33',
  counterTop: '#a9743f',
  cream: '#f7ead0',
  gold: '#f2c14e',
  goldDim: '#c99a2e',
  ink: '#241a12',
  moon: '#f6e7b8',
  ovenStone: '#7d7468',
  ovenStoneDark: '#5d564c',
  pantryWood: '#7a4e28',
  pantryWoodDark: '#5e3a1c',
  dialogueBg: '#1d1836',
  dialogueLine: '#efe6ff',
  stripBg: '#241f3d',
  slotBg: '#342d55',
  slotLine: '#5a4d8a',
  ember: '#ff7a2a',
  flame: '#ffb347',
};

/** Hotspots the player can click, in draw order. Rects are logical pixels. */
export const HOTSPOTS = [
  { id: 'oven', label: 'Stone Oven', x: 60, y: 230, w: 260, h: 370 },
  { id: 'bowl', label: 'Mixing Bowl', x: 520, y: 415, w: 240, h: 145 },
  { id: 'lantern', label: 'Hanging Lantern', x: 600, y: 30, w: 110, h: 150 },
  { id: 'pantry', label: 'Pantry Cupboard', x: 960, y: 215, w: 260, h: 385 },
  { id: 'hoot', label: 'Professor Hoot', x: 900, y: 30, w: 230, h: 180 },
];

/** The dialogue bar and inventory strip geometry. */
export const DIALOGUE = { x: 24, y: 600, w: 1232, h: 52 };
export const STRIP = { x: 24, y: 656, w: 1232, h: 60, slot: 52, gap: 10 };

/** Title and ending copy. */
export const TITLE = "Momo's Moonlight Bakery";
export const SUBTITLE = 'A tiny point-and-click tale: light the oven, bake the moon-cake, before dawn.';
export const WIN_TITLE = 'Baked with moonlight!';
export const WIN_LINE = 'The moon-cake glows golden. Professor Hoot takes the first bite — and the whole bakery smells of honey.';
