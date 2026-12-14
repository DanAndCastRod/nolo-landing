export type WeatherMode = "clear" | "rain" | "storm";
export type RitualSfxKind = "fire" | "fox" | "deer" | "owl" | "thunder" | "phoenix";

/**
 * Ambiente sonoro procedural de fogata y efectos opt-in del Codice:
 * rumor grave del fuego, crujidos, lluvia, tormenta y reacciones sonoras
 * sintetizadas con Web Audio puro (cero archivos externos).
 */
export class CampfireAudio {
  private ctx: AudioContext;
  private master: GainNode;
  private crackleTimer: number | null = null;
  private owlTimer: number | null = null;
  private sizzleTimer: number | null = null;
  private rainGain: GainNode | null = null;
  private windGain: GainNode | null = null;
  private weather: WeatherMode = "clear";
  private disposed = false;

  constructor() {
    const Ctx =
      window.AudioContext ??
      (window as unknown as { webkitAudioContext: typeof AudioContext })
        .webkitAudioContext;
    this.ctx = new Ctx();

    this.master = this.ctx.createGain();
    this.master.gain.value = 0;
    this.master.connect(this.ctx.destination);

    this.buildFireBed();
    this.buildWind();
    this.buildRain();
    this.scheduleCrackles();
    this.scheduleOwl();
  }

  /** Lluvia: sabana de ruido agudo, silenciada hasta activar lluvia o tormenta. */
  private buildRain() {
    const src = this.ctx.createBufferSource();
    src.buffer = this.makeNoiseBuffer("white", 3);
    src.loop = true;

    const highpass = this.ctx.createBiquadFilter();
    highpass.type = "highpass";
    highpass.frequency.value = 1800;

    this.rainGain = this.ctx.createGain();
    this.rainGain.gain.value = 0;

    src.connect(highpass).connect(this.rainGain).connect(this.master);
    src.start();
  }

  /** Activa el clima de 3 niveles: noche clara, lluvia o tormenta electrica. */
  setWeather(mode: WeatherMode) {
    if (this.disposed || !this.rainGain) return;
    this.weather = mode;
    const now = this.ctx.currentTime;
    const rainTarget = mode === "storm" ? 0.24 : mode === "rain" ? 0.14 : 0;
    this.rainGain.gain.cancelScheduledValues(now);
    this.rainGain.gain.setValueAtTime(this.rainGain.gain.value, now);
    this.rainGain.gain.linearRampToValueAtTime(rainTarget, now + 1.2);

    if (this.windGain) {
      this.windGain.gain.cancelScheduledValues(now);
      this.windGain.gain.setValueAtTime(this.windGain.gain.value, now);
      this.windGain.gain.linearRampToValueAtTime(
        mode === "storm" ? 0.12 : 0.05,
        now + 1.2
      );
    }

    const wet = mode !== "clear";
    if (wet && this.sizzleTimer === null) this.scheduleSizzles();
    if (!wet && this.sizzleTimer !== null) {
      window.clearTimeout(this.sizzleTimer);
      this.sizzleTimer = null;
    }
  }

  /** Compatibilidad con interruptor binario previo. */
  setRain(on: boolean) {
    this.setWeather(on ? "rain" : "clear");
  }

  /** Siseos de gotas cayendo sobre las brasas mientras llueve. */
  private scheduleSizzles() {
    const fire = () => {
      if (this.disposed || this.weather === "clear") {
        this.sizzleTimer = null;
        return;
      }
      if (this.ctx.state === "running") {
        const now = this.ctx.currentTime;
        const dur = 0.15 + Math.random() * 0.35;
        const src = this.ctx.createBufferSource();
        src.buffer = this.makeNoiseBuffer("white", dur);
        const bandpass = this.ctx.createBiquadFilter();
        bandpass.type = "bandpass";
        bandpass.frequency.value = 4200 + Math.random() * 2000;
        bandpass.Q.value = 0.8;
        const gain = this.ctx.createGain();
        gain.gain.setValueAtTime(0.0001, now);
        gain.gain.exponentialRampToValueAtTime(0.05 + Math.random() * 0.1, now + 0.03);
        gain.gain.exponentialRampToValueAtTime(0.001, now + dur);
        src.connect(bandpass).connect(gain).connect(this.master);
        src.start(now);
        src.stop(now + dur + 0.01);
      }
      const pace = this.weather === "storm" ? 260 : 400;
      this.sizzleTimer = window.setTimeout(fire, pace + Math.random() * 1400);
    };
    fire();
  }

  /** Ululato ocasional de un buho entre los arboles. */
  private scheduleOwl() {
    const hoot = () => {
      if (this.disposed) return;
      if (this.ctx.state === "running") {
        this.playOwlHoot(0.06);
      }
      this.owlTimer = window.setTimeout(hoot, 14000 + Math.random() * 18000);
    };
    this.owlTimer = window.setTimeout(hoot, 8000 + Math.random() * 8000);
  }

  /** Ulular inmediato del buho centinela al enfocarlo o tocarlo. */
  playOwlHoot(level = 0.11) {
    if (this.disposed || this.ctx.state !== "running") return;
    const base = this.ctx.currentTime + 0.02;
    for (const [offset, freq, dur] of [
      [0, 408, 0.25],
      [0.36, 336, 0.48],
    ] as const) {
      const at = base + offset;
      const osc = this.ctx.createOscillator();
      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, at);
      osc.frequency.exponentialRampToValueAtTime(freq * 0.91, at + dur);
      const lowpass = this.ctx.createBiquadFilter();
      lowpass.type = "lowpass";
      lowpass.frequency.value = 920;
      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(0.0001, at);
      gain.gain.exponentialRampToValueAtTime(level, at + 0.05);
      gain.gain.exponentialRampToValueAtTime(0.0001, at + dur);
      osc.connect(lowpass).connect(gain).connect(this.master);
      osc.start(at);
      osc.stop(at + dur + 0.05);
    }
  }

  /** Crujido suave de ramas y pisadas del ciervo al detenerse en vigilia. */
  playDeerStep() {
    if (this.disposed || this.ctx.state !== "running") return;
    const base = this.ctx.currentTime;
    for (let i = 0; i < 3; i++) {
      const at = base + i * 0.14;
      const dur = 0.09 + Math.random() * 0.04;
      const src = this.ctx.createBufferSource();
      src.buffer = this.makeNoiseBuffer("brown", dur);
      const band = this.ctx.createBiquadFilter();
      band.type = "bandpass";
      band.frequency.value = 480 + i * 190;
      band.Q.value = 1.2;
      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(0.0001, at);
      gain.gain.exponentialRampToValueAtTime(0.22, at + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.001, at + dur);
      src.connect(band).connect(gain).connect(this.master);
      src.start(at);
      src.stop(at + dur + 0.02);
    }
  }

  /** Movimiento agil y brasa tibia al alertar a Vulpes. */
  playFoxRustle() {
    if (this.disposed || this.ctx.state !== "running") return;
    const now = this.ctx.currentTime;
    const dur = 0.24;
    const src = this.ctx.createBufferSource();
    src.buffer = this.makeNoiseBuffer("white", dur);
    const band = this.ctx.createBiquadFilter();
    band.type = "bandpass";
    band.frequency.setValueAtTime(950, now);
    band.frequency.exponentialRampToValueAtTime(2200, now + dur);
    band.Q.value = 1.8;
    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(0.11, now + 0.04);
    gain.gain.exponentialRampToValueAtTime(0.001, now + dur);
    src.connect(band).connect(gain).connect(this.master);
    src.start(now);
    src.stop(now + dur + 0.02);
  }

  /** Trueno seco + retumbo grave para tormenta electrica y relampagos lunares. */
  playThunder() {
    if (this.disposed || this.ctx.state !== "running") return;
    const now = this.ctx.currentTime;
    const dur = 1.45;
    const src = this.ctx.createBufferSource();
    src.buffer = this.makeNoiseBuffer("brown", dur);
    const lowpass = this.ctx.createBiquadFilter();
    lowpass.type = "lowpass";
    lowpass.frequency.setValueAtTime(620, now);
    lowpass.frequency.exponentialRampToValueAtTime(88, now + dur);
    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(0.55, now + 0.03);
    gain.gain.exponentialRampToValueAtTime(0.001, now + dur);
    src.connect(lowpass).connect(gain).connect(this.master);
    src.start(now);
    src.stop(now + dur + 0.05);
  }

  /** Rafaga ignea ascendente para el impulso y nova del Phoenix. */
  playPhoenixWhoosh() {
    if (this.disposed || this.ctx.state !== "running") return;
    const now = this.ctx.currentTime;
    const dur = 0.65;
    const src = this.ctx.createBufferSource();
    src.buffer = this.makeNoiseBuffer("white", dur);
    const band = this.ctx.createBiquadFilter();
    band.type = "bandpass";
    band.frequency.setValueAtTime(360, now);
    band.frequency.exponentialRampToValueAtTime(2400, now + dur * 0.6);
    band.frequency.exponentialRampToValueAtTime(700, now + dur);
    band.Q.value = 1.4;
    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(0.24, now + 0.12);
    gain.gain.exponentialRampToValueAtTime(0.001, now + dur);
    src.connect(band).connect(gain).connect(this.master);
    src.start(now);
    src.stop(now + dur + 0.03);
  }

  playSfx(kind: RitualSfxKind) {
    if (kind === "fire") this.stoke();
    else if (kind === "owl") this.playOwlHoot();
    else if (kind === "deer") this.playDeerStep();
    else if (kind === "fox") this.playFoxRustle();
    else if (kind === "thunder") this.playThunder();
    else if (kind === "phoenix") this.playPhoenixWhoosh();
  }

  /** Rumor grave y continuo de las brasas (ruido browniano filtrado). */
  private buildFireBed() {
    const src = this.ctx.createBufferSource();
    src.buffer = this.makeNoiseBuffer("brown", 3);
    src.loop = true;

    const lowpass = this.ctx.createBiquadFilter();
    lowpass.type = "lowpass";
    lowpass.frequency.value = 420;

    const gain = this.ctx.createGain();
    gain.gain.value = 0.5;

    src.connect(lowpass).connect(gain).connect(this.master);
    src.start();
  }

  /** Viento suave con vaiven lento (LFO sobre la ganancia y el filtro). */
  private buildWind() {
    const src = this.ctx.createBufferSource();
    src.buffer = this.makeNoiseBuffer("white", 3);
    src.loop = true;

    const bandpass = this.ctx.createBiquadFilter();
    bandpass.type = "bandpass";
    bandpass.frequency.value = 320;
    bandpass.Q.value = 0.6;

    const gain = this.ctx.createGain();
    gain.gain.value = 0.05;
    this.windGain = gain;

    const lfo = this.ctx.createOscillator();
    lfo.frequency.value = 0.07;
    const lfoDepth = this.ctx.createGain();
    lfoDepth.gain.value = 0.035;
    lfo.connect(lfoDepth).connect(gain.gain);

    const lfo2 = this.ctx.createOscillator();
    lfo2.frequency.value = 0.05;
    const lfo2Depth = this.ctx.createGain();
    lfo2Depth.gain.value = 140;
    lfo2.connect(lfo2Depth).connect(bandpass.frequency);

    src.connect(bandpass).connect(gain).connect(this.master);
    src.start();
    lfo.start();
    lfo2.start();
  }

  /** Chasquidos cortos de la lena, a intervalos aleatorios. */
  private scheduleCrackles() {
    const fire = () => {
      if (this.disposed) return;
      if (this.ctx.state === "running") {
        const now = this.ctx.currentTime;
        const dur = 0.02 + Math.random() * 0.06;

        const src = this.ctx.createBufferSource();
        src.buffer = this.makeNoiseBuffer("white", dur);

        const bandpass = this.ctx.createBiquadFilter();
        bandpass.type = "bandpass";
        bandpass.frequency.value = 1200 + Math.random() * 3200;
        bandpass.Q.value = 1.5;

        const gain = this.ctx.createGain();
        const peak = 0.08 + Math.random() * 0.4;
        gain.gain.setValueAtTime(peak, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + dur);

        src.connect(bandpass).connect(gain).connect(this.master);
        src.start(now);
        src.stop(now + dur + 0.01);
      }
      this.crackleTimer = window.setTimeout(fire, 50 + Math.random() * 350);
    };
    fire();
  }

  private makeNoiseBuffer(type: "white" | "brown", seconds: number) {
    const length = Math.max(1, Math.floor(this.ctx.sampleRate * seconds));
    const buffer = this.ctx.createBuffer(1, length, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    let last = 0;
    for (let i = 0; i < length; i++) {
      const white = Math.random() * 2 - 1;
      if (type === "white") {
        data[i] = white;
      } else {
        last = (last + 0.02 * white) / 1.02;
        data[i] = last * 3.5;
      }
    }
    return buffer;
  }

  /** Rafaga de chasquidos al avivar el fuego (tocar la fogata). */
  stoke() {
    if (this.disposed || this.ctx.state !== "running") return;
    for (let i = 0; i < 8; i++) {
      const at = this.ctx.currentTime + Math.random() * 0.5;
      const dur = 0.02 + Math.random() * 0.05;

      const src = this.ctx.createBufferSource();
      src.buffer = this.makeNoiseBuffer("white", dur);

      const bandpass = this.ctx.createBiquadFilter();
      bandpass.type = "bandpass";
      bandpass.frequency.value = 1500 + Math.random() * 3500;
      bandpass.Q.value = 1.5;

      const gain = this.ctx.createGain();
      const peak = 0.2 + Math.random() * 0.5;
      gain.gain.setValueAtTime(peak, at);
      gain.gain.exponentialRampToValueAtTime(0.001, at + dur);

      src.connect(bandpass).connect(gain).connect(this.master);
      src.start(at);
      src.stop(at + dur + 0.01);
    }
  }

  async resume() {
    if (this.disposed) return;
    await this.ctx.resume();
    const now = this.ctx.currentTime;
    this.master.gain.cancelScheduledValues(now);
    this.master.gain.setValueAtTime(this.master.gain.value, now);
    this.master.gain.linearRampToValueAtTime(1, now + 1.2);
    window.dispatchEvent(
      new CustomEvent("nolo:audio-active", { detail: { source: "campfire", active: true } })
    );
  }

  pause() {
    if (this.disposed) return;
    const now = this.ctx.currentTime;
    this.master.gain.cancelScheduledValues(now);
    this.master.gain.setValueAtTime(this.master.gain.value, now);
    this.master.gain.linearRampToValueAtTime(0, now + 0.4);
    window.dispatchEvent(
      new CustomEvent("nolo:audio-active", { detail: { source: "campfire", active: false } })
    );
    window.setTimeout(() => {
      if (!this.disposed && this.ctx.state === "running") this.ctx.suspend();
    }, 500);
  }

  dispose() {
    this.disposed = true;
    if (this.crackleTimer !== null) window.clearTimeout(this.crackleTimer);
    if (this.owlTimer !== null) window.clearTimeout(this.owlTimer);
    if (this.sizzleTimer !== null) window.clearTimeout(this.sizzleTimer);
    window.dispatchEvent(
      new CustomEvent("nolo:audio-active", { detail: { source: "campfire", active: false } })
    );
    this.ctx.close();
  }
}

// Sintetizador ligero compartido para SFX opt-in cuando el audio del album esta sonando sin fogata
let sharedSfxCtx: AudioContext | null = null;

export function playStandaloneRitualSfx(kind: RitualSfxKind) {
  if (typeof window === "undefined") return;
  const Ctx =
    window.AudioContext ??
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctx) return;
  if (!sharedSfxCtx) sharedSfxCtx = new Ctx();
  if (sharedSfxCtx.state === "suspended") {
    void sharedSfxCtx.resume();
  }
  const ctx = sharedSfxCtx;
  const now = ctx.currentTime;

  const makeNoise = (dur: number, brown = false) => {
    const len = Math.max(1, Math.floor(ctx.sampleRate * dur));
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const ch = buf.getChannelData(0);
    let last = 0;
    for (let i = 0; i < len; i++) {
      const w = Math.random() * 2 - 1;
      if (brown) {
        last = (last + 0.02 * w) / 1.02;
        ch[i] = last * 3.2;
      } else {
        ch[i] = w;
      }
    }
    const src = ctx.createBufferSource();
    src.buffer = buf;
    return src;
  };

  if (kind === "owl") {
    for (const [off, freq, dur] of [
      [0, 405, 0.24],
      [0.34, 332, 0.44],
    ] as const) {
      const osc = ctx.createOscillator();
      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, now + off);
      osc.frequency.exponentialRampToValueAtTime(freq * 0.91, now + off + dur);
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.0001, now + off);
      gain.gain.exponentialRampToValueAtTime(0.09, now + off + 0.05);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + off + dur);
      osc.connect(gain).connect(ctx.destination);
      osc.start(now + off);
      osc.stop(now + off + dur + 0.04);
    }
  } else if (kind === "thunder") {
    const dur = 1.25;
    const src = makeNoise(dur, true);
    const lp = ctx.createBiquadFilter();
    lp.type = "lowpass";
    lp.frequency.setValueAtTime(560, now);
    lp.frequency.exponentialRampToValueAtTime(85, now + dur);
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(0.32, now + 0.03);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);
    src.connect(lp).connect(gain).connect(ctx.destination);
    src.start(now);
    src.stop(now + dur + 0.04);
  } else if (kind === "phoenix") {
    const dur = 0.6;
    const src = makeNoise(dur, false);
    const bp = ctx.createBiquadFilter();
    bp.type = "bandpass";
    bp.frequency.setValueAtTime(380, now);
    bp.frequency.exponentialRampToValueAtTime(2200, now + 0.32);
    bp.frequency.exponentialRampToValueAtTime(680, now + dur);
    bp.Q.value = 1.4;
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(0.18, now + 0.1);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);
    src.connect(bp).connect(gain).connect(ctx.destination);
    src.start(now);
    src.stop(now + dur + 0.03);
  } else if (kind === "deer" || kind === "fox" || kind === "fire") {
    const dur = 0.24;
    const src = makeNoise(dur, kind === "deer");
    const bp = ctx.createBiquadFilter();
    bp.type = "bandpass";
    bp.frequency.value = kind === "deer" ? 620 : kind === "fox" ? 1500 : 2100;
    bp.Q.value = 1.3;
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(0.14, now + 0.03);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);
    src.connect(bp).connect(gain).connect(ctx.destination);
    src.start(now);
    src.stop(now + dur + 0.03);
  }
}
