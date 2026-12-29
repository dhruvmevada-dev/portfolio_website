/** Mechanical keyboard clicks, made in the browser so there is nothing to download. */
let context: AudioContext | null = null;
let noise: AudioBuffer | null = null;

export type Key = "key" | "space" | "enter" | "delete";
const TONE: Record<Key, { pitch: number; thump: number; volume: number }> = {
  key: { pitch: 2600, thump: 190, volume: 0.32 },
  delete: { pitch: 2100, thump: 170, volume: 0.32 },
  space: { pitch: 1500, thump: 120, volume: 0.42 },
  enter: { pitch: 1300, thump: 95, volume: 0.55 },
};

/** Call from a click or key press: browsers keep a page silent until then. */
export function keySound(key: Key) {
  try {
    context ??= new AudioContext();
    if (context.state === "running") strike(context, key);
    else
      void context
        .resume()
        .then(() => strike(context!, key))
        .catch(() => {});
  } catch {
    // No audio here: typing stays silent.
  }
}

function strike(ac: AudioContext, key: Key) {
  const { pitch, thump, volume } = TONE[key];
  const now = ac.currentTime;
  if (!noise) {
    noise = ac.createBuffer(1, Math.floor(ac.sampleRate * 0.04), ac.sampleRate);
    const data = noise.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / data.length) ** 4;
  }
  // No two presses sound quite the same.
  const vary = 0.88 + Math.random() * 0.24;

  const click = ac.createBufferSource();
  const filter = ac.createBiquadFilter();
  const clickGain = ac.createGain();
  click.buffer = noise;
  filter.type = "bandpass";
  filter.frequency.value = pitch * vary;
  filter.Q.value = 0.9;
  clickGain.gain.value = volume;
  click.connect(filter).connect(clickGain).connect(ac.destination);
  click.start(now);

  const body = ac.createOscillator();
  const bodyGain = ac.createGain();
  body.frequency.setValueAtTime(thump * vary, now);
  body.frequency.exponentialRampToValueAtTime(thump * 0.5, now + 0.05);
  bodyGain.gain.setValueAtTime(volume * 0.3, now);
  bodyGain.gain.exponentialRampToValueAtTime(0.0005, now + 0.06);
  body.connect(bodyGain).connect(ac.destination);
  body.start(now);
  body.stop(now + 0.07);
}
