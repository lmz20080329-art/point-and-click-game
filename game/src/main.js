// Boot and the one loop: input is read every frame and the renderer paints what
// is there. The game moves between three screens: title, play and win.
//
// ?shot=start|pantry|oven|win (with &seed=N) stages that scene instead of
// running the loop, paints it twice and sets window.__shotReady for a screenshot.
import { createRenderer } from './render.js';
import { createWorld } from './world.js';
import { ACTION_CONFIRM, createInput } from './input.js';
import { stageShot } from './shots.js';

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const world = createWorld();
const renderer = createRenderer(canvas);

function announce(message) {
  status.textContent = message;
}

function runShot(name) {
  stageShot(name, world);
  let painted = 0;
  function paint() {
    renderer.draw(world, 1200);
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

function runGame() {
  const input = createInput(canvas, renderer, world, announce);

  function frame(now) {
    requestAnimationFrame(frame);
    const actions = input.takeActions();
    if (actions & ACTION_CONFIRM) {
      if (world.screen === 'title') input.beginGame();
      else if (world.screen === 'win') {
        // Reset through a click path the world already knows.
        const event = new MouseEvent('click', { clientX: 0, clientY: 0 });
        canvas.dispatchEvent(event);
      }
    }
    renderer.draw(world, now);
  }

  announce("Momo's Moonlight Bakery. Click or press Enter to begin.");
  requestAnimationFrame(frame);
}

if (shot) runShot(shot);
else runGame();
