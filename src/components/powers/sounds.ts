import type { BoardEvent, Element } from "@/core/elements/elements";
import { readEffects } from "./effectSettings";

/*
 * Os sons dos elementos, feitos na hora com ruído e tons simples. Não há arquivo para baixar nem
 * gravação de outra pessoa.
 */

/** De que elemento é o som de cada coisa que acontece. */
const VOICES: Partial<Record<BoardEvent["kind"], Element>> = {
  ignite: "fire", burn: "fire", splash: "water", tide: "water", freeze: "ice", rock: "ice", strike: "lightning",
};

let context: AudioContext | null = null;
let noise: AudioBuffer | null = null;

/** Toca um som por elemento, mesmo que várias coisas aconteçam ao mesmo tempo. */
export function playSounds(events: readonly BoardEvent[]) {
  if (!readEffects().sound || events.length === 0) return;
  const heard = new Set(events.flatMap(({ kind }) => VOICES[kind] ?? []));
  try {
    context ??= new AudioContext();
    // Alguns navegadores só soltam o som depois de um toque na página.
    void context.resume().catch(() => {});
    for (const element of heard) SOUNDS[element](context, context.currentTime + 0.01);
  } catch {
    // Sem som, o jogo continua.
  }
}

/** Um ruído filtrado, que é a base do fogo, da água e do trovão. */
function hiss(
  audio: AudioContext,
  at: number,
  { type, from, to, sharp = 1, volume, attack = 0.02, length }: {
    type: BiquadFilterType;
    from: number;
    to: number;
    sharp?: number;
    volume: number;
    attack?: number;
    length: number;
  },
) {
  noise ??= makeNoise(audio);
  const source = new AudioBufferSourceNode(audio, { buffer: noise, loop: true });
  const filter = new BiquadFilterNode(audio, { type, frequency: from, Q: sharp });
  filter.frequency.exponentialRampToValueAtTime(to, at + length);
  source.connect(filter).connect(fade(audio, at, volume, attack, length));
  source.start(at, Math.random());
  source.stop(at + length);
}

function tone(audio: AudioContext, at: number, type: OscillatorType, from: number, to: number, volume: number, length: number) {
  const source = new OscillatorNode(audio, { type, frequency: from });
  source.frequency.exponentialRampToValueAtTime(to, at + length);
  source.connect(fade(audio, at, volume, 0.005, length));
  source.start(at);
  source.stop(at + length);
}

function fade(audio: AudioContext, at: number, volume: number, attack: number, length: number) {
  const gain = new GainNode(audio, { gain: 0 });
  gain.gain.setValueAtTime(0.0001, at);
  gain.gain.exponentialRampToValueAtTime(volume, at + attack);
  gain.gain.exponentialRampToValueAtTime(0.0001, at + length);
  gain.connect(audio.destination);
  return gain;
}

function makeNoise(audio: AudioContext) {
  const buffer = audio.createBuffer(1, audio.sampleRate * 2, audio.sampleRate);
  const data = buffer.getChannelData(0);
  for (let index = 0; index < data.length; index++) data[index] = Math.random() * 2 - 1;
  return buffer;
}

const SOUNDS: Record<Element, (audio: AudioContext, at: number) => void> = {
  fire(audio, at) {
    hiss(audio, at, { type: "lowpass", from: 300, to: 1700, volume: 0.35, attack: 0.14, length: 0.9 });
    for (let index = 0; index < 9; index++) {
      hiss(audio, at + 0.05 + Math.random() * 0.6, { type: "highpass", from: 2500, to: 4000, volume: 0.12, attack: 0.002, length: 0.03 });
    }
  },
  water(audio, at) {
    hiss(audio, at, { type: "bandpass", from: 500, to: 1600, sharp: 0.8, volume: 0.4, attack: 0.1, length: 0.9 });
    for (let index = 0; index < 5; index++) tone(audio, at + 0.06 * index, "sine", 420 + Math.random() * 300, 900, 0.05, 0.09);
  },
  ice(audio, at) {
    [1760, 2349, 2793, 3520].forEach((pitch, index) => tone(audio, at + index * 0.05, "triangle", pitch, pitch * 0.995, 0.11, 0.45));
    hiss(audio, at, { type: "highpass", from: 5000, to: 3000, volume: 0.1, attack: 0.002, length: 0.18 });
  },
  lightning(audio, at) {
    hiss(audio, at, { type: "highpass", from: 1200, to: 3000, volume: 0.35, attack: 0.002, length: 0.12 });
    tone(audio, at, "sawtooth", 900, 90, 0.12, 0.16);
    hiss(audio, at + 0.06, { type: "lowpass", from: 400, to: 70, volume: 0.45, attack: 0.03, length: 0.9 });
  },
};
