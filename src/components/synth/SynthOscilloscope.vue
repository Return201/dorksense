<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref } from 'vue'
import type { TriggerEvent } from '@/composables/useSynthStudio'
import type { ScopeMode, SynthParams } from '@/types/synth'

const props = defineProps<{
  params: SynthParams
  scopeMode: ScopeMode
  lastTrigger: TriggerEvent
  isPlaying: boolean
  readLiveAnalyser: (
    timeBuffer: Float32Array<ArrayBuffer>,
    freqBuffer: Uint8Array<ArrayBuffer>,
  ) => boolean
}>()

const emit = defineEmits<{
  'update:scopeMode': [mode: ScopeMode]
}>()

const WIDTH = 460
const HEIGHT = 180
const POINTS = 96

const wavePoints = ref<string>('0,90 460,90')
const spectrumBars = ref<number[]>(Array.from({ length: 24 }, () => 18))
const lissajousPoints = ref<string>('230,90')
const peakLevel = ref<number>(0.24)
const fpsReadout = ref<number>(60)

const timeBuf = new Float32Array(new ArrayBuffer(512 * Float32Array.BYTES_PER_ELEMENT))
const freqBuf = new Uint8Array(new ArrayBuffer(512))

let rafId: number | null = null
let phase = 0
let frameCount = 0
let fpsLastCheck = 0

function sampleWave(type: SynthParams['waveform'], t: number): number {
  const frac = ((t % 1) + 1) % 1
  if (type === 'square') return frac < 0.5 ? 1 : -1
  if (type === 'sawtooth') return 2 * frac - 1
  if (type === 'triangle') return 1 - 4 * Math.abs(frac - 0.5)
  return Math.sin(t * Math.PI * 2)
}

function buildVisualFrame(nowMs: number) {
  const hasLiveAudio = props.readLiveAnalyser(timeBuf, freqBuf)
  const sinceHit = props.lastTrigger.timestamp > 0 ? (Date.now() - props.lastTrigger.timestamp) / 1000 : 99
  const envelopeBoost = Math.max(0, 1 - sinceHit / Math.max(0.35, props.params.release + 0.35))
  const cutoffFactor = Math.min(1, Math.max(0.18, Math.log10(props.params.cutoff / 100) / 2.1))
  const driveFactor = 1 + (props.params.drive / 100) * 1.4
  const freqCycles = Math.min(6, Math.max(1.5, props.lastTrigger.frequency / 110))

  phase += 0.045 + (props.isPlaying ? 0.03 : 0) + envelopeBoost * 0.04

  if (props.scopeMode === 'wave') {
    const coords: string[] = []
    let maxAmp = 0
    for (let i = 0; i < POINTS; i += 1) {
      const x = (i / (POINTS - 1)) * WIDTH
      let yNorm = 0
      if (hasLiveAudio) {
        const bufIdx = Math.floor((i / POINTS) * timeBuf.length)
        yNorm = (timeBuf[bufIdx] ?? 0) * 1.65
      } else {
        const t = (i / POINTS) * freqCycles + phase
        const raw = sampleWave(props.params.waveform, t)
        const sub = Math.sin(((i / POINTS) * freqCycles * 0.5 + phase * 0.5) * Math.PI * 2)
        const mixed = raw * 0.72 + sub * (props.params.subMix / 100) * 0.35
        const clipped = Math.tanh(mixed * driveFactor)
        const amp = (0.28 + envelopeBoost * 0.58) * (0.55 + cutoffFactor * 0.45)
        yNorm = clipped * amp
      }
      maxAmp = Math.max(maxAmp, Math.abs(yNorm))
      const y = HEIGHT / 2 - Math.max(-0.92, Math.min(0.92, yNorm)) * (HEIGHT * 0.42)
      coords.push(`${x.toFixed(1)},${y.toFixed(1)}`)
    }
    wavePoints.value = coords.join(' ')
    peakLevel.value = Math.min(1, Math.max(0.08, maxAmp))
  } else if (props.scopeMode === 'spectrum') {
    const bars: number[] = []
    let maxBar = 0
    const count = 24
    for (let i = 0; i < count; i += 1) {
      let val = 0
      if (hasLiveAudio) {
        const idx = Math.floor((i / count) * (freqBuf.length * 0.45))
        val = (freqBuf[idx] ?? 0) / 255
      } else {
        const normPos = i / (count - 1)
        const cutoffPos = cutoffFactor * 0.92
        const resonanceBump =
          Math.exp(-Math.pow((normPos - cutoffPos) * 7, 2)) * (props.params.resonance / 20)
        const harmonicRoll = normPos < cutoffPos ? 1 - normPos * 0.55 : Math.max(0.08, 1 - (normPos - cutoffPos) * 3.2)
        const shimmer = 0.75 + 0.25 * Math.sin(phase * 2.4 + i * 0.7)
        val = Math.min(1, (harmonicRoll * (0.35 + envelopeBoost * 0.65) + resonanceBump) * shimmer)
      }
      maxBar = Math.max(maxBar, val)
      bars.push(Math.round(8 + val * (HEIGHT - 24)))
    }
    spectrumBars.value = bars
    peakLevel.value = Math.min(1, Math.max(0.1, maxBar))
  } else {
    // Lissajous XY phase vector
    const coords: string[] = []
    const ratio = 1 + Math.round((Math.abs(props.params.detune) / 14) + 1) * 0.5
    const ampX = WIDTH * (0.22 + envelopeBoost * 0.16)
    const ampY = HEIGHT * (0.28 + envelopeBoost * 0.14)
    for (let i = 0; i < 84; i += 1) {
      const a = (i / 83) * Math.PI * 2
      let px = 0
      let py = 0
      if (hasLiveAudio) {
        const idxA = Math.floor((i / 84) * (timeBuf.length - 64))
        px = WIDTH / 2 + (timeBuf[idxA] ?? 0) * WIDTH * 0.42
        py = HEIGHT / 2 + (timeBuf[idxA + 32] ?? 0) * HEIGHT * 0.42
      } else {
        px = WIDTH / 2 + Math.sin(a * 2 + phase) * ampX
        py = HEIGHT / 2 + Math.cos(a * ratio + phase * 1.3) * ampY
      }
      coords.push(`${px.toFixed(1)},${py.toFixed(1)}`)
    }
    lissajousPoints.value = coords.join(' ')
    peakLevel.value = 0.35 + envelopeBoost * 0.6
  }

  frameCount += 1
  if (nowMs - fpsLastCheck >= 600) {
    fpsReadout.value = Math.min(60, Math.max(30, Math.round((frameCount * 1000) / Math.max(1, nowMs - fpsLastCheck))))
    frameCount = 0
    fpsLastCheck = nowMs
  }
}

onMounted(() => {
  buildVisualFrame(0)
  if (typeof window !== 'undefined' && typeof requestAnimationFrame !== 'undefined') {
    fpsLastCheck = performance.now()
    const loop = (ts: number) => {
      buildVisualFrame(ts)
      rafId = requestAnimationFrame(loop)
    }
    rafId = requestAnimationFrame(loop)
  }
})

onUnmounted(() => {
  if (rafId !== null) cancelAnimationFrame(rafId)
})

const modeButtons: { id: ScopeMode; label: string }[] = [
  { id: 'wave', label: 'WAVE' },
  { id: 'spectrum', label: 'SPEC' },
  { id: 'lissajous', label: 'XY' },
]

const meterBars = computed(() => Math.round(peakLevel.value * 10))
</script>

<template>
  <section class="brutal-box flex h-full flex-col bg-[#0B0B0D] text-[#F5F2E8]" aria-label="60fps 矢量示波器">
    <!-- Top CRT Header -->
    <div class="flex flex-wrap items-center justify-between gap-2 border-b-[3px] border-[#D8FF00] px-4 py-2.5">
      <div class="flex items-center gap-2">
        <span class="inline-block h-2.5 w-2.5 bg-[#D8FF00]" aria-hidden="true" />
        <span class="font-mono text-xs font-extrabold tracking-widest text-[#D8FF00]">
          CRT SCOPE // 60FPS VECTOR
        </span>
      </div>

      <div class="flex items-center gap-1.5" role="group" aria-label="示波器显示模式">
        <button
          v-for="m in modeButtons"
          :key="m.id"
          type="button"
          :data-scope-mode="m.id"
          class="cursor-pointer border-2 px-2 py-0.5 font-mono text-[10px] font-extrabold tracking-wider transition-colors"
          :class="
            scopeMode === m.id
              ? 'border-[#D8FF00] bg-[#D8FF00] text-[#0B0B0D]'
              : 'border-[#F5F2E8]/40 bg-transparent text-[#F5F2E8] hover:border-[#D8FF00]'
          "
          :aria-pressed="scopeMode === m.id"
          @click="emit('update:scopeMode', m.id)"
        >
          {{ m.label }}
        </button>
      </div>
    </div>

    <!-- Vector CRT Canvas -->
    <div class="relative flex-1 bg-[#0B0B0D] p-3">
      <svg
        :viewBox="`0 0 ${WIDTH} ${HEIGHT}`"
        class="h-44 w-full border-2 border-[#D8FF00]/40 bg-[#0F120D] sm:h-52"
        role="img"
        aria-label="实时合成器波形可视化"
      >
        <!-- CRT Grid Lines -->
        <g stroke="#D8FF00" stroke-opacity="0.14" stroke-width="1">
          <line v-for="i in 9" :key="`v-${i}`" :x1="i * 46" y1="0" :x2="i * 46" :y2="HEIGHT" />
          <line v-for="j in 3" :key="`h-${j}`" x1="0" :y1="j * 45" :x2="WIDTH" :y2="j * 45" />
        </g>
        <line x1="0" :y1="HEIGHT / 2" :x2="WIDTH" :y2="HEIGHT / 2" stroke="#D8FF00" stroke-opacity="0.32" stroke-dasharray="6 4" />

        <!-- WAVE Mode -->
        <g v-if="scopeMode === 'wave'">
          <polyline
            :points="wavePoints"
            fill="none"
            stroke="#FF3D00"
            stroke-width="6"
            stroke-opacity="0.24"
            stroke-linejoin="round"
          />
          <polyline
            :points="wavePoints"
            fill="none"
            stroke="#D8FF00"
            stroke-width="3"
            stroke-linejoin="round"
          />
        </g>

        <!-- SPECTRUM Mode -->
        <g v-else-if="scopeMode === 'spectrum'">
          <rect
            v-for="(h, idx) in spectrumBars"
            :key="idx"
            :x="10 + idx * 18.5"
            :y="HEIGHT - h"
            width="13"
            :height="h"
            :fill="idx > 17 ? '#FF3D00' : idx > 11 ? '#00F0A8' : '#D8FF00'"
          />
        </g>

        <!-- LISSAJOUS XY Mode -->
        <g v-else>
          <polyline
            :points="lissajousPoints"
            fill="none"
            stroke="#00F0A8"
            stroke-width="3"
            stroke-linejoin="round"
          />
          <circle cx="230" cy="90" r="3" fill="#FF3D00" />
        </g>
      </svg>

      <!-- Corner HUD Overlay -->
      <div class="pointer-events-none absolute top-5 left-5 flex items-center gap-2 font-mono text-[10px] font-extrabold">
        <span class="bg-[#D8FF00] px-1.5 py-0.5 text-[#0B0B0D]">
          {{ params.waveform.toUpperCase() }}
        </span>
        <span class="border border-[#00F0A8]/60 bg-[#0B0B0D]/80 px-1.5 py-0.5 text-[#00F0A8]">
          {{ lastTrigger.noteName }} · {{ Math.round(lastTrigger.frequency) }}Hz
        </span>
      </div>

      <div class="pointer-events-none absolute top-5 right-5 font-mono text-[10px] font-bold text-[#D8FF00]/80 tabular-nums">
        {{ fpsReadout }} FPS
      </div>
    </div>

    <!-- Bottom Telemetry + Peak Meter -->
    <div class="grid grid-cols-3 gap-2 border-t-2 border-[#F5F2E8]/20 bg-[#141418] px-4 py-2.5 font-mono text-[11px]">
      <div>
        <div class="text-[9px] font-bold opacity-60">FILTER CUTOFF</div>
        <div class="font-extrabold text-[#D8FF00] tabular-nums">{{ Math.round(params.cutoff) }} Hz</div>
      </div>
      <div>
        <div class="text-[9px] font-bold opacity-60">SPRING K</div>
        <div class="font-extrabold text-[#00F0A8] tabular-nums">{{ Math.round(params.springTension) }} N/m</div>
      </div>
      <div>
        <div class="text-[9px] font-bold opacity-60">PEAK VU</div>
        <div class="mt-1 flex items-center gap-0.5" aria-hidden="true">
          <span
            v-for="seg in 10"
            :key="seg"
            class="h-2.5 flex-1 border border-[#0B0B0D]"
            :class="
              seg <= meterBars
                ? seg >= 9
                  ? 'bg-[#FF3D00]'
                  : seg >= 7
                    ? 'bg-[#FFE100]'
                    : 'bg-[#D8FF00]'
                : 'bg-[#F5F2E8]/15'
            "
          />
        </div>
      </div>
    </div>
  </section>
</template>
