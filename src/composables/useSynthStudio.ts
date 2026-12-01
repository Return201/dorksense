import { computed, onUnmounted, reactive, ref, watch } from 'vue'
import {
  PAD_KEY_HINTS,
  PAD_PALETTE,
  SYNTH_PRESETS,
  SYNTH_SCALES,
  midiToFrequency,
  midiToNoteName,
  type PresetId,
  type ScaleId,
  type ScopeMode,
  type SequencerStep,
  type SynthPadItem,
  type SynthParams,
  type WaveformType,
} from '@/types/synth'

export interface TriggerEvent {
  noteName: string
  frequency: number
  velocity: number
  source: 'pad' | 'seq' | 'physics' | 'key'
  timestamp: number
}

function clamp(val: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, val))
}

function makeDistortionCurve(amount: number): Float32Array<ArrayBuffer> {
  const k = Math.max(0, amount) * 1.4
  const nSamples = 512
  const buffer = new ArrayBuffer(nSamples * Float32Array.BYTES_PER_ELEMENT)
  const curve = new Float32Array(buffer)
  if (k <= 0.01) {
    for (let i = 0; i < nSamples; i += 1) {
      curve[i] = (i * 2) / nSamples - 1
    }
    return curve
  }
  const deg = Math.PI / 180
  for (let i = 0; i < nSamples; i += 1) {
    const x = (i * 2) / nSamples - 1
    curve[i] = ((3 + k) * x * 20 * deg) / (Math.PI + k * Math.abs(x))
  }
  return curve
}

function cloneSteps(steps: SequencerStep[]): SequencerStep[] {
  return steps.map((s) => ({ ...s }))
}

interface AudioEngineNodes {
  ctx: AudioContext
  driveNode: WaveShaperNode
  delayNode: DelayNode
  delayFeedback: GainNode
  delayWet: GainNode
  dryGain: GainNode
  masterGain: GainNode
  analyser: AnalyserNode
  voiceInput: GainNode
}

export function useSynthStudio() {
  const defaultPreset = SYNTH_PRESETS[0]!

  const activePresetId = ref<PresetId | 'custom'>(defaultPreset.id)
  const params = reactive<SynthParams>({ ...defaultPreset.params })
  const scaleId = ref<ScaleId>(defaultPreset.scaleId)
  const octaveShift = ref<number>(0)
  const scopeMode = ref<ScopeMode>('wave')
  const muted = ref<boolean>(false)
  const audioReady = ref<boolean>(false)
  const patchModalOpen = ref<boolean>(false)

  // Sequencer state
  const bpm = ref<number>(defaultPreset.bpm)
  const isPlaying = ref<boolean>(false)
  const currentStep = ref<number>(-1)
  const steps = ref<SequencerStep[]>(cloneSteps(defaultPreset.pattern))

  // Interactive visual feedback state
  const activePadIndices = ref<number[]>([])
  const triggerCount = ref<number>(0)
  const lastFeedback = ref<string>('SYSTEM ARMED // 点击触发垫、拖拽弹簧旋钮或投放弹球开始合成')
  const lastTrigger = ref<TriggerEvent>({
    noteName: 'C3',
    frequency: midiToFrequency(48),
    velocity: 0.75,
    source: 'pad',
    timestamp: 0,
  })

  // Web Audio internals
  let engine: AudioEngineNodes | null = null
  let seqTimer: ReturnType<typeof setInterval> | null = null
  const padTimers = new Map<number, ReturnType<typeof setTimeout>>()
  let manualFeedbackLockUntil = 0
  let lastAutoFeedbackAt = 0

  function setManualFeedback(message: string, lockMs = 2400) {
    lastFeedback.value = message
    manualFeedbackLockUntil = Date.now() + lockMs
  }

  const currentScale = computed(
    () => SYNTH_SCALES.find((s) => s.id === scaleId.value) ?? SYNTH_SCALES[0]!,
  )

  const currentPreset = computed(
    () => SYNTH_PRESETS.find((p) => p.id === activePresetId.value) ?? null,
  )

  const pads = computed<SynthPadItem[]>(() => {
    const baseMidi = 48 + octaveShift.value * 12 // C3 + octave shift
    return currentScale.value.semitones.map((semi, index) => {
      const midi = baseMidi + semi
      const palette = PAD_PALETTE[index % PAD_PALETTE.length]!
      return {
        index,
        keyHint: PAD_KEY_HINTS[index] ?? String(index + 1),
        noteName: midiToNoteName(midi),
        midi,
        frequency: midiToFrequency(midi),
        accentBg: palette.bg,
        accentText: palette.text,
      }
    })
  })

  function ensureAudioEngine(): AudioEngineNodes | null {
    if (typeof window === 'undefined') return null
    if (engine) {
      if (engine.ctx.state === 'suspended') {
        engine.ctx.resume().catch(() => {})
      }
      audioReady.value = true
      return engine
    }

    const AudioCtor =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
    if (!AudioCtor) return null

    try {
      const ctx = new AudioCtor()
      const voiceInput = ctx.createGain()
      voiceInput.gain.value = 0.7

      const driveNode = ctx.createWaveShaper()
      driveNode.curve = makeDistortionCurve(params.drive)
      driveNode.oversample = '2x'

      const dryGain = ctx.createGain()
      dryGain.gain.value = 1

      const delayNode = ctx.createDelay(1.2)
      delayNode.delayTime.value = params.delayTime

      const delayFeedback = ctx.createGain()
      delayFeedback.gain.value = 0.38

      const delayWet = ctx.createGain()
      delayWet.gain.value = params.delayMix / 100

      const compressor = ctx.createDynamicsCompressor()
      compressor.threshold.value = -10
      compressor.knee.value = 12
      compressor.ratio.value = 6
      compressor.attack.value = 0.005
      compressor.release.value = 0.14

      const masterGain = ctx.createGain()
      masterGain.gain.value = muted.value ? 0 : (params.masterVolume / 100) * 0.55

      const analyser = ctx.createAnalyser()
      analyser.fftSize = 1024
      analyser.smoothingTimeConstant = 0.82

      // Signal chain: voiceInput -> driveNode -> dryGain & delay loop -> compressor -> masterGain -> analyser -> out
      voiceInput.connect(driveNode)
      driveNode.connect(dryGain)
      dryGain.connect(compressor)

      driveNode.connect(delayNode)
      delayNode.connect(delayFeedback)
      delayFeedback.connect(delayNode)
      delayNode.connect(delayWet)
      delayWet.connect(compressor)

      compressor.connect(masterGain)
      masterGain.connect(analyser)
      analyser.connect(ctx.destination)

      engine = {
        ctx,
        driveNode,
        delayNode,
        delayFeedback,
        delayWet,
        dryGain,
        masterGain,
        analyser,
        voiceInput,
      }
      audioReady.value = true
      return engine
    } catch {
      return null
    }
  }

  function syncMasterBus() {
    if (!engine) return
    const now = engine.ctx.currentTime
    engine.driveNode.curve = makeDistortionCurve(params.drive)
    engine.delayNode.delayTime.setTargetAtTime(clamp(params.delayTime, 0.05, 0.9), now, 0.02)
    engine.delayWet.gain.setTargetAtTime(clamp(params.delayMix / 100, 0, 0.85), now, 0.02)
    engine.delayFeedback.gain.setTargetAtTime(
      clamp(0.2 + (params.delayMix / 100) * 0.45, 0.12, 0.68),
      now,
      0.02,
    )
    const targetMaster = muted.value ? 0 : clamp(params.masterVolume / 100, 0, 1) * 0.55
    engine.masterGain.gain.setTargetAtTime(targetMaster, now, 0.015)
  }

  watch(
    () => [params.drive, params.delayTime, params.delayMix, params.masterVolume, muted.value],
    () => syncMasterBus(),
  )

  function flashPad(padIndex: number, holdMs = 200) {
    if (!activePadIndices.value.includes(padIndex)) {
      activePadIndices.value = [...activePadIndices.value, padIndex]
    }
    const existing = padTimers.get(padIndex)
    if (existing) clearTimeout(existing)
    const timer = setTimeout(() => {
      activePadIndices.value = activePadIndices.value.filter((i) => i !== padIndex)
      padTimers.delete(padIndex)
    }, holdMs)
    padTimers.set(padIndex, timer)
  }

  function playSynthVoice(
    frequency: number,
    velocity = 0.85,
    holdSec = 0.16,
    isAccent = false,
  ) {
    const nodes = ensureAudioEngine()
    if (!nodes || muted.value) return

    const { ctx, voiceInput } = nodes
    const now = ctx.currentTime
    const vel = clamp(velocity, 0.15, 1) * (isAccent ? 1.18 : 1)

    // Oscillators: Main + Detuned twin + Optional Sub (-1 octave)
    const osc1 = ctx.createOscillator()
    osc1.type = params.waveform
    osc1.frequency.setValueAtTime(frequency, now)

    const osc2 = ctx.createOscillator()
    osc2.type = params.waveform
    osc2.frequency.setValueAtTime(frequency, now)
    osc2.detune.setValueAtTime(params.detune, now)

    const subOsc = ctx.createOscillator()
    subOsc.type = params.waveform === 'sine' ? 'sine' : 'triangle'
    subOsc.frequency.setValueAtTime(frequency * 0.5, now)

    const osc1Gain = ctx.createGain()
    osc1Gain.gain.value = 0.55

    const osc2Gain = ctx.createGain()
    osc2Gain.gain.value = Math.abs(params.detune) > 1 ? 0.42 : 0.2

    const subGain = ctx.createGain()
    subGain.gain.value = (params.subMix / 100) * 0.65

    // Filter with snappy kinetic envelope
    const filter = ctx.createBiquadFilter()
    filter.type = 'lowpass'
    const baseCutoff = clamp(params.cutoff, 100, 14000)
    const peakCutoff = clamp(baseCutoff * (isAccent ? 2.4 : 1.7) * (0.65 + vel * 0.6), 180, 16000)
    filter.frequency.setValueAtTime(baseCutoff, now)
    filter.frequency.exponentialRampToValueAtTime(peakCutoff, now + Math.max(0.006, params.attack))
    filter.frequency.exponentialRampToValueAtTime(
      Math.max(120, baseCutoff * 0.85),
      now + Math.max(0.02, params.attack + params.decay),
    )
    filter.Q.setValueAtTime(clamp(params.resonance, 0.5, 22), now)

    // Amp ADSR Envelope
    const amp = ctx.createGain()
    const attack = clamp(params.attack, 0.005, 0.9)
    const decay = clamp(params.decay, 0.03, 1.4)
    const sustainLevel = Math.max(0.001, (params.sustain / 100) * 0.52 * vel)
    const release = clamp(params.release, 0.04, 1.8)
    const peakAmp = clamp(0.55 * vel, 0.05, 0.72)

    const releaseStart = now + attack + Math.max(holdSec, decay * 0.55)
    const endAt = releaseStart + release

    amp.gain.setValueAtTime(0.0001, now)
    amp.gain.exponentialRampToValueAtTime(peakAmp, now + attack)
    amp.gain.exponentialRampToValueAtTime(sustainLevel, now + attack + decay)
    amp.gain.setValueAtTime(sustainLevel, releaseStart)
    amp.gain.exponentialRampToValueAtTime(0.0001, endAt)

    osc1.connect(osc1Gain)
    osc2.connect(osc2Gain)
    subOsc.connect(subGain)

    osc1Gain.connect(filter)
    osc2Gain.connect(filter)
    subGain.connect(filter)

    filter.connect(amp)
    amp.connect(voiceInput)

    osc1.start(now)
    osc2.start(now)
    subOsc.start(now)

    const stopAt = endAt + 0.04
    osc1.stop(stopAt)
    osc2.stop(stopAt)
    subOsc.stop(stopAt)
  }

  function triggerPad(
    padIndex: number,
    options?: {
      velocity?: number
      source?: TriggerEvent['source']
      accent?: boolean
      holdMs?: number
      userGesture?: boolean
    },
  ) {
    const safeIdx = ((padIndex % pads.value.length) + pads.value.length) % pads.value.length
    const pad = pads.value[safeIdx]
    if (!pad) return

    const velocity = clamp(options?.velocity ?? 0.88, 0.2, 1)
    const source = options?.source ?? 'pad'
    const isAccent = options?.accent ?? false
    const holdMs = options?.holdMs ?? 185
    const isPassivePhysics = source === 'physics' && !options?.userGesture

    // Passive background physics bounces should stay silent and not spam telemetry when muted or audio is standby
    if (isPassivePhysics && (muted.value || !audioReady.value)) {
      return
    }

    flashPad(safeIdx, holdMs)
    triggerCount.value += 1
    const now = Date.now()
    lastTrigger.value = {
      noteName: pad.noteName,
      frequency: pad.frequency,
      velocity,
      source,
      timestamp: now,
    }

    const sourceTag =
      source === 'physics'
        ? 'PHYSICS BOUNCE'
        : source === 'seq'
          ? 'SEQ STEP'
          : source === 'key'
            ? 'KEY TRIGGER'
            : 'PAD HIT'
    const msg = `${sourceTag} // ${pad.noteName} (${Math.round(pad.frequency)} Hz) · VEL ${Math.round(velocity * 100)}%`

    if (source === 'pad' || source === 'key' || options?.userGesture) {
      setManualFeedback(msg, 1800)
    } else if (now >= manualFeedbackLockUntil && now - lastAutoFeedbackAt >= 320) {
      lastFeedback.value = msg
      lastAutoFeedbackAt = now
    }

    playSynthVoice(pad.frequency, velocity, holdMs / 1000, isAccent)
  }

  function updateParam<K extends keyof SynthParams>(key: K, value: SynthParams[K]) {
    params[key] = value
    activePresetId.value = 'custom'
  }

  function setWaveform(waveform: WaveformType) {
    params.waveform = waveform
    activePresetId.value = 'custom'
    setManualFeedback(`OSC WAVEFORM // 切换至 ${waveform.toUpperCase()}`)
  }

  function setScale(id: ScaleId) {
    scaleId.value = id
    const found = SYNTH_SCALES.find((s) => s.id === id)
    if (found) {
      setManualFeedback(`SCALE // 音阶切换至 ${found.name} (${found.zhName})`)
    }
  }

  function shiftOctave(delta: number) {
    octaveShift.value = clamp(octaveShift.value + delta, -1, 1)
    setManualFeedback(`OCTAVE // 音区偏移 ${octaveShift.value >= 0 ? `+${octaveShift.value}` : octaveShift.value}`)
  }

  function loadPreset(id: PresetId) {
    const preset = SYNTH_PRESETS.find((p) => p.id === id)
    if (!preset) return
    activePresetId.value = preset.id
    Object.assign(params, preset.params)
    bpm.value = preset.bpm
    scaleId.value = preset.scaleId
    steps.value = cloneSteps(preset.pattern)
    setManualFeedback(`PRESET LOADED // ${preset.name} (${preset.zhName})`)
  }

  function randomizePatch() {
    const waveforms: WaveformType[] = ['sawtooth', 'square', 'triangle', 'sine']
    const nextWave = waveforms[Math.floor(Math.random() * waveforms.length)]!
    params.waveform = nextWave
    params.detune = Math.round((Math.random() - 0.5) * 70)
    params.subMix = Math.round(Math.random() * 85)
    params.cutoff = Math.round(320 + Math.random() * 7600)
    params.resonance = Number((1.2 + Math.random() * 14).toFixed(1))
    params.drive = Math.round(Math.random() * 78)
    params.attack = Number((0.005 + Math.random() * 0.14).toFixed(3))
    params.decay = Number((0.08 + Math.random() * 0.65).toFixed(2))
    params.sustain = Math.round(15 + Math.random() * 68)
    params.release = Number((0.08 + Math.random() * 0.72).toFixed(2))
    params.delayMix = Math.round(Math.random() * 55)
    params.delayTime = Number((0.1 + Math.random() * 0.34).toFixed(2))
    params.springTension = Math.round(140 + Math.random() * 260)
    activePresetId.value = 'custom'
    triggerPad(Math.floor(Math.random() * 8), { velocity: 0.9, source: 'pad' })
    setManualFeedback(`PATCH MUTATED // 随机生成 ${nextWave.toUpperCase()} 模块音色`)
  }

  // Sequencer controls
  function stopSequencer() {
    if (seqTimer) {
      clearInterval(seqTimer)
      seqTimer = null
    }
    isPlaying.value = false
    currentStep.value = -1
  }

  function startSequencerInterval() {
    if (seqTimer) clearInterval(seqTimer)
    const stepMs = Math.round((60 / clamp(bpm.value, 60, 220) / 2) * 1000) // 8th notes
    seqTimer = setInterval(() => {
      const next = (currentStep.value + 1) % steps.value.length
      currentStep.value = next
      const step = steps.value[next]
      if (step?.active) {
        triggerPad(step.padIndex, {
          velocity: step.accent ? 0.98 : 0.76,
          source: 'seq',
          accent: step.accent,
          holdMs: Math.min(220, Math.round(stepMs * 0.75)),
        })
      }
    }, stepMs)
  }

  function toggleSequencer() {
    if (isPlaying.value) {
      stopSequencer()
      setManualFeedback('SEQUENCER // 8 步音序器已停止')
      return
    }
    ensureAudioEngine()
    isPlaying.value = true
    currentStep.value = 0
    const first = steps.value[0]
    if (first?.active) {
      triggerPad(first.padIndex, {
        velocity: first.accent ? 0.98 : 0.78,
        source: 'seq',
        accent: first.accent,
      })
    }
    startSequencerInterval()
    setManualFeedback(`SEQUENCER RUNNING // ${bpm.value} BPM 步进触发中`)
  }

  watch(bpm, () => {
    if (isPlaying.value) {
      startSequencerInterval()
    }
  })

  function toggleStep(index: number) {
    const step = steps.value[index]
    if (!step) return
    step.active = !step.active
  }

  function cycleStepPad(index: number) {
    const step = steps.value[index]
    if (!step) return
    step.padIndex = (step.padIndex + 1) % 8
    step.active = true
  }

  function toggleStepAccent(index: number) {
    const step = steps.value[index]
    if (!step) return
    step.accent = !step.accent
    if (step.accent) step.active = true
  }

  function randomizePattern() {
    steps.value = steps.value.map((s) => ({
      ...s,
      active: Math.random() > 0.3,
      padIndex: Math.floor(Math.random() * 8),
      accent: Math.random() > 0.68,
    }))
    if (!steps.value.some((s) => s.active)) {
      steps.value[0]!.active = true
    }
    setManualFeedback('SEQUENCER // 已随机生成 8 步节奏脉冲')
  }

  function clearPattern() {
    steps.value = steps.value.map((s) => ({ ...s, active: false, accent: false }))
    setManualFeedback('SEQUENCER // 已清空步进序列')
  }

  function toggleMute() {
    muted.value = !muted.value
    setManualFeedback(muted.value ? 'AUDIO // 静音模式已开启' : 'AUDIO // 主输出已恢复')
  }

  /**
   * Reads live analyser waveform & spectrum if Web Audio is active and non-silent.
   * Returns true when real audio signal is present, false to let UI use deterministic synthesis preview.
   */
  function readLiveAnalyser(
    timeBuffer: Float32Array<ArrayBuffer>,
    freqBuffer: Uint8Array<ArrayBuffer>,
  ): boolean {
    if (!engine || muted.value) return false
    engine.analyser.getFloatTimeDomainData(timeBuffer)
    engine.analyser.getByteFrequencyData(freqBuffer)
    let peak = 0
    for (let i = 0; i < timeBuffer.length; i += 4) {
      const abs = Math.abs(timeBuffer[i] ?? 0)
      if (abs > peak) peak = abs
    }
    return peak > 0.002
  }

  function exportPatchJson(): string {
    return JSON.stringify(
      {
        module: 'KINETIC SYNTH 09 // EXP-01',
        preset: activePresetId.value,
        scale: scaleId.value,
        octaveShift: octaveShift.value,
        bpm: bpm.value,
        params: { ...params },
        pattern: steps.value.map((s) => ({
          step: s.index + 1,
          active: s.active,
          pad: s.padIndex + 1,
          accent: s.accent,
        })),
      },
      null,
      2,
    )
  }

  onUnmounted(() => {
    stopSequencer()
    padTimers.forEach((timer) => clearTimeout(timer))
    padTimers.clear()
    if (engine) {
      engine.ctx.close().catch(() => {})
      engine = null
    }
  })

  return {
    activePresetId,
    currentPreset,
    params,
    scaleId,
    currentScale,
    octaveShift,
    scopeMode,
    muted,
    audioReady,
    patchModalOpen,
    bpm,
    isPlaying,
    currentStep,
    steps,
    pads,
    activePadIndices,
    triggerCount,
    lastFeedback,
    lastTrigger,
    triggerPad,
    updateParam,
    setWaveform,
    setScale,
    shiftOctave,
    loadPreset,
    randomizePatch,
    toggleSequencer,
    toggleStep,
    cycleStepPad,
    toggleStepAccent,
    randomizePattern,
    clearPattern,
    toggleMute,
    readLiveAnalyser,
    exportPatchJson,
  }
}
