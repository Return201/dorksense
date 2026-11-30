<script setup lang="ts">
import { onMounted, onUnmounted, reactive, ref } from 'vue'

// Live cursor coordinates inside hero
const heroRef = ref<HTMLElement | null>(null)
const pointer = reactive({ x: 420, y: 218 })

function handlePointerMove(e: PointerEvent) {
  const el = heroRef.value
  if (!el) return
  const rect = el.getBoundingClientRect()
  pointer.x = Math.max(0, Math.round(e.clientX - rect.left))
  pointer.y = Math.max(0, Math.round(e.clientY - rect.top))
}

// Interactive draggable Neo-Brutalist stickers
interface Sticker {
  id: string
  label: string
  bg: string
  text: string
  rotate: number
  x: number
  y: number
  z: number
}

const stickers = ref<Sticker[]>([
  { id: 's1', label: '★ ZERO SLOP', bg: '#D8FF00', text: '#0B0B0D', rotate: -6, x: 0, y: 0, z: 10 },
  { id: 's2', label: 'RAW VUE 3', bg: '#FF3D00', text: '#F5F2E8', rotate: 4, x: 0, y: 0, z: 11 },
  { id: 's3', label: 'NO SOFT BLUR', bg: '#1B4DFF', text: '#F5F2E8', rotate: -3, x: 0, y: 0, z: 12 },
  { id: 's4', label: '100% LOUD', bg: '#00F0A8', text: '#0B0B0D', rotate: 5, x: 0, y: 0, z: 13 },
])

let topZ = 20
let dragging: { sticker: Sticker; startX: number; startY: number; origX: number; origY: number } | null = null

function startDrag(sticker: Sticker, e: PointerEvent) {
  ;(e.currentTarget as HTMLElement).setPointerCapture?.(e.pointerId)
  topZ += 1
  sticker.z = topZ
  dragging = {
    sticker,
    startX: e.clientX,
    startY: e.clientY,
    origX: sticker.x,
    origY: sticker.y,
  }
}

function onDragMove(e: PointerEvent) {
  if (!dragging) return
  dragging.sticker.x = dragging.origX + (e.clientX - dragging.startX)
  dragging.sticker.y = dragging.origY + (e.clientY - dragging.startY)
}

function endDrag() {
  dragging = null
}

function resetStickers() {
  stickers.value.forEach((s) => {
    s.x = 0
    s.y = 0
  })
}

// Interactive Artifact Window inside Hero
type VisualMode = 'RADAR' | 'HYPERGRID' | 'SYNTH' | 'BRUTAL'
const visualModes: VisualMode[] = ['RADAR', 'HYPERGRID', 'SYNTH', 'BRUTAL']
const activeMode = ref<VisualMode>('RADAR')
const pulseBars = ref([42, 85, 63, 95, 51, 78, 36, 90, 68, 54, 88, 72])
let barTimer: ReturnType<typeof setInterval> | undefined

function shuffleBars() {
  pulseBars.value = pulseBars.value.map(() => Math.floor(24 + Math.random() * 76))
}

function cycleMode() {
  const idx = visualModes.indexOf(activeMode.value)
  activeMode.value = visualModes[(idx + 1) % visualModes.length] ?? 'RADAR'
  shuffleBars()
}

onMounted(() => {
  barTimer = setInterval(shuffleBars, 1600)
})

onUnmounted(() => {
  if (barTimer) clearInterval(barTimer)
})
</script>

<template>
  <section
    ref="heroRef"
    class="relative overflow-hidden border-b-[3px] border-[#0B0B0D] bg-[#F5F2E8] bg-grid-paper"
    @pointermove="handlePointerMove"
  >
    <!-- Decorative corner telemetry strip -->
    <div
      class="flex flex-wrap items-center justify-between gap-2 border-b-[3px] border-[#0B0B0D] bg-[#0B0B0D] px-4 py-2 font-mono text-[11px] font-bold tracking-widest text-[#F5F2E8] sm:px-6 lg:px-10"
    >
      <div class="flex items-center gap-3">
        <span class="inline-flex items-center gap-1.5 text-[#D8FF00]">
          <span class="inline-block h-2.5 w-2.5 animate-pulse bg-[#D8FF00]" />
          LIVE EXPERIMENT
        </span>
        <span class="hidden opacity-50 sm:inline">|</span>
        <span class="hidden sm:inline">DORKSENSE DIGITAL STUDIO // SHANGHAI &amp; CLOUD</span>
      </div>
      <div class="flex items-center gap-4 tabular-nums">
        <span class="text-[#00F0A8]">PTR [X:{{ String(pointer.x).padStart(4, '0') }} Y:{{ String(pointer.y).padStart(4, '0') }}]</span>
        <span class="hidden text-[#FFE100] md:inline">MODE: NEO-BRUTALIST</span>
      </div>
    </div>

    <div class="mx-auto grid max-w-[1440px] gap-10 px-4 py-12 sm:px-6 sm:py-16 lg:grid-cols-12 lg:items-center lg:gap-8 lg:px-10 lg:py-20">
      <!-- Left Editorial Column -->
      <div class="relative z-10 lg:col-span-7">
        <div class="mb-5 inline-flex flex-wrap items-center gap-2">
          <span class="brutal-box-sm bg-[#FFE100] px-3 py-1 font-mono text-xs font-extrabold tracking-widest uppercase">
            VOL.04 // ANTI-BORING WEB
          </span>
          <span class="border-2 border-[#0B0B0D] bg-[#F5F2E8] px-3 py-1 font-mono text-xs font-bold">
            VUE 3 × TAILWIND CSS
          </span>
        </div>

        <h1 class="font-['Syne','Archivo_Black',sans-serif] text-[clamp(3.3rem,10.5vw,7.4rem)] leading-[0.88] font-extrabold tracking-[-0.04em] text-[#0B0B0D]">
          <span class="block">dork</span>
          <span class="relative mt-1 inline-block">
            <span
              class="relative z-10 inline-block border-[4px] border-[#0B0B0D] bg-[#D8FF00] px-3 pb-1 shadow-[8px_8px_0_#0B0B0D] sm:px-5"
            >
              sense
            </span>
            <span
              class="ml-3 inline-block align-top font-mono text-base font-extrabold tracking-tight text-[#FF3D00] sm:text-xl"
            >
              ®26
            </span>
          </span>
        </h1>

        <p class="mt-7 max-w-2xl text-lg leading-relaxed font-semibold text-[#0B0B0D] sm:text-xl">
          我们把<span class="mx-1 border-b-[4px] border-[#FF3D00] bg-[#FFE100]/70 px-1 font-bold">极客偏执</span>做成锋利的视觉武器。告别千篇一律的柔和渐变与平庸模板——用粗粝轮廓、炸裂撞色与物理动效重构数字界面。
        </p>

        <!-- Primary CTA Buttons -->
        <div class="mt-8 flex flex-wrap items-center gap-4">
          <a
            href="#vault"
            class="brutal-btn inline-flex items-center gap-3 bg-[#FF3D00] px-6 py-4 font-mono text-sm font-extrabold tracking-wider text-[#F5F2E8] sm:text-base"
          >
            <span>探索实验作品</span>
            <span class="border-2 border-[#F5F2E8] bg-[#0B0B0D] px-1.5 py-0.5 text-xs text-[#D8FF00]">
              04 ↘
            </span>
          </a>

          <a
            href="#playground"
            class="brutal-btn inline-flex items-center gap-2.5 bg-[#00F0A8] px-6 py-4 font-mono text-sm font-extrabold tracking-wider text-[#0B0B0D] sm:text-base"
          >
            <span>启动混沌工坊</span>
            <span aria-hidden="true">⚡</span>
          </a>
        </div>

        <!-- Draggable Brutalist Stickers Tray -->
        <div class="mt-10 border-t-[3px] border-dashed border-[#0B0B0D]/40 pt-6">
          <div class="mb-3 flex items-center justify-between gap-2">
            <span class="font-mono text-xs font-bold tracking-wider uppercase opacity-75">
              ↳ DRAG THESE STAMPS // 可自由拖拽贴纸
            </span>
            <button
              type="button"
              class="cursor-pointer border-2 border-[#0B0B0D] bg-[#F5F2E8] px-2.5 py-0.5 font-mono text-[11px] font-bold hover:bg-[#0B0B0D] hover:text-[#D8FF00]"
              @click="resetStickers"
            >
              RESET ↺
            </button>
          </div>

          <div class="flex flex-wrap gap-3">
            <button
              v-for="sticker in stickers"
              :key="sticker.id"
              type="button"
              class="brutal-box-sm cursor-grab touch-none px-3.5 py-2 font-mono text-xs font-extrabold tracking-wider select-none active:cursor-grabbing"
              :style="{
                backgroundColor: sticker.bg,
                color: sticker.text,
                zIndex: sticker.z,
                transform: `translate3d(${sticker.x}px, ${sticker.y}px, 0) rotate(${sticker.rotate}deg)`,
              }"
              @pointerdown="startDrag(sticker, $event)"
              @pointermove="onDragMove"
              @pointerup="endDrag"
              @pointercancel="endDrag"
            >
              {{ sticker.label }}
            </button>
          </div>
        </div>
      </div>

      <!-- Right Interactive Brutalist OS Artifact Window -->
      <div class="relative z-10 lg:col-span-5">
        <div class="brutal-box-lg relative bg-[#0B0B0D] text-[#F5F2E8]">
          <!-- Window Title Bar -->
          <div class="flex items-center justify-between border-b-[3px] border-[#0B0B0D] bg-[#D8FF00] px-4 py-2.5 text-[#0B0B0D]">
            <div class="flex items-center gap-2">
              <span class="h-3.5 w-3.5 border-2 border-[#0B0B0D] bg-[#FF3D00]" />
              <span class="h-3.5 w-3.5 border-2 border-[#0B0B0D] bg-[#FFE100]" />
              <span class="h-3.5 w-3.5 border-2 border-[#0B0B0D] bg-[#00F0A8]" />
              <span class="ml-2 font-mono text-xs font-extrabold tracking-wider">DORK_OS // LAB.EXE</span>
            </div>
            <button
              type="button"
              class="cursor-pointer border-2 border-[#0B0B0D] bg-[#0B0B0D] px-2 py-0.5 font-mono text-[10px] font-bold text-[#D8FF00] hover:bg-[#FF3D00] hover:text-[#F5F2E8]"
              @click="cycleMode"
            >
              MUTATE ↻
            </button>
          </div>

          <!-- Interactive Generative Stage -->
          <div
            class="relative flex h-[310px] cursor-pointer items-center justify-center overflow-hidden bg-halftone-light p-6 sm:h-[350px]"
            role="button"
            tabindex="0"
            aria-label="点击切换实验视觉模式"
            @click="cycleMode"
            @keydown.enter.prevent="cycleMode"
            @keydown.space.prevent="cycleMode"
          >
            <!-- Mode 1: RADAR -->
            <svg
              v-if="activeMode === 'RADAR'"
              viewBox="0 0 280 280"
              class="h-full max-h-[260px] w-full max-w-[260px]"
              aria-hidden="true"
            >
              <circle cx="140" cy="140" r="122" fill="#1B4DFF" stroke="#F5F2E8" stroke-width="4" />
              <circle cx="140" cy="140" r="88" fill="#0B0B0D" stroke="#D8FF00" stroke-width="3" stroke-dasharray="10 6" />
              <circle cx="140" cy="140" r="52" fill="#FF3D00" stroke="#0B0B0D" stroke-width="4" />
              <g class="origin-center animate-spin-slow">
                <line x1="140" y1="18" x2="140" y2="262" stroke="#D8FF00" stroke-width="3" />
                <line x1="18" y1="140" x2="262" y2="140" stroke="#D8FF00" stroke-width="3" />
                <rect x="176" y="64" width="26" height="26" fill="#00F0A8" stroke="#0B0B0D" stroke-width="3" />
              </g>
              <polygon points="140,104 172,158 108,158" fill="#FFE100" stroke="#0B0B0D" stroke-width="4" />
            </svg>

            <!-- Mode 2: HYPERGRID -->
            <svg
              v-else-if="activeMode === 'HYPERGRID'"
              viewBox="0 0 280 280"
              class="h-full max-h-[260px] w-full max-w-[260px]"
              aria-hidden="true"
            >
              <rect x="16" y="16" width="248" height="248" fill="#D8FF00" stroke="#F5F2E8" stroke-width="4" />
              <g stroke="#0B0B0D" stroke-width="3">
                <line x1="16" y1="78" x2="264" y2="78" />
                <line x1="16" y1="140" x2="264" y2="140" />
                <line x1="16" y1="202" x2="264" y2="202" />
                <line x1="78" y1="16" x2="78" y2="264" />
                <line x1="140" y1="16" x2="140" y2="264" />
                <line x1="202" y1="16" x2="202" y2="264" />
              </g>
              <rect x="78" y="78" width="62" height="62" fill="#FF3D00" stroke="#0B0B0D" stroke-width="4" />
              <rect x="140" y="140" width="62" height="62" fill="#1B4DFF" stroke="#0B0B0D" stroke-width="4" />
              <circle cx="202" cy="78" r="30" fill="#00F0A8" stroke="#0B0B0D" stroke-width="4" />
              <circle cx="78" cy="202" r="24" fill="#0B0B0D" />
            </svg>

            <!-- Mode 3: SYNTH -->
            <div v-else-if="activeMode === 'SYNTH'" class="flex h-full w-full flex-col justify-between p-2">
              <div class="flex items-center justify-between font-mono text-xs font-bold text-[#00F0A8]">
                <span>OSCILLATOR // 128 BPM</span>
                <span class="bg-[#FF3D00] px-2 py-0.5 text-[#F5F2E8]">CLIPPING</span>
              </div>
              <div class="my-4 flex h-44 items-end gap-2">
                <div
                  v-for="(bar, idx) in pulseBars"
                  :key="idx"
                  class="flex-1 border-2 border-[#0B0B0D] transition-all duration-500 ease-out"
                  :style="{
                    height: `${bar}%`,
                    backgroundColor:
                      idx % 3 === 0 ? '#D8FF00' : idx % 3 === 1 ? '#00F0A8' : '#FF3D8B',
                  }"
                />
              </div>
              <div class="flex justify-between font-mono text-[10px] text-[#F5F2E8]/70">
                <span>60Hz</span>
                <span>250Hz</span>
                <span>1kHz</span>
                <span>4kHz</span>
                <span>16kHz</span>
              </div>
            </div>

            <!-- Mode 4: BRUTAL -->
            <div v-else class="relative flex h-full w-full items-center justify-center">
              <div class="brutal-box -rotate-6 bg-[#FF3D8B] px-6 py-4 text-center text-[#0B0B0D]">
                <div class="font-['Syne',sans-serif] text-4xl font-extrabold tracking-tight">
                  MAKE IT
                </div>
                <div class="mt-1 bg-[#0B0B0D] px-3 py-1 font-mono text-2xl font-extrabold text-[#D8FF00]">
                  UNIGNORABLE
                </div>
              </div>
            </div>

            <!-- Corner hint -->
            <span
              class="absolute right-3 bottom-3 border-2 border-[#F5F2E8] bg-[#0B0B0D] px-2 py-0.5 font-mono text-[10px] font-bold text-[#D8FF00]"
            >
              CLICK STAGE // {{ activeMode }}
            </span>
          </div>

          <!-- Mode Selector Footer Bar -->
          <div class="grid grid-cols-4 border-t-[3px] border-[#0B0B0D] bg-[#F5F2E8]">
            <button
              v-for="mode in visualModes"
              :key="mode"
              type="button"
              class="cursor-pointer border-r-[2px] border-[#0B0B0D] py-2.5 font-mono text-[11px] font-extrabold tracking-wider transition-colors last:border-r-0"
              :class="
                activeMode === mode
                  ? 'bg-[#1B4DFF] text-[#F5F2E8]'
                  : 'bg-[#F5F2E8] text-[#0B0B0D] hover:bg-[#FFE100]'
              "
              @click="activeMode = mode"
            >
              {{ mode }}
            </button>
          </div>
        </div>

        <!-- Floating stat sticker anchored to right card -->
        <div
          class="brutal-box-sm animate-float-slow absolute -right-2 -bottom-5 hidden bg-[#FFE100] px-4 py-2 font-mono text-xs font-extrabold text-[#0B0B0D] sm:block"
        >
          FPS: 60 // ZERO COMPROMISE
        </div>
      </div>
    </div>
  </section>
</template>
