let sharedAudioCtx: AudioContext | null = null;
let noiseBufferCache: AudioBuffer | null = null;
let glottalWaveCache: PeriodicWave | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === "undefined") return null;
  if (sharedAudioCtx && sharedAudioCtx.state !== "closed") return sharedAudioCtx;
  const Ctor =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctor) return null;
  sharedAudioCtx = new Ctor();
  noiseBufferCache = null;
  glottalWaveCache = null;
  return sharedAudioCtx;
}

function getNoiseBuffer(ctx: AudioContext): AudioBuffer {
  if (noiseBufferCache && noiseBufferCache.sampleRate === ctx.sampleRate) {
    return noiseBufferCache;
  }
  const length = Math.floor(ctx.sampleRate * 0.35);
  const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < length; i += 1) {
    data[i] = Math.random() * 2 - 1;
  }
  noiseBufferCache = buffer;
  return buffer;
}

function getGlottalWave(ctx: AudioContext): PeriodicWave {
  if (glottalWaveCache) return glottalWaveCache;
  // Soft glottal pulse harmonic rolloff: warm, natural, zero harsh buzz
  const real = new Float32Array([0, 0, 0, 0, 0, 0, 0, 0, 0]);
  const imag = new Float32Array([0, 1.0, 0.56, 0.32, 0.17, 0.085, 0.04, 0.018, 0.008]);
  glottalWaveCache = ctx.createPeriodicWave(real, imag, { disableNormalization: false });
  return glottalWaveCache;
}

function scheduleCuteVocalHuhh(
  ctx: AudioContext,
  startAt: number,
  duration: number,
  baseHz: number,
  dipHz: number,
  peakHz: number,
  volume: number,
) {
  const master = ctx.createGain();
  master.gain.setValueAtTime(0.0001, startAt);
  master.gain.exponentialRampToValueAtTime(volume, startAt + 0.048);
  master.gain.setValueAtTime(volume * 0.96, startAt + duration * 0.62);
  master.gain.exponentialRampToValueAtTime(0.0001, startAt + duration);
  master.connect(ctx.destination);

  // 1) Soft breathy "h" aspiration blending into the vowel
  const breath = ctx.createBufferSource();
  breath.buffer = getNoiseBuffer(ctx);
  const breathF1 = ctx.createBiquadFilter();
  breathF1.type = "bandpass";
  breathF1.frequency.setValueAtTime(1650, startAt);
  breathF1.Q.setValueAtTime(1.4, startAt);
  const breathF2 = ctx.createBiquadFilter();
  breathF2.type = "bandpass";
  breathF2.frequency.setValueAtTime(3100, startAt);
  breathF2.Q.setValueAtTime(1.8, startAt);

  const breathGain = ctx.createGain();
  breathGain.gain.setValueAtTime(0.0001, startAt);
  breathGain.gain.exponentialRampToValueAtTime(0.14, startAt + 0.018);
  breathGain.gain.exponentialRampToValueAtTime(0.025, startAt + duration * 0.55);
  breathGain.gain.exponentialRampToValueAtTime(0.0001, startAt + duration * 0.9);

  breath.connect(breathF1);
  breath.connect(breathF2);
  breathF1.connect(breathGain);
  breathF2.connect(breathGain);
  breathGain.connect(master);
  breath.start(startAt);
  breath.stop(startAt + duration);

  // 2) Expressive glottal voice with cute dip-and-scoop question inflection
  const voice = ctx.createOscillator();
  voice.setPeriodicWave(getGlottalWave(ctx));
  voice.frequency.setValueAtTime(baseHz, startAt);
  voice.frequency.exponentialRampToValueAtTime(dipHz, startAt + 0.032);
  voice.frequency.exponentialRampToValueAtTime(peakHz, startAt + duration * 0.88);
  voice.frequency.exponentialRampToValueAtTime(peakHz * 1.03, startAt + duration);

  // Gentle vibrato for warmth
  const vibrato = ctx.createOscillator();
  vibrato.frequency.setValueAtTime(6.2, startAt);
  const vibratoDepth = ctx.createGain();
  vibratoDepth.gain.setValueAtTime(4.2, startAt);
  vibrato.connect(vibratoDepth);
  vibratoDepth.connect(voice.frequency);

  // 3) Parallel 3-formant vocal tract (/ʌ/ -> /ə/ "huhh")
  const formants: Array<[number, number, number, number]> = [
    // [startFreq, endFreq, Q, gain]
    [660, 740, 4.5, 0.9],
    [1220, 1340, 6.0, 0.55],
    [2550, 2750, 8.0, 0.16],
  ];

  const vocalBus = ctx.createGain();
  vocalBus.gain.setValueAtTime(1.0, startAt);
  const warmthLP = ctx.createBiquadFilter();
  warmthLP.type = "lowpass";
  warmthLP.frequency.setValueAtTime(3200, startAt);
  vocalBus.connect(warmthLP);
  warmthLP.connect(master);

  for (const [fStart, fEnd, q, gVal] of formants) {
    const bp = ctx.createBiquadFilter();
    bp.type = "bandpass";
    bp.frequency.setValueAtTime(fStart, startAt);
    bp.frequency.exponentialRampToValueAtTime(fEnd, startAt + duration * 0.9);
    bp.Q.setValueAtTime(q, startAt);

    const fg = ctx.createGain();
    fg.gain.setValueAtTime(gVal, startAt);

    voice.connect(bp);
    bp.connect(fg);
    fg.connect(vocalBus);
  }

  voice.start(startAt);
  vibrato.start(startAt);
  voice.stop(startAt + duration);
  vibrato.stop(startAt + duration);
}

/**
 * Unlocks Web Audio on the user's first page gesture so hover sounds can play smoothly.
 */
export function unlockMascotHoverAudio(): void {
  const ctx = getAudioContext();
  if (ctx && ctx.state === "suspended") {
    void ctx.resume().catch(() => {});
  }
}

/**
 * Plays a cute, expressive two-beat cartoon "Huuuh? Huhhh?" voice on mascot hover.
 */
export async function playMascotHuhhSound(): Promise<boolean> {
  const ctx = getAudioContext();
  if (!ctx) return false;
  if (ctx.state === "suspended") {
    try {
      await ctx.resume();
    } catch {
      return false;
    }
  }
  if (ctx.state !== "running") return false;

  const now = ctx.currentTime + 0.01;
  // Beat 1: curious, warm "Huuuh?"
  scheduleCuteVocalHuhh(ctx, now, 0.225, 395, 378, 575, 0.34);
  // Beat 2: playful, brighter "Huhhh?"
  scheduleCuteVocalHuhh(ctx, now + 0.315, 0.24, 465, 445, 690, 0.36);
  return true;
}
