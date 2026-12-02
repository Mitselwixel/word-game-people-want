// Deterministic screenshot scenes behind ?shot=title|play|storm|finish.
// Each one plays the real rules forward from a fresh world, steered by a
// simple autopilot (spell the longest word the board can make, the storm
// word first when its letters are all there), so every frame is what a real
// game looks like and the same seed always gives the same frame.
import { STEP } from './config.js';
import { DICTIONARY } from './words.js';
import { EVENT_OVER, EVENT_STORM, EVENT_WIN, findWord } from './world.js';
import { SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE, SCREEN_WIN } from './render.js';

const SAMPLE = STEP;

/** Run the autopilot for `seconds` of game time, deciding a word every `every` seconds. */
function autopilot(world, seconds, every = 0.45, ignoreStorm = false) {
  let decideIn = 0;
  let stormHit = false;
  for (let t = 0; t < seconds; t += SAMPLE) {
    decideIn -= SAMPLE;
    const state = world.state;
    if (state.phase === 'over' || state.phase === 'win') break;
    // Urgent: a tall stack means decide at once.
    const tallest = Math.max(...state.columns.map((c) => c.length));
    if (decideIn <= 0 || tallest >= 4) {
      decideIn = every;
      if (state.current === '') {
        const word = findWord(world, DICTIONARY, ignoreStorm);
        if (word) {
          state.current = word;
          const events = world.submitWord();
          if (events & EVENT_STORM) stormHit = true;
          // A rejected word stays typed for a human to edit; the autopilot
          // clears it so it can try a different word next time.
          if (state.current !== '') world.clearWord();
        }
      }
    }
    world.step(SAMPLE, false);
    if (state.phase === 'over' || state.phase === 'win') break;
  }
  return stormHit;
}

/**
 * Set `world` to the named scene and return the screen to draw over it and
 * the best score to show.
 */
export function stageShot(name, world) {
  world.reset();
  if (name === 'title' || !name) {
    for (let t = 0; t < 5; t += SAMPLE) world.step(SAMPLE, true);
    return { screen: SCREEN_TITLE, best: 0 };
  }
  world.startGame();
  if (name === 'play') {
    // Decide less often than the rain falls, so the board stays busy, and
    // play ordinary words only: the storm word would end the scene at once.
    // Short scene: a longer one would clear all three levels.
    autopilot(world, 10, 1.5, true);
    return { screen: SCREEN_PLAY, best: 0 };
  }
  if (name === 'storm') {
    // Play until the storm word lands, then freeze mid-celebration.
    for (let t = 0; t < 150; t += SAMPLE) {
      const hit = autopilot(world, SAMPLE, 0.4);
      if (hit) break;
      if (world.state.phase === 'over' || world.state.phase === 'win') break;
    }
    for (let t = 0; t < 0.5; t += SAMPLE) world.step(SAMPLE, false);
    return { screen: SCREEN_PLAY, best: 0 };
  }
  // finish: play well until all three levels are cleared.
  autopilot(world, 600, 0.4);
  if (world.state.phase === 'win') return { screen: SCREEN_WIN, best: world.state.score };
  if (world.state.phase === 'over') return { screen: SCREEN_OVER, best: world.state.score };
  return { screen: SCREEN_PLAY, best: world.state.score };
}
