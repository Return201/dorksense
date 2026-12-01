export type WaveformType = 'sawtooth' | 'square' | 'triangle' | 'sine'

export type ScaleId = 'acid-minor' | 'phrygian' | 'brutal-major' | 'pentatonic'

export type ScopeMode = 'wave' | 'spectrum' | 'lissajous'

export type PresetId = 'acid-303' | 'raw-lead' | 'sub-bunker' | 'arcade-toy'

export interface SynthParams {
  waveform: WaveformType
  detune: number // -50 .. 50 cents
  subMix: number // 0 .. 100 %
  cutoff: number // 120 .. 12000 Hz
  resonance: number // 0.5 .. 18 Q
  drive: number // 0 .. 100 %
  attack: number // 0.005 .. 0.8 s
  decay: number // 0.04 .. 1.2 s
  sustain: number // 0 .. 100 %
  release: number // 0.05 .. 1.6 s
  delayMix: number // 0 .. 75 %
  delayTime: number // 0.08 .. 0.55 s
  springTension: number // 120 .. 420 N/m
  masterVolume: number // 0 .. 100 %
}

export interface SynthPreset {
  id: PresetId
  code: string
  name: string
  zhName: string
  accent: string
  textColor: string
  description: string
  params: SynthParams
  pattern: SequencerStep[]
  bpm: number
  scaleId: ScaleId
}

export interface ScaleDefinition {
  id: ScaleId
  name: string
  zhName: string
  /** Semitone offsets from C3 (MIDI 48) for 8 pads */
  semitones: number[]
}

export interface SynthPadItem {
  index: number
  keyHint: string
  noteName: string
  midi: number
  frequency: number
  accentBg: string
  accentText: string
}

export interface SequencerStep {
  index: number
  active: boolean
  padIndex: number
  accent: boolean
}

export interface PhysicsPuck {
  id: string
  x: number
  y: number
  vx: number
  vy: number
  radius: number
  color: string
  shape: 'circle' | 'square' | 'diamond'
  padIndex: number
  lastHitAt: number
}

export const WAVEFORM_OPTIONS: {
  id: WaveformType
  label: string
  zhLabel: string
  path: string
}[] = [
  {
    id: 'sawtooth',
    label: 'SAW',
    zhLabel: '锯齿波',
    path: 'M3 16 L13 4 L13 16 L23 4 L23 16',
  },
  {
    id: 'square',
    label: 'SQR',
    zhLabel: '方波',
    path: 'M3 16 L3 4 L12 4 L12 16 L21 16 L21 4 L25 4',
  },
  {
    id: 'triangle',
    label: 'TRI',
    zhLabel: '三角波',
    path: 'M2 16 L8 4 L14 16 L20 4 L26 16',
  },
  {
    id: 'sine',
    label: 'SIN',
    zhLabel: '正弦波',
    path: 'M2 10 Q8 -2 14 10 T26 10',
  },
]

export const SYNTH_SCALES: ScaleDefinition[] = [
  {
    id: 'acid-minor',
    name: 'ACID MINOR',
    zhName: '酸液小调',
    semitones: [0, 3, 5, 7, 10, 12, 15, 19],
  },
  {
    id: 'phrygian',
    name: 'CYBER PHRYGIAN',
    zhName: '赛博弗里吉亚',
    semitones: [0, 1, 3, 5, 7, 8, 10, 12],
  },
  {
    id: 'brutal-major',
    name: 'BRUTAL MAJOR',
    zhName: '硬核大调',
    semitones: [0, 2, 4, 7, 9, 12, 14, 16],
  },
  {
    id: 'pentatonic',
    name: 'TOY PENTA',
    zhName: '玩具五声',
    semitones: [0, 2, 5, 7, 10, 12, 14, 17],
  },
]

export const PAD_KEY_HINTS = ['A', 'S', 'D', 'F', 'G', 'H', 'J', 'K'] as const

export const PAD_PALETTE: { bg: string; text: string }[] = [
  { bg: '#D8FF00', text: '#0B0B0D' },
  { bg: '#00F0A8', text: '#0B0B0D' },
  { bg: '#FFE100', text: '#0B0B0D' },
  { bg: '#FF3D00', text: '#F5F2E8' },
  { bg: '#1B4DFF', text: '#F5F2E8' },
  { bg: '#FF3D8B', text: '#0B0B0D' },
  { bg: '#F5F2E8', text: '#0B0B0D' },
  { bg: '#D8FF00', text: '#0B0B0D' },
]

const NOTE_NAMES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'] as const

export function midiToFrequency(midi: number): number {
  return 440 * Math.pow(2, (midi - 69) / 12)
}

export function midiToNoteName(midi: number): string {
  const octave = Math.floor(midi / 12) - 1
  const pitchClass = NOTE_NAMES[((midi % 12) + 12) % 12]
  return `${pitchClass}${octave}`
}

function makeSteps(spec: Array<[boolean, number, boolean]>): SequencerStep[] {
  return spec.map(([active, padIndex, accent], index) => ({
    index,
    active,
    padIndex,
    accent,
  }))
}

export const SYNTH_PRESETS: SynthPreset[] = [
  {
    id: 'acid-303',
    code: 'PT-01',
    name: 'ACID 303',
    zhName: '酸液贝斯',
    accent: '#D8FF00',
    textColor: '#0B0B0D',
    description: '高共鸣锯齿波 + 脆硬包络衰减，还原经典 303 地下酸液脉冲。',
    bpm: 136,
    scaleId: 'acid-minor',
    params: {
      waveform: 'sawtooth',
      detune: 12,
      subMix: 42,
      cutoff: 1450,
      resonance: 11.5,
      drive: 48,
      attack: 0.01,
      decay: 0.22,
      sustain: 28,
      release: 0.18,
      delayMix: 28,
      delayTime: 0.22,
      springTension: 290,
      masterVolume: 76,
    },
    pattern: makeSteps([
      [true, 0, true],
      [false, 2, false],
      [true, 3, false],
      [true, 0, false],
      [true, 5, true],
      [false, 4, false],
      [true, 2, false],
      [true, 6, true],
    ]),
  },
  {
    id: 'raw-lead',
    code: 'PT-02',
    name: 'RAW LEAD',
    zhName: '粗野方波',
    accent: '#FF3D00',
    textColor: '#F5F2E8',
    description: '双振荡器失谐方波叠加磁带式反馈延迟，具备强烈工业穿透力。',
    bpm: 128,
    scaleId: 'phrygian',
    params: {
      waveform: 'square',
      detune: 26,
      subMix: 24,
      cutoff: 4200,
      resonance: 5.5,
      drive: 62,
      attack: 0.015,
      decay: 0.34,
      sustain: 54,
      release: 0.32,
      delayMix: 42,
      delayTime: 0.28,
      springTension: 240,
      masterVolume: 74,
    },
    pattern: makeSteps([
      [true, 0, true],
      [true, 1, false],
      [false, 3, false],
      [true, 4, true],
      [true, 2, false],
      [true, 5, false],
      [true, 7, true],
      [false, 1, false],
    ]),
  },
  {
    id: 'sub-bunker',
    code: 'PT-03',
    name: 'SUB BUNKER',
    zhName: '地堡重低音',
    accent: '#00F0A8',
    textColor: '#0B0B0D',
    description: '厚重次低频三角波与低通滤波包裹，适合重拍压迫感铺底。',
    bpm: 112,
    scaleId: 'acid-minor',
    params: {
      waveform: 'triangle',
      detune: -8,
      subMix: 82,
      cutoff: 680,
      resonance: 3.4,
      drive: 25,
      attack: 0.04,
      decay: 0.55,
      sustain: 70,
      release: 0.65,
      delayMix: 18,
      delayTime: 0.36,
      springTension: 165,
      masterVolume: 82,
    },
    pattern: makeSteps([
      [true, 0, true],
      [false, 0, false],
      [false, 2, false],
      [true, 0, false],
      [true, 3, true],
      [false, 3, false],
      [true, 1, false],
      [false, 4, false],
    ]),
  },
  {
    id: 'arcade-toy',
    code: 'PT-04',
    name: 'ARCADE TOY',
    zhName: '弹簧玩具盒',
    accent: '#FFE100',
    textColor: '#0B0B0D',
    description: '高张力弹簧参数与清脆短促音头，配合重力弹球音序玩出跳跃旋律。',
    bpm: 148,
    scaleId: 'pentatonic',
    params: {
      waveform: 'sine',
      detune: 18,
      subMix: 15,
      cutoff: 6800,
      resonance: 7.2,
      drive: 16,
      attack: 0.005,
      decay: 0.16,
      sustain: 18,
      release: 0.24,
      delayMix: 36,
      delayTime: 0.18,
      springTension: 380,
      masterVolume: 78,
    },
    pattern: makeSteps([
      [true, 2, false],
      [true, 5, true],
      [true, 3, false],
      [true, 7, true],
      [false, 4, false],
      [true, 6, false],
      [true, 4, true],
      [true, 1, false],
    ]),
  },
]
