/**
 * Efectos de sonido sintetizados con Web Audio (sin archivos externos).
 * El AudioContext solo puede iniciarse tras un gesto del usuario, por eso
 * se crea de forma perezosa en `unlock()`.
 */
export class GameAudio {
  constructor() {
    this.ctx = null;
    this.master = null;
    /** Volumen global (0..1) y silencio; afectan a efectos y música. */
    this.volume = 0.5;
    this.muted = false;
  }

  /** Cambia el volumen global (0..1). */
  setVolume(value) {
    this.volume = Math.min(1, Math.max(0, value));
    this.applyGain();
  }

  /** Alterna el silencio global y devuelve si quedó silenciado. */
  toggleMute() {
    this.muted = !this.muted;
    this.applyGain();
    return this.muted;
  }

  applyGain() {
    if (this.master) this.master.gain.value = this.muted ? 0 : this.volume;
  }

  /** Crea o reanuda el contexto de audio. Llamar desde un evento de usuario. */
  unlock() {
    if (!this.ctx) {
      this.ctx = new AudioContext();
      this.master = this.ctx.createGain();
      this.applyGain();
      this.master.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') this.ctx.resume();
  }

  /** Reproduce un efecto por nombre: hit, throw, slam, zap, pickup, blip, tvOn, victory y los del Acto 1
   * (punch, kick, hurt, kill, coin, clang). */
  play(name) {
    if (!this.ctx) return;
    this[name]?.();
  }

  /** Oscilador con barrido de frecuencia y envolvente de volumen. */
  tone({ type = 'sine', from, to = from, dur, gain = 0.4, delay = 0 }) {
    const t = this.ctx.currentTime + delay;
    const osc = this.ctx.createOscillator();
    const amp = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(from, t);
    osc.frequency.exponentialRampToValueAtTime(Math.max(to, 1), t + dur);
    amp.gain.setValueAtTime(gain, t);
    amp.gain.exponentialRampToValueAtTime(0.001, t + dur);
    osc.connect(amp).connect(this.master);
    osc.start(t);
    osc.stop(t + dur);
  }

  /** Ruido blanco filtrado (impactos, golpes de aire). */
  noise({ dur, gain = 0.4, cutoff = 1200, delay = 0 }) {
    const t = this.ctx.currentTime + delay;
    const buffer = this.ctx.createBuffer(1, Math.ceil(this.ctx.sampleRate * dur), this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
    const src = this.ctx.createBufferSource();
    const filter = this.ctx.createBiquadFilter();
    const amp = this.ctx.createGain();
    src.buffer = buffer;
    filter.type = 'lowpass';
    filter.frequency.value = cutoff;
    amp.gain.setValueAtTime(gain, t);
    amp.gain.exponentialRampToValueAtTime(0.001, t + dur);
    src.connect(filter).connect(amp).connect(this.master);
    src.start(t);
  }

  hit() {
    this.tone({ type: 'square', from: 220, to: 60, dur: 0.18, gain: 0.35 });
    this.noise({ dur: 0.15, cutoff: 2500, gain: 0.3 });
  }

  throw() {
    this.noise({ dur: 0.22, cutoff: 3000, gain: 0.2 });
    this.tone({ type: 'sine', from: 300, to: 700, dur: 0.2, gain: 0.15 });
  }

  slam() {
    this.tone({ type: 'sine', from: 120, to: 30, dur: 0.6, gain: 0.7 });
    this.noise({ dur: 0.5, cutoff: 600, gain: 0.5 });
  }

  zap() {
    this.tone({ type: 'sawtooth', from: 1800, to: 200, dur: 0.25, gain: 0.25 });
    this.noise({ dur: 0.2, cutoff: 6000, gain: 0.15 });
  }

  /** Parte de la tele recogida: arpegio corto y brillante. */
  pickup() {
    [659, 880, 1319].forEach((f, i) => this.tone({ type: 'triangle', from: f, dur: 0.22, gain: 0.28, delay: i * 0.08 }));
  }

  /** Cada línea de diálogo: un piquito suave. */
  blip() {
    this.tone({ type: 'square', from: 520, to: 440, dur: 0.06, gain: 0.08 });
  }

  /** La tele vieja enciende: estática y zumbido que sube. */
  tvOn() {
    this.noise({ dur: 0.9, cutoff: 5000, gain: 0.3 });
    this.tone({ type: 'sawtooth', from: 60, to: 900, dur: 0.7, gain: 0.18 });
  }

  /** Golpe de puño del arcade: chasquido corto de onda cuadrada. */
  punch() {
    this.tone({ type: 'square', from: 260, to: 110, dur: 0.09, gain: 0.22 });
    this.noise({ dur: 0.06, cutoff: 3500, gain: 0.18 });
  }

  /** Patada del arcade: más grave y larga que el puño. */
  kick() {
    this.tone({ type: 'square', from: 170, to: 45, dur: 0.16, gain: 0.3 });
    this.noise({ dur: 0.12, cutoff: 1800, gain: 0.25 });
  }

  /** El jugador recibe un golpe. */
  hurt() {
    this.tone({ type: 'sawtooth', from: 420, to: 90, dur: 0.22, gain: 0.25 });
  }

  /** Un enemigo cae para siempre. */
  kill() {
    [520, 390, 260, 130].forEach((f, i) => this.tone({ type: 'square', from: f, dur: 0.09, gain: 0.2, delay: i * 0.07 }));
  }

  /** Moneda / cuenta del CONTINUE: dos notas agudas. */
  coin() {
    this.tone({ type: 'square', from: 988, dur: 0.07, gain: 0.18 });
    this.tone({ type: 'square', from: 1319, dur: 0.18, gain: 0.18, delay: 0.07 });
  }

  /** Golpe que no hace nada (rebote metálico). */
  clang() {
    this.tone({ type: 'triangle', from: 1200, to: 800, dur: 0.14, gain: 0.25 });
    this.tone({ type: 'square', from: 2400, to: 1600, dur: 0.06, gain: 0.08 });
  }

  victory() {
    [523, 659, 784, 1047].forEach((f, i) => {
      this.tone({ type: 'triangle', from: f, dur: 0.45, gain: 0.3, delay: i * 0.16 });
    });
  }
}
