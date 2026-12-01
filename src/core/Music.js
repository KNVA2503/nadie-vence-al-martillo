import { TRACKS } from '../data/musicTracks.js';
import { noteFreq } from './notes.js';

/** Pasos por compás (semicorcheas) y margen de programación por adelantado (s). */
const STEPS_PER_BAR = 16;
const LOOKAHEAD = 0.25;
const TICK_MS = 50;
/** Volumen de la música respecto a los efectos y duración del fundido (s). */
const BUS_GAIN = 0.32;
const FADE = 0.35;
const TIE = Symbol('tie');

/**
 * Convierte los compases de texto de un canal en celdas, una por paso:
 * `{ token, steps }` donde empieza una nota, `TIE` donde la anterior sigue y `null` en silencio.
 */
export function parseChannel(channel) {
  const cells = [];
  let held = null;
  for (const bar of channel.bars) {
    const tokens = bar.trim().split(/\s+/);
    if (tokens.length !== STEPS_PER_BAR) throw new Error(`Se esperaban ${STEPS_PER_BAR} pasos: "${bar}"`);
    for (const token of tokens) {
      if (token === '_') {
        if (held) held.steps++;
        cells.push(TIE);
      } else {
        held = token === '.' ? null : { token, steps: 1 };
        cells.push(held);
      }
    }
  }
  return cells;
}

/**
 * Música procedural con Web Audio: un secuenciador sencillo que programa notas
 * de osciladores (cuadrada, triángulo, sierra) y percusión de ruido por canal.
 * Usa el contexto y el volumen global de GameAudio; empieza tras el primer gesto.
 */
export class Music {
  /** @param {import('./Audio.js').GameAudio} audio */
  constructor(audio) {
    this.audio = audio;
    this.requested = null;
    this.intensity = 0;
    this.track = null;
    this.bus = null;
    this.timer = null;
    this.noise = null;
    this.compiled = new Map();
  }

  /** Cambia a la pista indicada (ignora si ya suena). Espera al primer gesto del usuario. */
  play(name) {
    if (name === this.requested) return;
    if (!TRACKS[name]) throw new Error(`Pista desconocida: ${name}`);
    this.requested = name;
    this.intensity = 0;
    this.begin();
  }

  /** Reintenta arrancar tras desbloquear el audio. */
  resume() {
    if (this.requested && !this.track) this.begin();
  }

  /** Intensidad 0..1: acelera el tempo y activa los canales con `from`. */
  setIntensity(value) {
    this.intensity = Math.min(1, Math.max(0, value));
  }

  /** Detiene el secuenciador actual con un fundido de salida. */
  halt() {
    clearInterval(this.timer);
    this.timer = null;
    this.track = null;
    const bus = this.bus;
    if (!bus) return;
    const now = this.audio.ctx.currentTime;
    bus.gain.cancelScheduledValues(now);
    bus.gain.setValueAtTime(bus.gain.value, now);
    bus.gain.linearRampToValueAtTime(0, now + FADE);
    setTimeout(() => bus.disconnect(), FADE * 1000 + 100);
    this.bus = null;
  }

  begin() {
    const { ctx, master } = this.audio;
    if (!ctx) return;
    this.halt();
    this.track = this.compile(this.requested);
    this.bus = ctx.createGain();
    this.bus.gain.setValueAtTime(0, ctx.currentTime);
    this.bus.gain.linearRampToValueAtTime(BUS_GAIN, ctx.currentTime + 0.2);
    this.bus.connect(master);
    this.step = 0;
    this.nextTime = ctx.currentTime + 0.1;
    this.timer = setInterval(() => this.tick(), TICK_MS);
  }

  compile(name) {
    if (!this.compiled.has(name)) {
      const source = TRACKS[name];
      this.compiled.set(name, { ...source, channels: source.channels.map((c) => ({ ...c, cells: parseChannel(c) })) });
    }
    return this.compiled.get(name);
  }

  /** Duración de un paso (s) con el tempo actual. */
  get stepSeconds() {
    const boost = 1 + (this.track.tempoBoost ?? 0) * this.intensity;
    return 60 / (this.track.bpm * boost) / 4;
  }

  tick() {
    const { ctx } = this.audio;
    // Si la pestaña estuvo dormida, no recuperar el tiempo perdido de golpe
    this.nextTime = Math.max(this.nextTime, ctx.currentTime - 0.05);
    while (this.nextTime < ctx.currentTime + LOOKAHEAD) {
      const dur = this.stepSeconds;
      this.scheduleStep(this.step, this.nextTime, dur);
      this.nextTime += dur;
      this.step++;
    }
  }

  scheduleStep(step, time, stepDur) {
    for (const channel of this.track.channels) {
      if ((channel.from ?? 0) > this.intensity) continue;
      const cell = channel.cells[step % channel.cells.length];
      if (!cell || cell === TIE) continue;
      if (channel.wave === 'drums') this.drum(cell.token, time, channel.gain);
      else this.note(channel, noteFreq(cell.token), time, cell.steps * stepDur * channel.gate);
    }
  }

  /** Nota con ataque corto y caída hacia el final de su duración. */
  note({ wave, gain }, freq, time, dur) {
    const { ctx } = this.audio;
    const osc = ctx.createOscillator();
    const amp = ctx.createGain();
    osc.type = wave;
    osc.frequency.setValueAtTime(freq, time);
    amp.gain.setValueAtTime(0.0001, time);
    amp.gain.linearRampToValueAtTime(gain, time + 0.008);
    amp.gain.setValueAtTime(gain, time + Math.max(0.01, dur - 0.04));
    amp.gain.linearRampToValueAtTime(0.0001, time + dur + 0.03);
    osc.connect(amp).connect(this.bus);
    osc.start(time);
    osc.stop(time + dur + 0.05);
  }

  /** Percusión: k = bombo (seno que cae), s = caja (ruido), h = hi-hat (ruido agudo). */
  drum(kind, time, gain) {
    if (kind === 'k') {
      const { ctx } = this.audio;
      const osc = ctx.createOscillator();
      const amp = ctx.createGain();
      osc.frequency.setValueAtTime(160, time);
      osc.frequency.exponentialRampToValueAtTime(40, time + 0.12);
      amp.gain.setValueAtTime(gain, time);
      amp.gain.exponentialRampToValueAtTime(0.001, time + 0.16);
      osc.connect(amp).connect(this.bus);
      osc.start(time);
      osc.stop(time + 0.18);
    } else if (kind === 's') {
      this.noiseHit(time, 0.13, 1800, 'bandpass', gain * 0.7);
    } else {
      this.noiseHit(time, 0.04, 7000, 'highpass', gain * 0.35);
    }
  }

  noiseHit(time, dur, frequency, type, gain) {
    const { ctx } = this.audio;
    const src = ctx.createBufferSource();
    const filter = ctx.createBiquadFilter();
    const amp = ctx.createGain();
    src.buffer = this.noiseBuffer();
    filter.type = type;
    filter.frequency.value = frequency;
    amp.gain.setValueAtTime(gain, time);
    amp.gain.exponentialRampToValueAtTime(0.001, time + dur);
    src.connect(filter).connect(amp).connect(this.bus);
    src.start(time);
    src.stop(time + dur + 0.02);
  }

  /** Medio segundo de ruido blanco, compartido por toda la percusión. */
  noiseBuffer() {
    if (!this.noise) {
      const { ctx } = this.audio;
      this.noise = ctx.createBuffer(1, ctx.sampleRate / 2, ctx.sampleRate);
      const data = this.noise.getChannelData(0);
      for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
    }
    return this.noise;
  }
}
