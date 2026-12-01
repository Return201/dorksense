<script setup lang="ts">
import { computed, onUnmounted, ref, watch } from 'vue'

const props = withDefaults(
  defineProps<{
    label: string
    modelValue: number
    min: number
    max: number
    step?: number
    unit?: string
    accentColor?: string
    springTension?: number
    formatValue?: (val: number) => string
  }>(),
  {
    step: 0.01,
    unit: '',
    accentColor: '#00F0A8',
    springTension: 260,
    formatValue: undefined,
  },
)

const emit = defineEmits<{
  'update:modelValue': [value: number]
}>()

const trackEl = ref<HTMLElement | null>(null)
const isDragging = ref(false)

const normTarget = computed(() => {
  const span = props.max - props.min
  if (span <= 0) return 0
  return Math.min(1, Math.max(0, (props.modelValue - props.min) / span))
})

const animNorm = ref(normTarget.value)
let velocity = 0
let rafId: number | null = null
let lastTs = 0

function animateSpring() {
  if (rafId !== null || typeof window === 'undefined' || typeof requestAnimationFrame === 'undefined') {
    animNorm.value = normTarget.value
    return
  }
  lastTs = performance.now()
  const stepFrame = (ts: number) => {
    const dt = Math.min(0.032, Math.max(0.004, (ts - lastTs) / 1000))
    lastTs = ts
    const k = Math.max(90, props.springTension)
    const damping = Math.sqrt(k) * 1.25
    const force = (normTarget.value - animNorm.value) * k
    velocity = (velocity + force * dt) * Math.max(0, 1 - damping * dt)
    animNorm.value += velocity * dt

    if (Math.abs(normTarget.value - animNorm.value) < 0.001 && Math.abs(velocity) < 0.001) {
      animNorm.value = normTarget.value
      velocity = 0
      rafId = null
      return
    }
    rafId = requestAnimationFrame(stepFrame)
  }
  rafId = requestAnimationFrame(stepFrame)
}

watch(normTarget, () => {
  if (isDragging.value) {
    animNorm.value = normTarget.value
    velocity = 0
  } else {
    animateSpring()
  }
})

const clampedDisplayPct = computed(() => Math.min(100, Math.max(0, animNorm.value * 100)))

const formatted = computed(() => {
  if (props.formatValue) return props.formatValue(props.modelValue)
  return `${props.modelValue}${props.unit}`
})

function updateFromClientY(clientY: number) {
  const el = trackEl.value
  if (!el) return
  const rect = el.getBoundingClientRect()
  if (rect.height <= 0) return
  const ratio = 1 - (clientY - rect.top) / rect.height
  const clamped = Math.min(1, Math.max(0, ratio))
  const raw = props.min + clamped * (props.max - props.min)
  const stepped = Math.round(raw / props.step) * props.step
  emit('update:modelValue', Number(Math.min(props.max, Math.max(props.min, stepped)).toFixed(4)))
}

function onPointerDown(e: PointerEvent) {
  e.preventDefault()
  isDragging.value = true
  updateFromClientY(e.clientY)
  window.addEventListener('pointermove', onPointerMove)
  window.addEventListener('pointerup', onPointerUp)
}

function onPointerMove(e: PointerEvent) {
  if (!isDragging.value) return
  updateFromClientY(e.clientY)
}

function onPointerUp() {
  if (!isDragging.value) return
  isDragging.value = false
  window.removeEventListener('pointermove', onPointerMove)
  window.removeEventListener('pointerup', onPointerUp)
  velocity += 0.35
  animateSpring()
}

function onKeyDown(e: KeyboardEvent) {
  let delta = 0
  if (e.key === 'ArrowUp' || e.key === 'ArrowRight') delta = props.step * 2
  if (e.key === 'ArrowDown' || e.key === 'ArrowLeft') delta = -props.step * 2
  if (delta !== 0) {
    e.preventDefault()
    const next = Math.min(props.max, Math.max(props.min, Number((props.modelValue + delta).toFixed(4))))
    emit('update:modelValue', next)
  }
}

onUnmounted(() => {
  if (rafId !== null) cancelAnimationFrame(rafId)
  window.removeEventListener('pointermove', onPointerMove)
  window.removeEventListener('pointerup', onPointerUp)
})
</script>

<template>
  <div class="flex flex-col items-center select-none">
    <div
      ref="trackEl"
      role="slider"
      tabindex="0"
      :aria-label="label"
      :aria-valuemin="min"
      :aria-valuemax="max"
      :aria-valuenow="modelValue"
      :data-synth-fader="label.toLowerCase()"
      class="relative h-28 w-10 cursor-ns-resize border-[3px] border-[#0B0B0D] bg-[#0B0B0D] p-1"
      @pointerdown="onPointerDown"
      @keydown="onKeyDown"
    >
      <!-- Center guide rail -->
      <div
        class="pointer-events-none absolute top-2 bottom-2 left-1/2 w-[2px] -translate-x-1/2 bg-[#F5F2E8]/25"
        aria-hidden="true"
      />

      <!-- Fill Bar -->
      <div
        class="pointer-events-none absolute right-1 bottom-1 left-1"
        :style="{
          height: `calc(${clampedDisplayPct}% - 4px)`,
          backgroundColor: accentColor,
          minHeight: '4px',
        }"
      />

      <!-- Mechanical Fader Cap -->
      <div
        class="pointer-events-none absolute right-[-3px] left-[-3px] h-5 border-[2.5px] border-[#0B0B0D] bg-[#F5F2E8] shadow-[2px_2px_0_#0B0B0D]"
        :style="{
          bottom: `calc(${clampedDisplayPct}% - 10px)`,
        }"
      >
        <div class="mx-1.5 mt-[6px] h-[2px] bg-[#FF3D00]" />
      </div>
    </div>

    <span class="mt-2 font-mono text-[11px] font-extrabold tracking-wider text-[#0B0B0D]">
      {{ label }}
    </span>
    <span class="font-mono text-[10px] font-bold text-[#0B0B0D]/75 tabular-nums">
      {{ formatted }}
    </span>
  </div>
</template>
