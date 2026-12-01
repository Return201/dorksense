<script setup lang="ts">
import { computed, onUnmounted, ref, watch } from 'vue'

const props = withDefaults(
  defineProps<{
    label: string
    zhLabel?: string
    modelValue: number
    min: number
    max: number
    step?: number
    defaultValue?: number
    unit?: string
    accentColor?: string
    springTension?: number
    formatValue?: (val: number) => string
  }>(),
  {
    zhLabel: '',
    step: 1,
    defaultValue: undefined,
    unit: '',
    accentColor: '#D8FF00',
    springTension: 260,
    formatValue: undefined,
  },
)

const emit = defineEmits<{
  'update:modelValue': [value: number]
}>()

const isDragging = ref(false)
let dragStartY = 0
let dragStartNorm = 0

// Damped harmonic spring state for visual indicator needle
const normalizedTarget = computed(() => {
  const span = props.max - props.min
  if (span <= 0) return 0
  return Math.min(1, Math.max(0, (props.modelValue - props.min) / span))
})

const animatedNorm = ref(normalizedTarget.value)
let velocity = 0
let rafId: number | null = null
let lastTs = 0

function startSpringLoop() {
  if (rafId !== null || typeof window === 'undefined' || typeof requestAnimationFrame === 'undefined') {
    animatedNorm.value = normalizedTarget.value
    return
  }
  lastTs = performance.now()
  const tick = (ts: number) => {
    const dt = Math.min(0.032, Math.max(0.004, (ts - lastTs) / 1000))
    lastTs = ts

    const k = Math.max(80, props.springTension)
    const damping = Math.sqrt(k) * 1.18 // lively slight overshoot for Neo-Brutalist feel
    const force = (normalizedTarget.value - animatedNorm.value) * k
    velocity = (velocity + force * dt) * Math.max(0, 1 - damping * dt)
    animatedNorm.value += velocity * dt

    if (
      Math.abs(normalizedTarget.value - animatedNorm.value) < 0.0008 &&
      Math.abs(velocity) < 0.001
    ) {
      animatedNorm.value = normalizedTarget.value
      velocity = 0
      rafId = null
      return
    }
    rafId = requestAnimationFrame(tick)
  }
  rafId = requestAnimationFrame(tick)
}

watch(normalizedTarget, () => {
  if (isDragging.value) {
    animatedNorm.value = normalizedTarget.value
    velocity = 0
  } else {
    startSpringLoop()
  }
})

// Rotation from -135deg to +135deg
const angleDeg = computed(() => -135 + animatedNorm.value * 270)

// Arc geometry for active ring
const radius = 32
const circumference = 2 * Math.PI * radius
const arcSpan = circumference * (270 / 360)
const dashOffset = computed(() => {
  const clamped = Math.min(1, Math.max(0, animatedNorm.value))
  return arcSpan * (1 - clamped)
})

const displayValue = computed(() => {
  if (props.formatValue) return props.formatValue(props.modelValue)
  const rounded = props.step < 1 ? props.modelValue.toFixed(1) : String(Math.round(props.modelValue))
  return props.unit ? `${rounded}${props.unit}` : rounded
})

function commitNormalized(norm: number) {
  const clamped = Math.min(1, Math.max(0, norm))
  const raw = props.min + clamped * (props.max - props.min)
  const stepped = Math.round(raw / props.step) * props.step
  const finalVal = Number(Math.min(props.max, Math.max(props.min, stepped)).toFixed(4))
  emit('update:modelValue', finalVal)
}

function onPointerDown(e: PointerEvent) {
  e.preventDefault()
  isDragging.value = true
  dragStartY = e.clientY
  dragStartNorm = normalizedTarget.value
  window.addEventListener('pointermove', onPointerMove)
  window.addEventListener('pointerup', onPointerUp)
}

function onPointerMove(e: PointerEvent) {
  if (!isDragging.value) return
  const deltaY = dragStartY - e.clientY
  const sensitivity = e.shiftKey ? 320 : 140
  commitNormalized(dragStartNorm + deltaY / sensitivity)
}

function onPointerUp() {
  if (!isDragging.value) return
  isDragging.value = false
  window.removeEventListener('pointermove', onPointerMove)
  window.removeEventListener('pointerup', onPointerUp)
  // Give a playful physical snap impulse on release
  velocity += (Math.random() > 0.5 ? 1 : -1) * 0.45
  startSpringLoop()
}

function onWheel(e: WheelEvent) {
  e.preventDefault()
  const direction = e.deltaY < 0 ? 1 : -1
  const delta = props.step * (e.shiftKey ? 1 : 3) * direction
  const next = Math.min(props.max, Math.max(props.min, Number((props.modelValue + delta).toFixed(4))))
  emit('update:modelValue', next)
}

function onKeyDown(e: KeyboardEvent) {
  let delta = 0
  if (e.key === 'ArrowUp' || e.key === 'ArrowRight') delta = props.step * 2
  else if (e.key === 'ArrowDown' || e.key === 'ArrowLeft') delta = -props.step * 2
  else if (e.key === 'Home') {
    emit('update:modelValue', props.min)
    return
  } else if (e.key === 'End') {
    emit('update:modelValue', props.max)
    return
  }
  if (delta !== 0) {
    e.preventDefault()
    const next = Math.min(props.max, Math.max(props.min, Number((props.modelValue + delta).toFixed(4))))
    emit('update:modelValue', next)
  }
}

function onReset() {
  if (props.defaultValue !== undefined) {
    emit('update:modelValue', props.defaultValue)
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
    <button
      type="button"
      role="slider"
      :aria-label="`${label} ${zhLabel}`"
      :aria-valuemin="min"
      :aria-valuemax="max"
      :aria-valuenow="modelValue"
      :data-synth-knob="label.toLowerCase()"
      title="上下拖拽或滚轮调节，双击复位"
      class="group relative flex h-[86px] w-[86px] cursor-ns-resize items-center justify-center rounded-full focus-visible:outline-3 focus-visible:outline-[#0B0B0D]"
      @pointerdown="onPointerDown"
      @wheel="onWheel"
      @keydown="onKeyDown"
      @dblclick="onReset"
    >
      <svg viewBox="0 0 86 86" class="h-full w-full overflow-visible" aria-hidden="true">
        <!-- Track Arc (-135 to +135 deg) -->
        <circle
          cx="43"
          cy="43"
          :r="radius"
          fill="none"
          stroke="#0B0B0D"
          stroke-opacity="0.18"
          stroke-width="6"
          :stroke-dasharray="`${arcSpan} ${circumference}`"
          transform="rotate(135 43 43)"
          stroke-linecap="square"
        />

        <!-- Active Value Arc -->
        <circle
          cx="43"
          cy="43"
          :r="radius"
          fill="none"
          :stroke="accentColor"
          stroke-width="6"
          :stroke-dasharray="`${arcSpan} ${circumference}`"
          :stroke-dashoffset="dashOffset"
          transform="rotate(135 43 43)"
          stroke-linecap="square"
        />

        <!-- Hard Brutalist Shadow -->
        <circle cx="46" cy="46" r="24" fill="#0B0B0D" />

        <!-- Knob Dial Body -->
        <g
          :transform="`rotate(${angleDeg} 43 43)`"
          :class="isDragging ? 'scale-95' : 'group-hover:scale-[1.03]'"
          style="transform-origin: 43px 43px"
        >
          <circle
            cx="43"
            cy="43"
            r="24"
            :fill="isDragging ? accentColor : '#F5F2E8'"
            stroke="#0B0B0D"
            stroke-width="3"
          />
          <!-- Mechanical Grip Ticks -->
          <circle cx="43" cy="43" r="17" fill="none" stroke="#0B0B0D" stroke-width="1.5" stroke-dasharray="3 5" />
          <!-- Pointer Needle -->
          <line
            x1="43"
            y1="43"
            x2="43"
            y2="22"
            stroke="#FF3D00"
            stroke-width="4.5"
            stroke-linecap="square"
          />
          <circle cx="43" cy="43" r="4.5" fill="#0B0B0D" />
        </g>
      </svg>
    </button>

    <div class="mt-1.5 text-center">
      <div class="font-mono text-[11px] font-extrabold tracking-wider text-[#0B0B0D]">
        {{ label }}
      </div>
      <div
        v-if="zhLabel"
        class="font-mono text-[10px] font-bold text-[#0B0B0D]/65"
      >
        {{ zhLabel }}
      </div>
      <div
        class="mt-1 inline-block border-2 border-[#0B0B0D] bg-[#0B0B0D] px-1.5 py-0.5 font-mono text-[10px] font-extrabold text-[#D8FF00] tabular-nums"
      >
        {{ displayValue }}
      </div>
    </div>
  </div>
</template>
