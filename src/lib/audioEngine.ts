import { RealmId } from '../data/urjaData';

/**
 * Zero-dependency Web Audio API procedural soundscape + tactile UI clicks.
 * Muted by default until the user toggles [ SOUND ] in the HUD.
 */
class AudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private padGain: GainNode | null = null;
  private noiseGain: GainNode | null = null;
  private noiseFilter: BiquadFilterNode | null = null;
  private droneOsc1: OscillatorNode | null = null;
  private droneOsc2: OscillatorNode | null = null;
  private enabled = false;
  private currentRealm: RealmId = 'aadi';

  public isEnabled(): boolean {
    return this.enabled;
  }

  public toggle(): boolean {
    if (!this.ctx) {
      this.init();
    }
    this.enabled = !this.enabled;
    if (this.ctx && this.masterGain) {
      if (this.enabled && this.ctx.state === 'suspended') {
        void this.ctx.resume();
      }
      const now = this.ctx.currentTime;
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.setTargetAtTime(this.enabled ? 0.24 : 0.0, now, 0.25);
      if (this.enabled) {
        this.playClick(620);
      }
    }
    return this.enabled;
  }

  private init(): void {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;

    this.ctx = new AudioCtx();
    this.masterGain = this.ctx.createGain();
    this.masterGain.gain.value = 0;
    this.masterGain.connect(this.ctx.destination);

    // Filtered pink-ish wind noise generator
    const bufferSize = this.ctx.sampleRate * 3;
    const noiseBuffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = noiseBuffer.getChannelData(0);
    let b0 = 0;
    let b1 = 0;
    let b2 = 0;
    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;
      b0 = 0.99765 * b0 + white * 0.099046;
      b1 = 0.963 * b1 + white * 0.2965164;
      b2 = 0.57 * b2 + white * 1.0526913;
      data[i] = (b0 + b1 + b2 + white * 0.1848) * 0.04;
    }

    const noiseSource = this.ctx.createBufferSource();
    noiseSource.buffer = noiseBuffer;
    noiseSource.loop = true;

    this.noiseFilter = this.ctx.createBiquadFilter();
    this.noiseFilter.type = 'bandpass';
    this.noiseFilter.frequency.value = 340;
    this.noiseFilter.Q.value = 1.2;

    this.noiseGain = this.ctx.createGain();
    this.noiseGain.gain.value = 0.35;

    noiseSource.connect(this.noiseFilter);
    this.noiseFilter.connect(this.noiseGain);
    this.noiseGain.connect(this.masterGain);
    noiseSource.start();

    // Harmonic ambient pad
    this.padGain = this.ctx.createGain();
    this.padGain.gain.value = 0.09;
    this.padGain.connect(this.masterGain);

    this.droneOsc1 = this.ctx.createOscillator();
    this.droneOsc1.type = 'sine';
    this.droneOsc1.frequency.value = 110; // A2

    this.droneOsc2 = this.ctx.createOscillator();
    this.droneOsc2.type = 'triangle';
    this.droneOsc2.frequency.value = 164.81; // E3

    const padFilter = this.ctx.createBiquadFilter();
    padFilter.type = 'lowpass';
    padFilter.frequency.value = 420;

    this.droneOsc1.connect(padFilter);
    this.droneOsc2.connect(padFilter);
    padFilter.connect(this.padGain);

    this.droneOsc1.start();
    this.droneOsc2.start();
  }

  public setRealm(realm: RealmId): void {
    if (realm === this.currentRealm) return;
    this.currentRealm = realm;
    if (!this.ctx || !this.noiseFilter || !this.droneOsc1 || !this.droneOsc2 || !this.padGain) return;

    const now = this.ctx.currentTime;
    const profiles: Record<RealmId, { f1: number; f2: number; windHz: number; padVol: number }> = {
      aadi: { f1: 110, f2: 164.81, windHz: 320, padVol: 0.08 },
      virasat: { f1: 130.81, f2: 196.0, windHz: 480, padVol: 0.09 },
      udaan: { f1: 98.0, f2: 146.83, windHz: 210, padVol: 0.13 },
      vijay: { f1: 146.83, f2: 220.0, windHz: 620, padVol: 0.11 },
    };
    const p = profiles[realm];
    this.droneOsc1.frequency.setTargetAtTime(p.f1, now, 1.2);
    this.droneOsc2.frequency.setTargetAtTime(p.f2, now, 1.2);
    this.noiseFilter.frequency.setTargetAtTime(p.windHz, now, 1.2);
    this.padGain.gain.setTargetAtTime(p.padVol, now, 1.0);
  }

  public playClick(freq = 540): void {
    if (!this.enabled || !this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now);
    osc.frequency.exponentialRampToValueAtTime(freq * 0.65, now + 0.055);
    gain.gain.setValueAtTime(0.14, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.06);
    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.07);
  }

  public playChime(): void {
    if (!this.enabled || !this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;
    [523.25, 659.25, 783.99].forEach((freq, i) => {
      if (!this.ctx || !this.masterGain) return;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + i * 0.06);
      gain.gain.setValueAtTime(0.09, now + i * 0.06);
      gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.06 + 0.35);
      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start(now + i * 0.06);
      osc.stop(now + i * 0.06 + 0.36);
    });
  }
}

export const audioEngine = new AudioEngine();
