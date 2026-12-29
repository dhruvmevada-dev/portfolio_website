/** Sounds of the skill range, made in the browser so there is nothing to download. */
export class RangeSound {
  on = true;
  private context: AudioContext | null = null;

  /** Browsers only allow sound after a click or key press, so this is called from one. */
  wake() {
    try {
      this.context ??= new AudioContext();
      void this.context.resume().catch(() => {});
    } catch {
      // No audio here: the game plays silently.
    }
  }

  blip(frequency: number, length: number, volume: number, delay = 0) {
    this.tone("sine", frequency, frequency * 1.25, length, volume, delay);
  }

  /** Rising hum while the blaster charges */
  charge(length: number) {
    const ac = this.context;
    if (!ac || !this.on) return;
    const now = ac.currentTime;
    const oscillator = ac.createOscillator();
    const gain = ac.createGain();
    oscillator.type = "triangle";
    oscillator.frequency.setValueAtTime(110, now);
    oscillator.frequency.exponentialRampToValueAtTime(880, now + length);
    gain.gain.setValueAtTime(0.01, now);
    gain.gain.linearRampToValueAtTime(0.13, now + length * 0.95);
    gain.gain.linearRampToValueAtTime(0, now + length);
    oscillator.connect(gain).connect(ac.destination);
    oscillator.start(now);
    oscillator.stop(now + length);
  }

  boom() {
    const ac = this.context;
    if (!ac || !this.on) return;
    this.tone("sine", 170, 32, 0.5, 0.4);
    this.tone("sawtooth", 420, 50, 0.22, 0.1);
    const buffer = ac.createBuffer(1, Math.floor(ac.sampleRate * 0.4), ac.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / data.length) ** 3;
    const noise = ac.createBufferSource();
    const filter = ac.createBiquadFilter();
    const gain = ac.createGain();
    noise.buffer = buffer;
    filter.type = "lowpass";
    filter.frequency.value = 1400;
    gain.gain.value = 0.3;
    noise.connect(filter).connect(gain).connect(ac.destination);
    noise.start();
  }

  dispose() {
    void this.context?.close().catch(() => {});
    this.context = null;
  }

  private tone(type: OscillatorType, from: number, to: number, length: number, volume: number, delay = 0) {
    const ac = this.context;
    if (!ac || !this.on) return;
    const start = ac.currentTime + delay;
    const oscillator = ac.createOscillator();
    const gain = ac.createGain();
    oscillator.type = type;
    oscillator.frequency.setValueAtTime(from, start);
    oscillator.frequency.exponentialRampToValueAtTime(to, start + length);
    gain.gain.setValueAtTime(volume, start);
    gain.gain.exponentialRampToValueAtTime(0.0005, start + length);
    oscillator.connect(gain).connect(ac.destination);
    oscillator.start(start);
    oscillator.stop(start + length);
  }
}
