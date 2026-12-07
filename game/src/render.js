// Drawing only: the world's state in, pixels out. The 1280x720 playfield is
// scaled to fit the window and centred, the margin filled with the night colour.
// Everything is drawn with canvas paths and gradients — no borrowed art — in a
// warm storybook palette: indigo night, amber lamplight, cream and honey.
import { DIALOGUE, FIELD, HOTSPOTS, PALETTE, STRIP, SUBTITLE, TITLE, WIN_LINE, WIN_TITLE } from './config.js';
import { ITEM_DEFS } from './inventory.js';
import { SCREEN_TITLE, SCREEN_WIN } from './world.js';

/** Rounded-rectangle path helper. */
function rr(ctx, x, y, w, h, r) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

/** A soft radial glow, for lamplight, moonlight and the lit oven. */
function glow(ctx, x, y, radius, colour, alpha) {
  const gradient = ctx.createRadialGradient(x, y, 0, x, y, radius);
  gradient.addColorStop(0, colour);
  gradient.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.globalAlpha = alpha;
  ctx.fillStyle = gradient;
  ctx.fillRect(x - radius, y - radius, radius * 2, radius * 2);
  ctx.globalAlpha = 1;
}

/** The wall, floor, rug, shelves and the round moon window. */
function drawRoom(ctx, time) {
  const wall = ctx.createLinearGradient(0, 0, 0, 600);
  wall.addColorStop(0, PALETTE.wallTop);
  wall.addColorStop(1, PALETTE.wallBottom);
  ctx.fillStyle = wall;
  ctx.fillRect(0, 0, FIELD.width, 600);
  // Wainscot boards along the lower wall.
  ctx.fillStyle = PALETTE.wainscot;
  ctx.fillRect(0, 470, FIELD.width, 90);
  ctx.fillStyle = 'rgba(0,0,0,0.25)';
  for (let x = 0; x < FIELD.width; x += 90) ctx.fillRect(x, 470, 3, 90);
  ctx.fillRect(0, 466, FIELD.width, 5);
  // Wooden floor with plank lines.
  ctx.fillStyle = PALETTE.floor;
  ctx.fillRect(0, 560, FIELD.width, 40);
  ctx.fillStyle = PALETTE.floorDark;
  for (let x = 40; x < FIELD.width; x += 130) ctx.fillRect(x, 560, 3, 40);
  // A round braided rug, the room's warm heart.
  ctx.fillStyle = '#8a4a3a';
  ctx.beginPath();
  ctx.ellipse(640, 588, 210, 16, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#c98a4a';
  ctx.beginPath();
  ctx.ellipse(640, 588, 150, 11, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#8a4a3a';
  ctx.beginPath();
  ctx.ellipse(640, 588, 90, 7, 0, 0, Math.PI * 2);
  ctx.fill();
  // Stars outside the window, fixed so every frame matches.
  ctx.fillStyle = '#fff8d0';
  const stars = [[60, 60], [140, 120], [220, 50], [330, 90], [470, 45], [760, 70], [1180, 60], [1240, 150], [860, 40], [420, 140]];
  for (const [sx, sy] of stars) {
    ctx.globalAlpha = 0.5 + 0.4 * Math.sin(time / 900 + sx);
    ctx.beginPath();
    ctx.arc(sx, sy, 2.2, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  // Shelf with jam jars on the back wall.
  ctx.fillStyle = PALETTE.counter;
  ctx.fillRect(360, 205, 190, 12);
  const jars = ['#d96a4a', '#e8b64a', '#7ab06a'];
  jars.forEach((colour, index) => {
    const jx = 378 + index * 58;
    ctx.fillStyle = colour;
    rr(ctx, jx, 168, 34, 38, 6);
    ctx.fill();
    ctx.fillStyle = '#f7ead0';
    ctx.fillRect(jx + 8, 160, 18, 8);
  });
}

/** The round moon window and Professor Hoot perched on its sill. */
function drawWindow(ctx, world, time) {
  const cx = 1010;
  const cy = 130;
  const radius = 85;
  glow(ctx, cx, cy, 150, 'rgba(246,231,184,0.55)', 0.8);
  ctx.fillStyle = '#1a1433';
  ctx.beginPath();
  ctx.arc(cx, cy, radius, 0, Math.PI * 2);
  ctx.fill();
  // The moon, with its sleepy craters.
  ctx.fillStyle = PALETTE.moon;
  ctx.beginPath();
  ctx.arc(cx - 12, cy - 8, 46, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e0c98f';
  ctx.beginPath();
  ctx.arc(cx - 26, cy - 20, 9, 0, Math.PI * 2);
  ctx.arc(cx + 2, cy + 8, 12, 0, Math.PI * 2);
  ctx.arc(cx - 30, cy + 16, 6, 0, Math.PI * 2);
  ctx.fill();
  // Window frame: mullion bars and a brass rim.
  ctx.strokeStyle = '#3a2c1c';
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.arc(cx, cy, radius, 0, Math.PI * 2);
  ctx.stroke();
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(cx - radius, cy);
  ctx.lineTo(cx + radius, cy);
  ctx.moveTo(cx, cy - radius);
  ctx.lineTo(cx, cy + radius);
  ctx.stroke();
  // Sill, where the owl sits.
  ctx.fillStyle = PALETTE.counter;
  ctx.fillRect(cx - 105, cy + radius - 6, 210, 14);
  drawHoot(ctx, world, cx + 52, cy + radius - 46, time);
}

/** Professor Hoot: a small brown owl, readable by silhouette, blinking slowly. */
function drawHoot(ctx, world, x, y, time) {
  const happy = world.flags.cakeDone;
  const blink = (time % 3600) < 150 ? 0.25 : 1;
  ctx.save();
  ctx.translate(x, y);
  // Tail feathers.
  ctx.fillStyle = '#5e4630';
  ctx.beginPath();
  ctx.moveTo(-14, 26);
  ctx.lineTo(-22, 44);
  ctx.lineTo(-6, 40);
  ctx.closePath();
  ctx.fill();
  // Body.
  ctx.fillStyle = '#7a5a38';
  ctx.beginPath();
  ctx.ellipse(0, 12, 26, 30, 0, 0, Math.PI * 2);
  ctx.fill();
  // Belly.
  ctx.fillStyle = '#c9a876';
  ctx.beginPath();
  ctx.ellipse(0, 20, 16, 20, 0, 0, Math.PI * 2);
  ctx.fill();
  // Wings: raised when the cake is done.
  ctx.fillStyle = '#5e4630';
  ctx.beginPath();
  if (happy) {
    ctx.ellipse(-30, -6, 8, 22, -0.7, 0, Math.PI * 2);
    ctx.ellipse(30, -6, 8, 22, 0.7, 0, Math.PI * 2);
  } else {
    ctx.ellipse(-24, 8, 8, 20, 0.15, 0, Math.PI * 2);
    ctx.ellipse(24, 8, 8, 20, -0.15, 0, Math.PI * 2);
  }
  ctx.fill();
  // Ear tufts and head.
  ctx.beginPath();
  ctx.moveTo(-18, -22);
  ctx.lineTo(-24, -40);
  ctx.lineTo(-8, -30);
  ctx.closePath();
  ctx.moveTo(18, -22);
  ctx.lineTo(24, -40);
  ctx.lineTo(8, -30);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#7a5a38';
  ctx.beginPath();
  ctx.arc(0, -12, 24, 0, Math.PI * 2);
  ctx.fill();
  // Big eyes, blinking.
  ctx.fillStyle = '#fff8d0';
  ctx.beginPath();
  ctx.ellipse(-10, -14, 8, 8 * blink, 0, 0, Math.PI * 2);
  ctx.ellipse(10, -14, 8, 8 * blink, 0, 0, Math.PI * 2);
  ctx.fill();
  if (blink > 0.5) {
    ctx.fillStyle = '#241a12';
    ctx.beginPath();
    ctx.arc(-10, -14, 3.5, 0, Math.PI * 2);
    ctx.arc(10, -14, 3.5, 0, Math.PI * 2);
    ctx.fill();
  }
  // Beak and feet.
  ctx.fillStyle = '#e8a33d';
  ctx.beginPath();
  ctx.moveTo(-4, -4);
  ctx.lineTo(4, -4);
  ctx.lineTo(0, 4);
  ctx.closePath();
  ctx.fill();
  ctx.fillRect(-12, 40, 8, 5);
  ctx.fillRect(4, 40, 8, 5);
  ctx.restore();
}

/** The stone oven: cold grey, or roaring orange once lit. */
function drawOven(ctx, world, time) {
  const { ovenLit, woodInOven, cakeDone } = world.flags;
  glow(ctx, 190, 400, ovenLit ? 220 : 60, 'rgba(255,150,50,0.5)', ovenLit ? 0.9 : 0.25);
  // Stone body and arch.
  ctx.fillStyle = PALETTE.ovenStone;
  rr(ctx, 60, 230, 260, 370, 18);
  ctx.fill();
  ctx.fillStyle = PALETTE.ovenStoneDark;
  for (let row = 0; row < 4; row += 1) {
    ctx.fillRect(70, 300 + row * 62, 240, 4);
  }
  ctx.fillRect(180, 240, 4, 360);
  // The mouth: dark when cold, fire when lit.
  ctx.fillStyle = '#1d1410';
  ctx.beginPath();
  ctx.moveTo(110, 480);
  ctx.lineTo(110, 380);
  ctx.quadraticCurveTo(190, 320, 270, 380);
  ctx.lineTo(270, 480);
  ctx.closePath();
  ctx.fill();
  if (woodInOven && !ovenLit) {
    ctx.strokeStyle = '#5e3a1c';
    ctx.lineWidth = 10;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(140, 460);
    ctx.lineTo(240, 440);
    ctx.moveTo(140, 440);
    ctx.lineTo(240, 462);
    ctx.stroke();
  }
  if (ovenLit) {
    const flicker = 0.75 + 0.25 * Math.sin(time / 130) * Math.sin(time / 47);
    ctx.fillStyle = `rgba(255,${Math.floor(120 + 60 * flicker)},40,${0.85 * flicker})`;
    ctx.beginPath();
    ctx.moveTo(130, 478);
    ctx.quadraticCurveTo(150, 400, 175, 378);
    ctx.quadraticCurveTo(190, 420, 205, 378);
    ctx.quadraticCurveTo(225, 410, 250, 478);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#ffd76a';
    ctx.beginPath();
    ctx.moveTo(160, 478);
    ctx.quadraticCurveTo(175, 430, 190, 415);
    ctx.quadraticCurveTo(205, 440, 220, 478);
    ctx.closePath();
    ctx.fill();
  }
  if (cakeDone) {
    // The finished moon-cake cooling on a plate on the oven's ledge.
    ctx.fillStyle = '#efe6ff';
    ctx.beginPath();
    ctx.ellipse(190, 534, 46, 9, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#e8b64a';
    ctx.beginPath();
    ctx.arc(190, 505, 34, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#c98a2e';
    ctx.beginPath();
    ctx.arc(190, 505, 34, Math.PI * 0.15, Math.PI * 0.85);
    ctx.lineTo(190, 505);
    ctx.closePath();
    ctx.fill();
  }
  // Chimney and a curl of smoke.
  ctx.fillStyle = PALETTE.ovenStoneDark;
  ctx.fillRect(150, 170, 80, 66);
  ctx.fillStyle = 'rgba(247,234,208,0.35)';
  ctx.beginPath();
  ctx.arc(190 + 14 * Math.sin(time / 700), 158, 10, 0, Math.PI * 2);
  ctx.arc(196 + 18 * Math.sin(time / 700 + 1), 134, 13, 0, Math.PI * 2);
  ctx.fill();
}

/** The pantry cupboard: locked, then open with firewood inside. */
function drawPantry(ctx, world) {
  const open = world.flags.pantryOpen;
  ctx.fillStyle = PALETTE.pantryWood;
  rr(ctx, 960, 215, 260, 385, 14);
  ctx.fill();
  ctx.fillStyle = PALETTE.pantryWoodDark;
  ctx.fillRect(960, 215, 260, 10);
  ctx.fillRect(960, 590, 260, 10);
  if (!open) {
    // Two shut doors, brass knobs, a keyhole.
    ctx.strokeStyle = '#5e3a1c';
    ctx.lineWidth = 4;
    ctx.strokeRect(978, 237, 104, 356);
    ctx.strokeRect(1098, 237, 104, 356);
    ctx.fillStyle = '#f2c14e';
    ctx.beginPath();
    ctx.arc(1072, 415, 8, 0, Math.PI * 2);
    ctx.arc(1108, 415, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#241a12';
    ctx.fillRect(1086, 435, 8, 16);
    ctx.beginPath();
    ctx.arc(1090, 435, 6, 0, Math.PI * 2);
    ctx.fill();
  } else {
    // Doors swung open: dark shelves, firewood stacked on the middle one.
    ctx.fillStyle = '#241a12';
    ctx.fillRect(978, 237, 224, 356);
    ctx.fillStyle = PALETTE.counter;
    ctx.fillRect(978, 345, 224, 10);
    ctx.fillRect(978, 465, 224, 10);
    ctx.strokeStyle = '#5e3a1c';
    ctx.lineWidth = 9;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(1000, 457);
    ctx.lineTo(1180, 451);
    ctx.moveTo(1000, 439);
    ctx.lineTo(1180, 445);
    ctx.stroke();
    // Open doors, swung out to the sides.
    ctx.fillStyle = PALETTE.pantryWoodDark;
    ctx.fillRect(930, 237, 30, 356);
    ctx.fillRect(1220, 237, 30, 356);
  }
}

/** The long counter, the mixing bowl, and the hanging lantern. */
function drawCounter(ctx, world, time) {
  // Lantern, swaying gently.
  const sway = 6 * Math.sin(time / 1400);
  glow(ctx, 655 + sway, 130, 90, 'rgba(255,190,90,0.5)', 0.7);
  ctx.strokeStyle = '#241a12';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(655, 30);
  ctx.lineTo(655 + sway, 78);
  ctx.stroke();
  ctx.fillStyle = '#3a2c1c';
  ctx.beginPath();
  ctx.moveTo(640 + sway, 78);
  ctx.lineTo(670 + sway, 78);
  ctx.lineTo(662 + sway, 150);
  ctx.lineTo(648 + sway, 150);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#ffd76a';
  ctx.beginPath();
  ctx.ellipse(655 + sway, 116, 12, 20, 0, 0, Math.PI * 2);
  ctx.fill();
  // Counter body and top.
  ctx.fillStyle = PALETTE.counter;
  rr(ctx, 380, 470, 520, 130, 10);
  ctx.fill();
  ctx.fillStyle = PALETTE.counterTop;
  rr(ctx, 372, 458, 536, 22, 10);
  ctx.fill();
  ctx.fillStyle = 'rgba(0,0,0,0.2)';
  ctx.fillRect(380, 520, 520, 6);
  // The mixing bowl: flour dust, and dough once honey is in.
  const bowlX = 640;
  const bowlY = 440;
  ctx.fillStyle = '#efe6ff';
  ctx.beginPath();
  ctx.ellipse(bowlX, bowlY, 66, 20, 0, Math.PI, 0);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#7a6a9a';
  ctx.beginPath();
  ctx.ellipse(bowlX, bowlY, 66, 20, 0, 0, Math.PI);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#efe6ff';
  ctx.beginPath();
  ctx.ellipse(bowlX, bowlY - 4, 56, 12, 0, 0, Math.PI * 2);
  ctx.fill();
  if (world.flags.doughReady) {
    ctx.fillStyle = '#e8c98a';
    ctx.beginPath();
    ctx.ellipse(bowlX, bowlY - 6, 48, 10, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  // Rolling pin and a dusting of flour.
  ctx.fillStyle = '#c9a876';
  rr(ctx, 470, 452, 90, 14, 7);
  ctx.fill();
  ctx.fillStyle = 'rgba(247,234,208,0.85)';
  ctx.beginPath();
  ctx.ellipse(760, 462, 40, 6, 0, 0, Math.PI * 2);
  ctx.ellipse(820, 456, 26, 5, 0, 0, Math.PI * 2);
  ctx.fill();
}

/** Momo: a small orange cat baker, readable by silhouette — round body, tall ears,
 *  white apron, chef's hat, tail curled behind. She stands on the floor, left of
 *  the counter, facing the room. */
function drawMomo(ctx, time) {
  const x = 420;
  const y = 600;
  const bob = 2 * Math.sin(time / 600);
  ctx.save();
  ctx.translate(x, y + bob);
  // Tail, curled up behind.
  ctx.strokeStyle = '#e8862e';
  ctx.lineWidth = 12;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-28, -30);
  ctx.quadraticCurveTo(-70, -40, -62, -90);
  ctx.stroke();
  // Body.
  ctx.fillStyle = '#f09a3e';
  ctx.beginPath();
  ctx.ellipse(0, -62, 42, 62, 0, 0, Math.PI * 2);
  ctx.fill();
  // Apron.
  ctx.fillStyle = '#f7ead0';
  ctx.beginPath();
  ctx.moveTo(-30, -100);
  ctx.quadraticCurveTo(0, -84, 30, -100);
  ctx.lineTo(26, -18);
  ctx.quadraticCurveTo(0, -8, -26, -18);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#c98a4a';
  ctx.fillRect(-30, -96, 60, 5);
  // Feet.
  ctx.fillStyle = '#e8862e';
  ctx.beginPath();
  ctx.ellipse(-20, -6, 16, 8, 0, 0, Math.PI * 2);
  ctx.ellipse(20, -6, 16, 8, 0, 0, Math.PI * 2);
  ctx.fill();
  // Arms: one held out toward the room.
  ctx.strokeStyle = '#f09a3e';
  ctx.lineWidth = 13;
  ctx.beginPath();
  ctx.moveTo(-34, -80);
  ctx.quadraticCurveTo(-52, -60, -44, -42);
  ctx.moveTo(34, -80);
  ctx.quadraticCurveTo(58, -72, 66, -58);
  ctx.stroke();
  // Head, ears, face.
  ctx.fillStyle = '#f09a3e';
  ctx.beginPath();
  ctx.moveTo(-34, -128);
  ctx.lineTo(-42, -168);
  ctx.lineTo(-10, -146);
  ctx.closePath();
  ctx.moveTo(34, -128);
  ctx.lineTo(42, -168);
  ctx.lineTo(10, -146);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#f7c9a0';
  ctx.beginPath();
  ctx.moveTo(-32, -134);
  ctx.lineTo(-36, -156);
  ctx.lineTo(-16, -142);
  ctx.closePath();
  ctx.moveTo(32, -134);
  ctx.lineTo(36, -156);
  ctx.lineTo(16, -142);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.arc(0, -118, 40, 0, Math.PI * 2);
  ctx.fill();
  // Eyes, nose, whiskers, smile.
  ctx.fillStyle = '#241a12';
  ctx.beginPath();
  ctx.arc(-15, -122, 5, 0, Math.PI * 2);
  ctx.arc(15, -122, 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#d96a6a';
  ctx.beginPath();
  ctx.moveTo(-5, -108);
  ctx.lineTo(5, -108);
  ctx.lineTo(0, -102);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#241a12';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(0, -102, 8, 0.15 * Math.PI, 0.85 * Math.PI);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(36,26,18,0.6)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(-38, -112);
  ctx.lineTo(-58, -116);
  ctx.moveTo(-38, -104);
  ctx.lineTo(-58, -102);
  ctx.moveTo(38, -112);
  ctx.lineTo(58, -116);
  ctx.moveTo(38, -104);
  ctx.lineTo(58, -102);
  ctx.stroke();
  // Chef's hat.
  ctx.fillStyle = '#f7ead0';
  ctx.beginPath();
  ctx.arc(-20, -152, 16, 0, Math.PI * 2);
  ctx.arc(0, -160, 18, 0, Math.PI * 2);
  ctx.arc(20, -152, 16, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(-36, -158, 72, 14);
  ctx.restore();
}

/** A pulsing gold ring around every hotspot, brighter on hover, with a label chip. */
function drawHotspots(ctx, world, time) {
  const pulse = 0.45 + 0.25 * Math.sin(time / 450);
  for (const spot of HOTSPOTS) {
    const hovered = world.hover === spot.id || world.focus === HOTSPOTS.indexOf(spot);
    ctx.save();
    ctx.globalAlpha = hovered ? 0.95 : pulse;
    ctx.strokeStyle = PALETTE.gold;
    ctx.lineWidth = hovered ? 4 : 3;
    ctx.setLineDash([10, 8]);
    ctx.lineDashOffset = -time / 60;
    rr(ctx, spot.x, spot.y, spot.w, spot.h, 16);
    ctx.stroke();
    ctx.setLineDash([]);
    // A small star marker at the hotspot's corner.
    ctx.fillStyle = PALETTE.gold;
    ctx.beginPath();
    ctx.arc(spot.x + 16, spot.y + 16, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#241a12';
    ctx.font = 'bold 11px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('✦', spot.x + 16, spot.y + 17);
    ctx.restore();
    if (hovered) {
      ctx.font = 'bold 17px Georgia, serif';
      const width = ctx.measureText(spot.label).width + 24;
      const lx = Math.max(8, Math.min(FIELD.width - width - 8, spot.x + spot.w / 2 - width / 2));
      const ly = spot.y - 34;
      ctx.fillStyle = 'rgba(29,24,54,0.95)';
      rr(ctx, lx, ly, width, 26, 13);
      ctx.fill();
      ctx.strokeStyle = PALETTE.gold;
      ctx.lineWidth = 1.5;
      rr(ctx, lx, ly, width, 26, 13);
      ctx.stroke();
      ctx.fillStyle = PALETTE.gold;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(spot.label, lx + width / 2, ly + 14);
    }
  }
}

/** The dialogue bar: speaker name in gold, one line of speech in cream. */
function drawDialogue(ctx, world) {
  const bar = DIALOGUE;
  ctx.fillStyle = PALETTE.dialogueBg;
  rr(ctx, bar.x, bar.y, bar.w, bar.h, 12);
  ctx.fill();
  ctx.strokeStyle = PALETTE.slotLine;
  ctx.lineWidth = 1.5;
  rr(ctx, bar.x, bar.y, bar.w, bar.h, 12);
  ctx.stroke();
  ctx.fillStyle = PALETTE.gold;
  ctx.font = 'bold 16px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  const name = `${world.dialogue.speaker}:`;
  ctx.fillText(name, bar.x + 18, bar.y + bar.h / 2);
  ctx.fillStyle = PALETTE.dialogueLine;
  ctx.font = '17px Georgia, serif';
  const nameWidth = ctx.measureText(name).width;
  wrapText(ctx, world.dialogue.text, bar.x + 30 + nameWidth, bar.y + bar.h / 2, bar.w - 48 - nameWidth);
}

/** Word-wrap a single line inside the dialogue bar. */
function wrapText(ctx, text, x, y, maxWidth) {
  const words = text.split(' ');
  let line = '';
  let lineY = y - 9;
  let lines = 0;
  for (const word of words) {
    const trial = line === '' ? word : `${line} ${word}`;
    if (ctx.measureText(trial).width > maxWidth && line !== '') {
      ctx.fillText(line, x, lineY);
      line = word;
      lineY = y + 10;
      lines += 1;
      if (lines >= 1) break;
    } else {
      line = trial;
    }
  }
  if (line !== '') ctx.fillText(line, x, lines === 0 ? y : lineY);
}

/** The inventory strip: one slot per carried item, gold border on the selected one. */
function drawInventory(ctx, world) {
  const strip = STRIP;
  ctx.fillStyle = PALETTE.stripBg;
  rr(ctx, strip.x, strip.y, strip.w, strip.h, 12);
  ctx.fill();
  ctx.fillStyle = '#b9aede';
  ctx.font = 'bold 14px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('Pocket', strip.x + 16, strip.y + strip.h / 2);
  const startX = strip.x + 96;
  world.inventory.items.forEach((id, index) => {
    const x = startX + index * (strip.slot + strip.gap);
    const y = strip.y + 4;
    const selected = world.inventory.selected === id;
    ctx.fillStyle = PALETTE.slotBg;
    rr(ctx, x, y, strip.slot, strip.slot, 10);
    ctx.fill();
    ctx.strokeStyle = selected ? PALETTE.gold : PALETTE.slotLine;
    ctx.lineWidth = selected ? 3 : 1.5;
    rr(ctx, x, y, strip.slot, strip.slot, 10);
    ctx.stroke();
    drawItemIcon(ctx, id, x + strip.slot / 2, y + strip.slot / 2, 15);
    ctx.fillStyle = '#efe6ff';
    ctx.font = '10px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(ITEM_DEFS[id].name, x + strip.slot / 2, strip.y + strip.h - 10);
  });
  ctx.fillStyle = '#8d82b8';
  ctx.font = '13px Georgia, serif';
  ctx.textAlign = 'right';
  ctx.fillText('Click an item, then a hotspot  ·  1-4 select  ·  Tab hops between spots', strip.x + strip.w - 16, strip.y + strip.h / 2);
}

/** Each inventory item's little painted icon. */
function drawItemIcon(ctx, id, cx, cy, s) {
  ctx.save();
  ctx.translate(cx, cy);
  if (id === 'key') {
    ctx.strokeStyle = '#f2c14e';
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(-4, -4, 7, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(2, 2);
    ctx.lineTo(14, 14);
    ctx.moveTo(10, 10);
    ctx.lineTo(14, 6);
    ctx.moveTo(13, 13);
    ctx.lineTo(17, 9);
    ctx.stroke();
  } else if (id === 'honey') {
    ctx.fillStyle = '#e8a33d';
    rr(ctx, -9, -8, 18, 20, 5);
    ctx.fill();
    ctx.fillStyle = '#c97e1e';
    ctx.fillRect(-9, -12, 18, 5);
    ctx.fillStyle = '#f7ead0';
    ctx.fillRect(-4, -14, 8, 3);
  } else if (id === 'firewood') {
    ctx.strokeStyle = '#8a5a33';
    ctx.lineWidth = 6;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-12, 6);
    ctx.lineTo(12, -6);
    ctx.moveTo(-12, -6);
    ctx.lineTo(12, 6);
    ctx.stroke();
    ctx.fillStyle = '#c9a876';
    ctx.beginPath();
    ctx.arc(-12, 6, 3, 0, Math.PI * 2);
    ctx.arc(12, -6, 3, 0, Math.PI * 2);
    ctx.fill();
  } else if (id === 'ember') {
    ctx.fillStyle = '#ff7a2a';
    ctx.beginPath();
    ctx.moveTo(0, -12);
    ctx.lineTo(10, 2);
    ctx.lineTo(4, 12);
    ctx.lineTo(-6, 10);
    ctx.lineTo(-10, -2);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#ffd76a';
    ctx.beginPath();
    ctx.arc(0, 0, 4, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

/** The title panel over the dimmed scene. */
function drawTitle(ctx) {
  ctx.fillStyle = 'rgba(23,20,43,0.55)';
  ctx.fillRect(0, 0, FIELD.width, 600);
  ctx.fillStyle = PALETTE.cream;
  ctx.font = 'bold 64px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(TITLE, FIELD.width / 2, 250);
  ctx.fillStyle = PALETTE.gold;
  ctx.font = '22px Georgia, serif';
  ctx.fillText(SUBTITLE, FIELD.width / 2, 310);
  ctx.fillStyle = PALETTE.dialogueLine;
  ctx.font = 'bold 20px Georgia, serif';
  ctx.fillText('Click anywhere — or press Enter — to begin', FIELD.width / 2, 380);
}

/** The ending panel: the moon-cake is baked. */
function drawWin(ctx, time) {
  ctx.fillStyle = 'rgba(23,20,43,0.45)';
  ctx.fillRect(0, 0, FIELD.width, 600);
  // Four-pointed sparkles bursting over the scene.
  ctx.fillStyle = PALETTE.gold;
  for (let index = 0; index < 12; index += 1) {
    const angle = (index / 12) * Math.PI * 2 + time / 4000;
    const radius = 90 + 26 * Math.sin(time / 500 + index);
    const sx = 640 + radius * 2.6 * Math.cos(angle);
    const sy = 250 + radius * 1.1 * Math.sin(angle);
    ctx.save();
    ctx.translate(sx, sy);
    ctx.rotate(angle);
    ctx.beginPath();
    ctx.moveTo(0, -11);
    ctx.lineTo(3, -3);
    ctx.lineTo(11, 0);
    ctx.lineTo(3, 3);
    ctx.lineTo(0, 11);
    ctx.lineTo(-3, 3);
    ctx.lineTo(-11, 0);
    ctx.lineTo(-3, -3);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
  ctx.fillStyle = PALETTE.cream;
  ctx.font = 'bold 52px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(WIN_TITLE, FIELD.width / 2, 210);
  ctx.fillStyle = PALETTE.dialogueLine;
  ctx.font = '20px Georgia, serif';
  ctx.fillText(WIN_LINE, FIELD.width / 2, 262);
  ctx.fillStyle = PALETTE.gold;
  ctx.font = 'bold 20px Georgia, serif';
  ctx.fillText('Click anywhere to play again', FIELD.width / 2, 330);
}

export function createRenderer(canvas) {
  const context = canvas.getContext('2d');
  const view = { scale: 1, x: 0, y: 0 };

  function resize() {
    const ratio = window.devicePixelRatio || 1;
    const width = Math.round(window.innerWidth * ratio);
    const height = Math.round(window.innerHeight * ratio);
    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width;
      canvas.height = height;
    }
    const scale = Math.min(width / FIELD.width, height / FIELD.height);
    view.scale = scale / ratio;
    view.x = (window.innerWidth - FIELD.width * view.scale) / 2;
    view.y = (window.innerHeight - FIELD.height * view.scale) / 2;
  }

  /** Window pixels to logical playfield pixels. */
  function toLogical(clientX, clientY) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: (clientX - rect.left - view.x) / view.scale,
      y: (clientY - rect.top - view.y) / view.scale,
    };
  }

  /** Paint one frame: the scene, the dialogue bar and the inventory strip. */
  function draw(world, time) {
    resize();
    const ctx = context;
    ctx.setTransform(window.devicePixelRatio || 1, 0, 0, window.devicePixelRatio || 1, 0, 0);
    ctx.fillStyle = '#17142b';
    ctx.fillRect(0, 0, window.innerWidth, window.innerHeight);
    ctx.setTransform(view.scale * (window.devicePixelRatio || 1), 0, 0, view.scale * (window.devicePixelRatio || 1), view.x * (window.devicePixelRatio || 1), view.y * (window.devicePixelRatio || 1));
    drawRoom(ctx, time);
    drawOven(ctx, world, time);
    drawPantry(ctx, world);
    drawCounter(ctx, world, time);
    drawWindow(ctx, world, time);
    drawMomo(ctx, time);
    if (world.screen !== SCREEN_TITLE) drawHotspots(ctx, world, time);
    drawDialogue(ctx, world);
    drawInventory(ctx, world);
    if (world.screen === SCREEN_TITLE) drawTitle(ctx);
    if (world.screen === SCREEN_WIN) drawWin(ctx, time);
  }

  return { draw, resize, toLogical, view };
}
