import type { Signal } from "../simulation/game";
let audio: AudioContext | undefined;
let master: GainNode | undefined;
let noise: AudioBuffer | undefined;
let activeSources = 0;

const baseLevel = 0.12;
const maxSources = 48;
const maxVoiceDuration = 0.45;
const minGain = 0.0001;

type CueBus = {
  pan: StereoPannerNode;
  pending: number;
  building: boolean;
};

type FilterSettings = {
  type: BiquadFilterType;
  frequency: number;
  q?: number;
};

function disconnect(nodes: AudioNode[]) {
  for (const node of nodes) {
    try {
      node.disconnect();
    } catch {
      continue;
    }
  }
}

function releaseCue(bus: CueBus) {
  if (!bus.building && bus.pending === 0) disconnect([bus.pan]);
}

function createNoiseBuffer(context: AudioContext) {
  const buffer = context.createBuffer(
    1,
    context.sampleRate,
    context.sampleRate,
  );
  const samples = buffer.getChannelData(0);
  for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1;
  return buffer;
}

function configureOutput(context: AudioContext) {
  if (master) return;
  const gain = context.createGain();
  const compressor = context.createDynamicsCompressor();
  gain.gain.value = 0.7;
  compressor.threshold.value = -20;
  compressor.knee.value = 20;
  compressor.ratio.value = 8;
  compressor.attack.value = 0.003;
  compressor.release.value = 0.15;
  gain.connect(compressor).connect(context.destination);
  master = gain;
  noise ??= createNoiseBuffer(context);
}

function addVoice(
  bus: CueBus,
  source: AudioScheduledSourceNode,
  start: number,
  duration: number,
  peak: number,
  filterSettings?: FilterSettings,
  bufferOffset?: number,
) {
  const context = audio;
  if (!context) return;

  const length = Math.min(Math.max(duration, 0.012), maxVoiceDuration);
  const end = start + length;
  const nodes: AudioNode[] = [source];
  let filter: BiquadFilterNode | undefined;
  let envelope: GainNode | undefined;
  let active = false;

  try {
    if (filterSettings) {
      filter = context.createBiquadFilter();
      filter.type = filterSettings.type;
      filter.frequency.setValueAtTime(filterSettings.frequency, start);
      if (filterSettings.q !== undefined)
        filter.Q.setValueAtTime(filterSettings.q, start);
      nodes.push(filter);
    }

    envelope = context.createGain();
    envelope.gain.setValueAtTime(minGain, start);
    envelope.gain.exponentialRampToValueAtTime(
      Math.max(minGain, peak),
      start + Math.min(0.004, length * 0.1),
    );
    envelope.gain.exponentialRampToValueAtTime(minGain, end - 0.002);
    nodes.push(envelope);

    source.connect(filter ?? envelope);
    filter?.connect(envelope);
    envelope.connect(bus.pan);

    source.onended = () => {
      source.onended = null;
      if (!active) return;
      active = false;
      activeSources--;
      bus.pending--;
      disconnect(nodes);
      releaseCue(bus);
    };

    active = true;
    activeSources++;
    bus.pending++;
    if (bufferOffset === undefined) {
      source.start(start);
    } else {
      (source as AudioBufferSourceNode).start(start, bufferOffset, length);
    }
    source.stop(end);
  } catch {
    if (active) {
      active = false;
      activeSources--;
      bus.pending--;
    }
    source.onended = null;
    try {
      source.stop(context.currentTime);
    } catch {
      // The source may not have started.
    }
    disconnect(nodes);
    releaseCue(bus);
  }
}

function tone(
  bus: CueBus,
  type: OscillatorType,
  from: number,
  to: number,
  delay: number,
  duration: number,
  peak: number,
  filterSettings?: FilterSettings,
) {
  const context = audio;
  if (!context) return;
  const source = context.createOscillator();
  const start = context.currentTime + delay;
  source.type = type;
  source.frequency.setValueAtTime(from, start);
  source.frequency.exponentialRampToValueAtTime(to, start + duration * 0.75);
  addVoice(bus, source, start, duration, peak, filterSettings);
}

function crackle(
  bus: CueBus,
  filterSettings: FilterSettings,
  delay: number,
  duration: number,
  peak: number,
) {
  const context = audio;
  if (!context) return;
  const buffer = noise ?? (noise = createNoiseBuffer(context));
  const source = context.createBufferSource();
  const start = context.currentTime + delay;
  source.buffer = buffer;
  const offset = Math.random() * Math.max(0, buffer.duration - duration);
  addVoice(bus, source, start, duration, peak, filterSettings, offset);
}

const voiceCounts: Record<Signal, number> = {
  fire: 3,
  hit: 2,
  kill: 4,
  break: 5,
  repair: 3,
  damage: 2,
  upgrade: 4,
};

export function unlock() {
  try {
    audio ??= new AudioContext();
    configureOutput(audio);
    void audio.resume().catch(() => undefined);
  } catch {
    return;
  }
}

export function sound(signal: Signal, pan: number, volume: number) {
  const context = audio;
  const strength = Number.isFinite(volume)
    ? Math.min(1, Math.max(0, volume))
    : 0;
  if (
    !context ||
    !master ||
    strength === 0 ||
    context.state !== "running" ||
    activeSources + voiceCounts[signal] > maxSources
  ) {
    return;
  }

  const bus: CueBus = {
    pan: context.createStereoPanner(),
    pending: 0,
    building: true,
  };
  bus.pan.pan.setValueAtTime(
    Number.isFinite(pan) ? Math.min(1, Math.max(-1, pan)) : 0,
    context.currentTime,
  );
  bus.pan.connect(master);

  const level = baseLevel * strength;
  const woodFilter = (frequency: number, q = 0.8): FilterSettings => ({
    type: "bandpass",
    frequency,
    q,
  });

  try {
    switch (signal) {
      case "fire":
        crackle(
          bus,
          { type: "highpass", frequency: 2400 },
          0,
          0.04,
          level * 0.9,
        );
        tone(bus, "triangle", 112, 58, 0, 0.09, level * 0.75);
        crackle(bus, woodFilter(1450), 0.018, 0.03, level * 0.45);
        break;
      case "hit":
        crackle(bus, woodFilter(1750), 0, 0.045, level * 0.55);
        tone(bus, "sine", 590, 260, 0, 0.065, level * 0.5);
        break;
      case "kill":
        crackle(bus, woodFilter(1900), 0, 0.04, level * 0.5);
        tone(bus, "sine", 720, 340, 0, 0.08, level * 0.45);
        tone(bus, "triangle", 890, 520, 0, 0.12, level * 0.65);
        tone(bus, "triangle", 570, 300, 0.05, 0.14, level * 0.55);
        break;
      case "break":
        crackle(bus, woodFilter(780), 0, 0.08, level * 0.8);
        crackle(bus, woodFilter(1350), 0.016, 0.075, level * 0.7);
        crackle(bus, woodFilter(2250), 0.034, 0.06, level * 0.55);
        tone(bus, "sawtooth", 145, 48, 0, 0.27, level * 0.65);
        tone(bus, "sine", 98, 42, 0.012, 0.12, level * 0.8, {
          type: "lowpass",
          frequency: 260,
        });
        break;
      case "repair":
        tone(bus, "sine", 158, 88, 0, 0.09, level * 0.75);
        crackle(bus, woodFilter(1850), 0, 0.028, level * 0.55);
        tone(bus, "triangle", 235, 510, 0.018, 0.22, level * 0.55);
        break;
      case "damage":
        crackle(
          bus,
          { type: "lowpass", frequency: 340 },
          0,
          0.15,
          level * 0.65,
        );
        tone(bus, "sawtooth", 116, 46, 0, 0.2, level * 0.6);
        break;
      case "upgrade":
        tone(bus, "triangle", 440, 440, 0, 0.17, level * 0.52);
        tone(bus, "triangle", 554, 554, 0.055, 0.17, level * 0.52);
        tone(bus, "triangle", 659, 659, 0.11, 0.2, level * 0.58);
        crackle(
          bus,
          { type: "highpass", frequency: 3200 },
          0.015,
          0.22,
          level * 0.35,
        );
        break;
    }
  } catch {
    // Audio is optional; a cue failure must not interrupt gameplay.
  }

  bus.building = false;
  releaseCue(bus);
}
