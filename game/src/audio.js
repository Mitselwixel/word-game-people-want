// Synthesised sound: no audio files, everything is an oscillator or a
// filtered noise buffer through one AudioContext, created on first gesture.
export function createAudio() {
  let ctx = null;
  let muted = false;
  let rainTimer = 0;

  function ensure() {
    if (!ctx) {
      try {
        ctx = new (window.AudioContext || window.webkitAudioContext)();
      } catch {
        ctx = null;
      }
    }
    if (ctx && ctx.state === 'suspended') ctx.resume();
    return ctx;
  }

  function tone(freq, dur, type, gain, when = 0) {
    const c = ensure();
    if (!c || muted) return;
    const t0 = c.currentTime + when;
    const osc = c.createOscillator();
    const g = c.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    g.gain.setValueAtTime(gain, t0);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(g).connect(c.destination);
    osc.start(t0);
    osc.stop(t0 + dur + 0.02);
  }

  function noiseBurst(dur, gain, freq) {
    const c = ensure();
    if (!c || muted) return;
    const len = Math.floor(c.sampleRate * dur);
    const buf = c.createBuffer(1, len, c.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i += 1) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = c.createBufferSource();
    src.buffer = buf;
    const filter = c.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = freq;
    const g = c.createGain();
    g.gain.value = gain;
    src.connect(filter).connect(g).connect(c.destination);
    src.start();
  }

  return {
    unlock() { ensure(); },
    toggleMute() {
      muted = !muted;
      return muted;
    },
    isMuted() { return muted; },
    // Soft patter while letters land (throttled by the caller).
    land() {
      const now = performance.now();
      if (now - rainTimer < 120) return;
      rainTimer = now;
      tone(190 + Math.random() * 60, 0.06, 'sine', 0.05);
    },
    type() { tone(520, 0.05, 'triangle', 0.08); },
    // A valid word: a rising arpeggio, higher for longer words.
    word(length) {
      const base = 392;
      for (let i = 0; i < Math.min(length, 8); i += 1) {
        tone(base * Math.pow(1.122, i), 0.12, 'triangle', 0.12, i * 0.05);
      }
    },
    invalid() {
      tone(140, 0.16, 'sawtooth', 0.1);
      tone(110, 0.2, 'sawtooth', 0.08, 0.07);
    },
    // The storm word: a thunder roll and a bright sweep.
    storm() {
      noiseBurst(0.7, 0.25, 220);
      for (let i = 0; i < 6; i += 1) tone(523 * Math.pow(1.189, i), 0.18, 'sine', 0.12, i * 0.06);
    },
    levelClear() {
      [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.22, 'triangle', 0.12, i * 0.09));
    },
    gameOver() {
      [392, 330, 262, 196].forEach((f, i) => tone(f, 0.3, 'triangle', 0.12, i * 0.14));
    },
    win() {
      [523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, 0.3, 'triangle', 0.12, i * 0.1));
    },
  };
}
