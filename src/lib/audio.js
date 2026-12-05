/**
 * Ambient sound, synthesized live with the Web Audio API (no recordings, so
 * nothing to download or license). Off by default; starts only when the
 * visitor presses the sound toggle.
 *
 *  - a soft pad slowly moving through four chords
 *  - occasional bell notes through a gentle echo
 *  - a short bell arpeggio when the candle is lit
 */

const CHORDS = [
  [146.83, 220.0, 293.66, 369.99, 329.63], // D  (add9)
  [146.83, 246.94, 293.66, 392.0, 440.0], //  G/D
  [123.47, 185.0, 293.66, 369.99, 246.94], // Bm
  [110.0, 164.81, 277.18, 329.63, 220.0], //  A
];
const BELLS = [587.33, 659.25, 739.99, 880.0, 987.77, 1174.66]; // D major pentatonic
const CHORD_SECONDS = 11;

let ctx;
let master;
let echo;
let voices = [];
let chordTimer;
let bellTimer;
let on = false;

function build() {
  ctx = new (window.AudioContext || window.webkitAudioContext)();
  master = ctx.createGain();
  master.gain.value = 0;
  const comp = ctx.createDynamicsCompressor();
  master.connect(comp).connect(ctx.destination);

  // Echo for the bells.
  echo = ctx.createDelay(1);
  echo.delayTime.value = 0.42;
  const feedback = ctx.createGain();
  feedback.gain.value = 0.38;
  const tone = ctx.createBiquadFilter();
  tone.type = 'lowpass';
  tone.frequency.value = 2400;
  echo.connect(tone).connect(feedback).connect(echo);
  tone.connect(master);

  // Pad: two detuned triangles per note, softened by a low-pass filter.
  const padFilter = ctx.createBiquadFilter();
  padFilter.type = 'lowpass';
  padFilter.frequency.value = 850;
  padFilter.Q.value = 0.3;
  const padGain = ctx.createGain();
  padGain.gain.value = 0.11;
  padFilter.connect(padGain).connect(master);

  voices = CHORDS[0].map((freq, i) => {
    const gain = ctx.createGain();
    gain.gain.value = 0.2;
    // Slow swell, each voice at its own rate.
    const lfo = ctx.createOscillator();
    const depth = ctx.createGain();
    lfo.frequency.value = 0.05 + i * 0.017;
    depth.gain.value = 0.12;
    lfo.connect(depth).connect(gain.gain);
    lfo.start();
    const oscs = [-4, 4].map((detune) => {
      const osc = ctx.createOscillator();
      osc.type = 'triangle';
      osc.frequency.value = freq;
      osc.detune.value = detune;
      osc.connect(gain);
      osc.start();
      return osc;
    });
    gain.connect(padFilter);
    return oscs;
  });
}

function setChord(index) {
  const chord = CHORDS[index % CHORDS.length];
  const t = ctx.currentTime;
  voices.forEach((oscs, i) => oscs.forEach((osc) => osc.frequency.setTargetAtTime(chord[i], t, 1.6)));
}

function bell(freq, when = 0, level = 0.12) {
  const t = ctx.currentTime + when;
  const out = ctx.createGain();
  out.gain.setValueAtTime(0, t);
  out.gain.linearRampToValueAtTime(level, t + 0.01);
  out.gain.exponentialRampToValueAtTime(0.0001, t + 3.2);
  out.connect(master);
  out.connect(echo);
  // A sine plus a quiet inharmonic partial gives a small bell.
  [[1, 1], [2.76, 0.25], [5.4, 0.06]].forEach(([ratio, amp]) => {
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.frequency.value = freq * ratio;
    g.gain.value = amp;
    osc.connect(g).connect(out);
    osc.start(t);
    osc.stop(t + 3.3);
  });
}

function scheduleBells() {
  bell(BELLS[Math.floor(Math.random() * BELLS.length)], 0, 0.05 + Math.random() * 0.05);
  bellTimer = setTimeout(scheduleBells, 2600 + Math.random() * 4200);
}

/**
 * iOS treats Web Audio as "ambient" sound, which the ring/silent switch mutes.
 * Ask for media playback instead: Safari 17+ has navigator.audioSession; on
 * older iOS a looping silent <audio> element switches the session over.
 */
let unlock;
function claimPlayback() {
  if (navigator.audioSession) {
    navigator.audioSession.type = 'playback';
    return;
  }
  if (!/iPad|iPhone|iPod/.test(navigator.userAgent) && !(navigator.maxTouchPoints > 1 && /Mac/.test(navigator.platform))) return;
  if (!unlock) {
    unlock = new Audio(URL.createObjectURL(silentWav()));
    unlock.loop = true;
    unlock.setAttribute('playsinline', '');
  }
  unlock.play().catch(() => {});
}

/** A tenth of a second of silence as a WAV blob. */
function silentWav() {
  const rate = 8000;
  const samples = rate / 10;
  const view = new DataView(new ArrayBuffer(44 + samples));
  const text = (at, s) => [...s].forEach((c, i) => view.setUint8(at + i, c.charCodeAt(0)));
  text(0, 'RIFF');
  view.setUint32(4, 36 + samples, true);
  text(8, 'WAVEfmt ');
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true); // PCM
  view.setUint16(22, 1, true); // mono
  view.setUint32(24, rate, true);
  view.setUint32(28, rate, true);
  view.setUint16(32, 1, true);
  view.setUint16(34, 8, true); // 8-bit
  text(36, 'data');
  view.setUint32(40, samples, true);
  for (let i = 0; i < samples; i++) view.setUint8(44 + i, 128);
  return new Blob([view], { type: 'audio/wav' });
}

async function start() {
  // All of this must happen inside the tap for iOS to allow it.
  claimPlayback();
  if (!ctx) build();
  await ctx.resume();
  if (!on) return; // toggled off again while resuming
  master.gain.cancelScheduledValues(ctx.currentTime);
  master.gain.setTargetAtTime(0.55, ctx.currentTime, 0.8);
  let chord = 0;
  setChord(chord);
  chordTimer = setInterval(() => setChord(++chord), CHORD_SECONDS * 1000);
  bellTimer = setTimeout(scheduleBells, 1500);
}

function stop() {
  clearInterval(chordTimer);
  clearTimeout(bellTimer);
  if (!ctx) return;
  master.gain.cancelScheduledValues(ctx.currentTime);
  master.gain.setTargetAtTime(0, ctx.currentTime, 0.25);
  setTimeout(() => {
    if (on) return;
    ctx.suspend();
    unlock?.pause();
  }, 1200);
}

export function initSound(button) {
  if (!button) return;
  const sync = () => {
    button.setAttribute('aria-pressed', String(on));
    button.setAttribute('aria-label', on ? 'Mute ambient sound' : 'Play ambient sound');
  };

  button.addEventListener('click', () => {
    on = !on;
    sync();
    if (on) start();
    else stop();
  });

  document.addEventListener('visibilitychange', () => {
    if (!ctx || !on) return;
    if (document.hidden) {
      ctx.suspend();
      unlock?.pause();
    } else {
      ctx.resume();
    }
  });

  // iOS can leave the context "interrupted" (a call, Siri, another app's
  // audio). The next tap anywhere brings it back.
  document.addEventListener('pointerdown', () => {
    if (on && ctx && ctx.state !== 'running') {
      claimPlayback();
      ctx.resume();
    }
  });

  document.addEventListener('nativity:candle-lit', () => {
    if (!on) return;
    [587.33, 739.99, 880.0, 1174.66].forEach((f, i) => bell(f, i * 0.28, 0.13));
  });

  sync();
}
