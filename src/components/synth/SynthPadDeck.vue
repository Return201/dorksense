<script setup lang="ts">
import { onMounted, onUnmounted } from 'vue'
import { PAD_KEY_HINTS, SYNTH_SCALES, type ScaleId, type SynthPadItem } from '@/types/synth'

defineProps<{
  pads: SynthPadItem[]
  activePadIndices: number[]
  scaleId: ScaleId
  octaveShift: number
  springTension: number
}>()

const emit = defineEmits<{
  triggerPad: [
    payload: {
      index: number
      velocity: number
      source: 'pad' | 'key'
    },
  ]
  selectScale: [id: ScaleId]
  shiftOctave: [delta: number]
}>()

function onPadPointerDown(padIndex: number, e: PointerEvent) {
  const el = e.currentTarget as HTMLElement | null
  let velocity = 0.88
  if (el) {
    const rect = el.getBoundingClientRect()
    if (rect.height > 0) {
      // Hitting closer to bottom edge produces harder velocity (0.55 .. 1.0)
      const relY = Math.min(1, Math.max(0, (e.clientY - rect.top) / rect.height))
      velocity = Number((0.55 + relY * 0.45).toFixed(2))
    }
  }
  emit('triggerPad', { index: padIndex, velocity, source: 'pad' })
}

function onPadClick(padIndex: number, e: MouseEvent) {
  // Support keyboard activation (Enter/Space emits click with detail === 0) and unit tests using .trigger('click')
  if (e.detail === 0 || !('PointerEvent' in window)) {
    emit('triggerPad', { index: padIndex, velocity: 0.9, source: 'pad' })
  }
}

function onKeyDown(e: KeyboardEvent) {
  if (e.repeat) return
  const target = e.target as HTMLElement | null
  if (
    target &&
    (target.tagName === 'INPUT' ||
      target.tagName === 'TEXTAREA' ||
      target.tagName === 'SELECT' ||
      target.isContentEditable)
  ) {
    return
  }
  const key = e.key.toUpperCase()
  const idx = PAD_KEY_HINTS.indexOf(key as (typeof PAD_KEY_HINTS)[number])
  if (idx !== -1) {
    emit('triggerPad', { index: idx, velocity: 0.92, source: 'key' })
  }
}

onMounted(() => window.addEventListener('keydown', onKeyDown))
onUnmounted(() => window.removeEventListener('keydown', onKeyDown))
</script>

<template>
  <section class="brutal-box bg-[#F5F2E8] p-4 sm:p-5" aria-label="机械触发垫与音阶控制">
    <!-- Top Header & Scale/Octave Controls -->
    <div class="mb-4 flex flex-wrap items-center justify-between gap-3 border-b-[3px] border-[#0B0B0D] pb-3">
      <div>
        <div class="font-mono text-[10px] font-extrabold tracking-widest text-[#FF3D00]">
          04 // KINETIC TRIGGER PADS
        </div>
        <h2 class="font-['Syne',sans-serif] text-xl font-extrabold tracking-tight text-[#0B0B0D]">
          机械弹簧触发垫 <span class="font-mono text-xs font-bold opacity-65">[KEY: A–K]</span>
        </h2>
      </div>

      <div class="flex flex-wrap items-center gap-2">
        <!-- Scale Switcher -->
        <div class="flex flex-wrap items-center gap-1" role="group" aria-label="音阶切换">
          <button
            v-for="sc in SYNTH_SCALES"
            :key="sc.id"
            type="button"
            :data-scale-btn="sc.id"
            class="cursor-pointer border-2 border-[#0B0B0D] px-2 py-1 font-mono text-[10px] font-extrabold transition-colors"
            :class="
              scaleId === sc.id
                ? 'bg-[#0B0B0D] text-[#D8FF00]'
                : 'bg-[#EDE8D5] text-[#0B0B0D] hover:bg-[#D8FF00]'
            "
            :aria-pressed="scaleId === sc.id"
            @click="emit('selectScale', sc.id)"
          >
            {{ sc.zhName }}
          </button>
        </div>

        <!-- Octave Shifter -->
        <div class="flex items-center border-2 border-[#0B0B0D] bg-[#EDE8D5] font-mono text-xs font-extrabold">
          <button
            type="button"
            data-octave-down
            class="cursor-pointer px-2 py-1 hover:bg-[#D8FF00] disabled:opacity-35"
            :disabled="octaveShift <= -1"
            aria-label="降低一个八度"
            @click="emit('shiftOctave', -1)"
          >
            -OCT
          </button>
          <span class="border-x-2 border-[#0B0B0D] bg-[#0B0B0D] px-2 py-1 text-[11px] text-[#D8FF00] tabular-nums">
            {{ octaveShift >= 0 ? `+${octaveShift}` : octaveShift }}
          </span>
          <button
            type="button"
            data-octave-up
            class="cursor-pointer px-2 py-1 hover:bg-[#D8FF00] disabled:opacity-35"
            :disabled="octaveShift >= 1"
            aria-label="升高一个八度"
            @click="emit('shiftOctave', 1)"
          >
            +OCT
          </button>
        </div>
      </div>
    </div>

    <!-- 8 Mechanical Pads Grid -->
    <div class="grid grid-cols-2 gap-3 sm:grid-cols-4">
      <button
        v-for="pad in pads"
        :key="pad.index"
        type="button"
        :data-synth-pad="pad.index"
        class="group relative flex h-24 cursor-pointer flex-col justify-between border-[3px] border-[#0B0B0D] p-3 text-left transition-all select-none sm:h-28"
        :style="{
          backgroundColor: activePadIndices.includes(pad.index) ? '#0B0B0D' : pad.accentBg,
          color: activePadIndices.includes(pad.index) ? '#D8FF00' : pad.accentText,
          boxShadow: activePadIndices.includes(pad.index)
            ? '1px 1px 0 0 #0B0B0D'
            : '5px 5px 0 0 #0B0B0D',
          transform: activePadIndices.includes(pad.index)
            ? 'translate(4px, 4px) scale(0.97)'
            : 'translate(0, 0) scale(1)',
          transitionDuration: `${Math.max(70, Math.round(210 - (springTension - 120) * 0.35))}ms`,
          transitionTimingFunction: 'cubic-bezier(0.34, 1.56, 0.64, 1)',
        }"
        @pointerdown="onPadPointerDown(pad.index, $event)"
        @click="onPadClick(pad.index, $event)"
      >
        <div class="flex w-full items-center justify-between">
          <span
            class="border-2 border-current px-1.5 py-0.5 font-mono text-[10px] font-extrabold leading-none"
          >
            KEY {{ pad.keyHint }}
          </span>
          <span
            class="h-2.5 w-2.5 border-2 border-current transition-transform"
            :class="activePadIndices.includes(pad.index) ? 'scale-125 bg-[#D8FF00]' : 'bg-transparent'"
            aria-hidden="true"
          />
        </div>

        <div>
          <div class="font-['Syne',sans-serif] text-2xl font-extrabold leading-none tracking-tight">
            {{ pad.noteName }}
          </div>
          <div class="mt-1 font-mono text-[10px] font-bold opacity-80 tabular-nums">
            {{ Math.round(pad.frequency) }} Hz · P{{ pad.index + 1 }}
          </div>
        </div>
      </button>
    </div>
  </section>
</template>
