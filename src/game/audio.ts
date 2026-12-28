// Procedural Web Audio API synthesizer for lush enchanted forest acoustics:
// breeze rustling, distant birdsong, rushing river water, wooden knocks, rope tension, insect buzz, and Spring of Life chimes.
// Zero external audio files — 100% offline with zero 404s.

type AmbienceMode = 'forest' | 'river' | 'wind' | 'twilight' | 'spring';

class SoundEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private noiseGain: GainNode | null = null;
  private noiseFilter: BiquadFilterNode | null = null;
  private muted = false;
  private mode: AmbienceMode = 'forest';
  private chirpTimer = 0;

  public init() {
    if (this.ctx) {
      if (this.ctx.state === 'suspended') {
        void this.ctx.resume();
      }
      return;
    }
    const AudioCtx =
      window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;

    this.ctx = new AudioCtx();
    this.masterGain = this.ctx.createGain();
    this.masterGain.gain.value = this.muted ? 0 : 0.45;
    this.masterGain.connect(this.ctx.destination);

    // Filtered pink-ish noise buffer for wind / leaves / river ambience
    const bufferSize = this.ctx.sampleRate * 3;
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    let b0 = 0, b1 = 0, b2 = 0;
    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;
      b0 = 0.997 * b0 + white * 0.029;
      b1 = 0.985 * b1 + white * 0.032;
      b2 = 0.950 * b2 + white * 0.048;
      data[i] = (b0 + b1 + b2 + white * 0.02) * 0.55;
    }

    const noiseSrc = this.ctx.createBufferSource();
    noiseSrc.buffer = buffer;
    noiseSrc.loop = true;

    this.noiseFilter = this.ctx.createBiquadFilter();
    this.noiseFilter.type = 'bandpass';
    this.noiseFilter.frequency.value = 380;
    this.noiseFilter.Q.value = 0.65;

    this.noiseGain = this.ctx.createGain();
    this.noiseGain.gain.value = 0.09;

    noiseSrc.connect(this.noiseFilter);
    this.noiseFilter.connect(this.noiseGain);
    this.noiseGain.connect(this.masterGain);
    noiseSrc.start();

    this.applyMode();
    if (!this.chirpTimer) {
      this.chirpTimer = window.setInterval(() => {
        if (this.muted || !this.ctx || document.hidden) return;
        if (this.mode === 'forest' || this.mode === 'spring') {
          if (Math.random() < 0.48) this.playBirdChirp();
        }
      }, 4200);
    }
  }

  public setMuted(mute: boolean) {
    this.muted = mute;
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(mute ? 0 : 0.45, this.ctx.currentTime, 0.05);
    }
  }

  public isMuted() {
    return this.muted;
  }

  public setAmbience(mode: AmbienceMode) {
    this.mode = mode;
    this.applyMode();
  }

  // Backward-compatible alias
  public setUnderwaterDepth(inWater: boolean) {
    this.setAmbience(inWater ? 'river' : 'forest');
  }

  private applyMode() {
    if (!this.noiseFilter || !this.noiseGain || !this.ctx) return;
    const now = this.ctx.currentTime;
    if (this.mode === 'river') {
      this.noiseFilter.frequency.setTargetAtTime(620, now, 0.4);
      this.noiseGain.gain.setTargetAtTime(0.16, now, 0.4);
    } else if (this.mode === 'wind') {
      this.noiseFilter.frequency.setTargetAtTime(480, now, 0.35);
      this.noiseGain.gain.setTargetAtTime(0.2, now, 0.35);
    } else if (this.mode === 'twilight') {
      this.noiseFilter.frequency.setTargetAtTime(240, now, 0.4);
      this.noiseGain.gain.setTargetAtTime(0.08, now, 0.4);
    } else if (this.mode === 'spring') {
      this.noiseFilter.frequency.setTargetAtTime(520, now, 0.4);
      this.noiseGain.gain.setTargetAtTime(0.11, now, 0.4);
    } else {
      this.noiseFilter.frequency.setTargetAtTime(360, now, 0.4);
      this.noiseGain.gain.setTargetAtTime(0.075, now, 0.4);
    }
  }

  public playTone(freq: number, duration = 0.22, type: OscillatorType = 'sine', volume = 0.24) {
    if (this.muted) return;
    this.init();
    if (!this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(volume, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  public playBirdChirp() {
    if (this.muted || !this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;
    const base = 1850 + Math.random() * 900;
    for (let i = 0; i < 2; i++) {
      const t = now + i * 0.14;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(base, t);
      osc.frequency.exponentialRampToValueAtTime(base * 1.28, t + 0.06);
      osc.frequency.exponentialRampToValueAtTime(base * 0.92, t + 0.11);
      gain.gain.setValueAtTime(0.001, t);
      gain.gain.exponentialRampToValueAtTime(0.032, t + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.12);
      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start(t);
      osc.stop(t + 0.13);
    }
  }

  public playSensorChime(index: number) {
    // Warm pentatonic forest harp/marimba chord
    const scale = [392.0, 440.0, 523.25, 587.33, 659.25, 783.99, 880.0];
    const freq = scale[index % scale.length];
    this.playTone(freq, 0.36, 'triangle', 0.28);
    this.playTone(freq * 2, 0.18, 'sine', 0.1);
  }

  public playMechanicalClunk(pitch = 135) {
    // Warm woody knock / stone lock thud
    if (this.muted) return;
    this.init();
    if (!this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(pitch, now);
    osc.frequency.exponentialRampToValueAtTime(52, now + 0.085);
    gain.gain.setValueAtTime(0.28, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.1);
    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.11);
  }

  public playRopePull() {
    this.playMechanicalClunk(180);
    setTimeout(() => this.playTone(320, 0.12, 'triangle', 0.14), 50);
  }

  public playShieldDeflect() {
    this.playTone(540, 0.16, 'triangle', 0.22);
    this.playTone(810, 0.18, 'sine', 0.14);
  }

  public playInsectBuzz() {
    this.playTone(185, 0.18, 'sawtooth', 0.08);
  }

  public playError() {
    this.playTone(196, 0.2, 'triangle', 0.24);
    setTimeout(() => this.playTone(164.8, 0.26, 'triangle', 0.22), 110);
  }

  public playSuccess() {
    const notes = [392.0, 493.88, 587.33, 783.99, 987.77];
    notes.forEach((n, idx) => {
      setTimeout(() => this.playTone(n, 0.42, 'triangle', 0.22), idx * 95);
    });
  }
}

export const soundEngine = new SoundEngine();
