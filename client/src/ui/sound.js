/**
 * Shared, lazily-created UI sounds (Web Audio API, no audio files).
 *
 * Mute for a future toggle: localStorage "am-sound-mute" = "1".
 * prefers-reduced-motion: same voices, quieter and shorter.
 * Browsers keep the context suspended until a user gesture; we unlock on the
 * first pointerdown / keydown / touchstart and also try to resume on play.
 */

const MUTE_KEY = "am-sound-mute";

// C major pentatonic, C4–E5: one note per AIMANTRA letter, musical as you sweep.
const PITCHES = [261.63, 293.66, 329.63, 392.0, 440.0, 523.25, 587.33, 659.25];

const HOVER_GAP_MS = 48;
const MAX_VOICES = 3;

let ctx = null;
let master = null;
let noiseBuf = null;
let armed = false;
let lastHoverAt = 0;
const live = [];

function reduced() {
  return typeof window !== "undefined" && !!window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
}

export function isSoundMuted() {
  try {
    return localStorage.getItem(MUTE_KEY) === "1";
  } catch (e) {
    return false;
  }
}

export function setSoundMuted(muted) {
  try {
    localStorage.setItem(MUTE_KEY, muted ? "1" : "0");
  } catch (e) {
    /* private mode */
  }
}

function AudioCtx() {
  return window.AudioContext || window.webkitAudioContext || null;
}

function getCtx() {
  if (ctx) return ctx;
  if (typeof window === "undefined") return null;
  const AC = AudioCtx();
  if (!AC) return null;
  try {
    ctx = new AC();
    master = ctx.createGain();
    master.gain.value = 1;
    master.connect(ctx.destination);
  } catch (e) {
    ctx = null;
    master = null;
  }
  return ctx;
}

function getNoise(c) {
  if (noiseBuf && noiseBuf.sampleRate === c.sampleRate) return noiseBuf;
  const n = Math.floor(c.sampleRate * 0.25);
  const buf = c.createBuffer(1, n, c.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < n; i += 1) data[i] = Math.random() * 2 - 1;
  noiseBuf = buf;
  return buf;
}

function resume(c) {
  if (c && c.state === "suspended") {
    c.resume().catch(() => {});
  }
}

function armUnlock() {
  if (armed || typeof window === "undefined") return;
  armed = true;
  const evts = ["pointerdown", "keydown", "touchstart"];
  const onFirst = () => {
    const c = getCtx();
    resume(c);
    evts.forEach((ev) => window.removeEventListener(ev, onFirst, { capture: true }));
  };
  evts.forEach((ev) => window.addEventListener(ev, onFirst, { capture: true, passive: true }));
}

if (typeof window !== "undefined") armUnlock();

function fadeOut(gain, seconds) {
  if (!ctx || !gain) return;
  const t = ctx.currentTime;
  try {
    gain.gain.cancelScheduledValues(t);
    gain.gain.setValueAtTime(Math.max(gain.gain.value, 0.0001), t);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + seconds);
  } catch (e) {
    try {
      gain.gain.setValueAtTime(0, t);
    } catch (err) {
      /* ignore */
    }
  }
}

function stealOldest() {
  while (live.length >= MAX_VOICES) {
    const v = live.shift();
    if (!v) break;
    fadeOut(v.gain, 0.03);
    v.stopAt(ctx.currentTime + 0.05);
  }
}

function track(gain, stopAt) {
  const voice = { gain, stopAt };
  live.push(voice);
  const ms = Math.max(80, (stopAt - (ctx?.currentTime || 0) + 0.08) * 1000);
  window.setTimeout(() => {
    const i = live.indexOf(voice);
    if (i >= 0) live.splice(i, 1);
  }, ms);
}

function tone(c, dest, { type, freq, peak, attack, decay, delay = 0, start = c.currentTime }) {
  const t0 = start + delay;
  const osc = c.createOscillator();
  const g = c.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  g.gain.setValueAtTime(0, t0);
  g.gain.linearRampToValueAtTime(peak, t0 + attack);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + attack + decay);
  osc.connect(g);
  g.connect(dest);
  osc.start(t0);
  const halt = t0 + attack + decay + 0.04;
  osc.stop(halt);
  osc.onended = () => {
    try {
      osc.disconnect();
      g.disconnect();
    } catch (e) {
      /* ignore */
    }
  };
  return halt;
}

function puff(c, dest, { freq, peak, attack, decay, delay = 0 }) {
  const t0 = c.currentTime + delay;
  const src = c.createBufferSource();
  const filter = c.createBiquadFilter();
  const g = c.createGain();
  src.buffer = getNoise(c);
  filter.type = "bandpass";
  filter.frequency.setValueAtTime(freq, t0);
  filter.Q.setValueAtTime(1.1, t0);
  g.gain.setValueAtTime(0, t0);
  g.gain.linearRampToValueAtTime(peak, t0 + attack);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + attack + decay);
  src.connect(filter);
  filter.connect(g);
  g.connect(dest);
  src.start(t0);
  const halt = t0 + attack + decay + 0.04;
  src.stop(halt);
  src.onended = () => {
    try {
      src.disconnect();
      filter.disconnect();
      g.disconnect();
    } catch (e) {
      /* ignore */
    }
  };
  return halt;
}

function pitchOf(index) {
  const i = ((Number(index) || 0) % PITCHES.length + PITCHES.length) % PITCHES.length;
  return PITCHES[i];
}

function play(kind, index) {
  if (typeof window === "undefined" || isSoundMuted()) return;
  const c = getCtx();
  if (!c || !master) return;
  resume(c);
  if (c.state === "suspended") return;

  const quiet = reduced();
  const vol = quiet ? 0.38 : 1;
  const trim = quiet ? 0.72 : 1;
  const freq = pitchOf(index);

  const bus = c.createGain();
  bus.gain.value = 1;
  bus.connect(master);
  stealOldest();

  let end = c.currentTime;
  if (kind === "hover") {
    // Soft mallet + a hint of air. ~160ms, low level, no click.
    end = Math.max(
      end,
      tone(c, bus, { type: "sine", freq, peak: 0.07 * vol, attack: 0.007, decay: 0.15 * trim }),
      tone(c, bus, { type: "sine", freq: freq * 2, peak: 0.018 * vol, attack: 0.005, decay: 0.08 * trim }),
      tone(c, bus, { type: "triangle", freq, peak: 0.012 * vol, attack: 0.006, decay: 0.11 * trim }),
      puff(c, bus, { freq: 2400, peak: 0.028 * vol, attack: 0.006, decay: 0.045 })
    );
  } else {
    // Confirmation: same family, a quiet fifth blooms in, slightly longer (~230ms).
    end = Math.max(
      end,
      tone(c, bus, { type: "sine", freq, peak: 0.09 * vol, attack: 0.008, decay: 0.18 * trim }),
      tone(c, bus, { type: "sine", freq: freq * 1.5, peak: 0.045 * vol, attack: 0.012, decay: 0.22 * trim, delay: 0.012 }),
      tone(c, bus, { type: "sine", freq: freq * 2, peak: 0.016 * vol, attack: 0.006, decay: 0.1 * trim }),
      puff(c, bus, { freq: 1600, peak: 0.022 * vol, attack: 0.008, decay: 0.07 })
    );
  }

  track(bus, end);
}

/** Mouse-enter on a letter card. `index` 0–7 picks the pentatonic step. */
export function playCardHover(index) {
  const now = typeof performance !== "undefined" ? performance.now() : Date.now();
  if (now - lastHoverAt < HOVER_GAP_MS) return;
  lastHoverAt = now;
  try {
    play("hover", index);
  } catch (e) {
    /* AudioContext unavailable or autoplay blocked */
  }
}

/** Click / tap that pins or unpins a card. Same scale, a little fuller. */
export function playCardFlip(index) {
  try {
    play("flip", index);
  } catch (e) {
    /* AudioContext unavailable or autoplay blocked */
  }
}
