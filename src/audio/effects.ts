import type { Signal } from "../simulation/game";
let audio: AudioContext | undefined;
export function unlock() {
  try {
    audio ??= new AudioContext();
    void audio.resume().catch(() => undefined);
  } catch {
    return;
  }
}
const pitches = {
  fire: 165,
  hit: 430,
  kill: 740,
  damage: 82,
  repair: 560,
  break: 230,
  upgrade: 980,
};
export function sound(signal: Signal, pan: number, volume: number) {
  if (!audio || !volume || audio.state !== "running") return;
  const o = audio.createOscillator(),
    gain = audio.createGain(),
    stereo = audio.createStereoPanner();
  const t = audio.currentTime;
  o.type = signal === "break" || signal === "damage" ? "sawtooth" : "triangle";
  o.frequency.value = pitches[signal];
  o.frequency.exponentialRampToValueAtTime(
    pitches[signal] *
      (signal === "repair" || signal === "upgrade" ? 1.5 : 0.26),
    t + 0.13,
  );
  gain.gain.value = 0.16 * volume;
  gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.17);
  stereo.pan.value = pan;
  o.connect(gain).connect(stereo).connect(audio.destination);
  o.start();
  o.stop(t + 0.18);
}
