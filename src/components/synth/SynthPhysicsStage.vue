<script setup lang="ts">
import { onMounted, onUnmounted, ref } from 'vue'
import type { PhysicsPuck } from '@/types/synth'

const props = defineProps<{
  springTension: number
}>()

const emit = defineEmits<{
  bounceTrigger: [payload: { padIndex: number; velocity: number; userGesture?: boolean }]
}>()

const STAGE_W = 420
const STAGE_H = 300
const BUMPER_X = STAGE_W / 2
const BUMPER_Y = STAGE_H / 2
const BUMPER_R = 26

const PUCK_COLORS = ['#D8FF00', '#00F0A8', '#FF3D00', '#FFE100', '#FF3D8B'] as const
const PUCK_SHAPES: PhysicsPuck['shape'][] = ['circle', 'square', 'diamond']

const stageSvg = ref<SVGSVGElement | null>(null)
const running = ref(true)
const gravityEnabled = ref(true)
const bounceCount = ref(0)
const bumperPulse = ref(0)
const wallFlash = ref<{ top: number; right: number; bottom: number; left: number }>({
  top: 0,
  right: 0,
  bottom: 0,
  left: 0,
})

let puckUid = 1

function createPuck(x: number, y: number, vx?: number, vy?: number): PhysicsPuck {
  const idx = puckUid
  puckUid += 1
  return {
    id: `puck-${idx}`,
    x: Math.min(STAGE_W - 20, Math.max(20, x)),
    y: Math.min(STAGE_H - 20, Math.max(20, y)),
    vx: vx ?? (Math.random() > 0.5 ? 1 : -1) * (110 + Math.random() * 140),
    vy: vy ?? -(80 + Math.random() * 130),
    radius: 13 + (idx % 3) * 2,
    color: PUCK_COLORS[idx % PUCK_COLORS.length]!,
    shape: PUCK_SHAPES[idx % PUCK_SHAPES.length]!,
    padIndex: idx % 8,
    lastHitAt: 0,
  }
}

const pucks = ref<PhysicsPuck[]>([
  createPuck(105, 86, 155, -75),
  createPuck(315, 118, -145, 95),
])

let rafId: number | null = null
let lastTs = 0

function fireWallBounce(padIndex: number, speed: number, wall: 'top' | 'right' | 'bottom' | 'left' | 'bumper') {
  const now = Date.now()
  bounceCount.value += 1
  if (wall === 'bumper') {
    bumperPulse.value = 1
  } else {
    wallFlash.value[wall] = 1
  }
  const vel = Math.min(1, Math.max(0.28, speed / 360))
  emit('bounceTrigger', { padIndex, velocity: Number(vel.toFixed(2)), userGesture: false })
  return now
}

function stepPhysics(dt: number) {
  // Spring restitution scales with springTension (120..420 => 0.84..0.99)
  const restitution = Math.min(0.99, Math.max(0.84, 0.82 + ((props.springTension - 120) / 300) * 0.16))
  const gravity = gravityEnabled.value ? 340 : 0
  const minSpeed = 78
  const now = Date.now()

  wallFlash.value.top = Math.max(0, wallFlash.value.top - dt * 4.5)
  wallFlash.value.right = Math.max(0, wallFlash.value.right - dt * 4.5)
  wallFlash.value.bottom = Math.max(0, wallFlash.value.bottom - dt * 4.5)
  wallFlash.value.left = Math.max(0, wallFlash.value.left - dt * 4.5)
  bumperPulse.value = Math.max(0, bumperPulse.value - dt * 5)

  for (const p of pucks.value) {
    p.vy += gravity * dt
    p.x += p.vx * dt
    p.y += p.vy * dt

    const canEmit = now - p.lastHitAt > 95

    // Left / Right walls
    if (p.x - p.radius < 6) {
      p.x = 6 + p.radius
      p.vx = Math.max(minSpeed, Math.abs(p.vx) * restitution)
      if (canEmit) {
        p.lastHitAt = fireWallBounce((p.padIndex + 1) % 8, Math.hypot(p.vx, p.vy), 'left')
      }
    } else if (p.x + p.radius > STAGE_W - 6) {
      p.x = STAGE_W - 6 - p.radius
      p.vx = -Math.max(minSpeed, Math.abs(p.vx) * restitution)
      if (canEmit) {
        p.lastHitAt = fireWallBounce((p.padIndex + 3) % 8, Math.hypot(p.vx, p.vy), 'right')
      }
    }

    // Top / Bottom walls
    if (p.y - p.radius < 6) {
      p.y = 6 + p.radius
      p.vy = Math.max(minSpeed, Math.abs(p.vy) * restitution)
      if (canEmit) {
        p.lastHitAt = fireWallBounce((p.padIndex + 5) % 8, Math.hypot(p.vx, p.vy), 'top')
      }
    } else if (p.y + p.radius > STAGE_H - 6) {
      p.y = STAGE_H - 6 - p.radius
      p.vy = -Math.max(gravityEnabled.value ? 190 : minSpeed, Math.abs(p.vy) * restitution)
      if (canEmit) {
        p.lastHitAt = fireWallBounce(p.padIndex % 8, Math.hypot(p.vx, p.vy), 'bottom')
      }
    }

    // Center Spring Bumper collision
    const dx = p.x - BUMPER_X
    const dy = p.y - BUMPER_Y
    const dist = Math.hypot(dx, dy)
    const minDist = p.radius + BUMPER_R
    if (dist > 0.01 && dist < minDist) {
      const nx = dx / dist
      const ny = dy / dist
      p.x = BUMPER_X + nx * minDist
      p.y = BUMPER_Y + ny * minDist
      const dot = p.vx * nx + p.vy * ny
      const boost = 1.08 + ((props.springTension - 120) / 300) * 0.16
      p.vx = Math.max(-420, Math.min(420, (p.vx - 2 * dot * nx) * boost))
      p.vy = Math.max(-420, Math.min(420, (p.vy - 2 * dot * ny) * boost))
      if (canEmit) {
        p.lastHitAt = fireWallBounce(7 - (p.padIndex % 4), Math.hypot(p.vx, p.vy) * 1.15, 'bumper')
      }
    }
  }
}

function spawnPuckAtEvent(e: MouseEvent) {
  const svg = stageSvg.value
  let x = STAGE_W * 0.35 + Math.random() * STAGE_W * 0.3
  let y = STAGE_H * 0.28 + Math.random() * STAGE_H * 0.25
  if (svg) {
    const rect = svg.getBoundingClientRect()
    if (rect.width > 0 && rect.height > 0) {
      x = ((e.clientX - rect.left) / rect.width) * STAGE_W
      y = ((e.clientY - rect.top) / rect.height) * STAGE_H
    }
  }
  const next = createPuck(x, y)
  if (pucks.value.length >= 6) {
    pucks.value = [...pucks.value.slice(1), next]
  } else {
    pucks.value = [...pucks.value, next]
  }
  emit('bounceTrigger', { padIndex: next.padIndex, velocity: 0.82, userGesture: true })
  bounceCount.value += 1
}

function shakeChamber() {
  if (pucks.value.length === 0) {
    pucks.value = [createPuck(120, 90), createPuck(300, 120)]
  }
  for (const p of pucks.value) {
    p.vx += (Math.random() - 0.5) * 320
    p.vy -= 180 + Math.random() * 140
  }
  bumperPulse.value = 1
  bounceCount.value += 1
  emit('bounceTrigger', { padIndex: Math.floor(Math.random() * 8), velocity: 0.96, userGesture: true })
}

function clearPucks() {
  pucks.value = []
}

onMounted(() => {
  if (typeof window !== 'undefined' && typeof requestAnimationFrame !== 'undefined') {
    lastTs = performance.now()
    const loop = (ts: number) => {
      const dt = Math.min(0.032, Math.max(0.004, (ts - lastTs) / 1000))
      lastTs = ts
      if (running.value && pucks.value.length > 0) {
        stepPhysics(dt)
      }
      rafId = requestAnimationFrame(loop)
    }
    rafId = requestAnimationFrame(loop)
  }
})

onUnmounted(() => {
  if (rafId !== null) cancelAnimationFrame(rafId)
})
</script>

<template>
  <section class="brutal-box flex h-full flex-col bg-[#F5F2E8] p-4 sm:p-5" aria-label="物理重力弹跳音序盒">
    <div class="mb-3 flex flex-wrap items-center justify-between gap-2 border-b-[3px] border-[#0B0B0D] pb-3">
      <div>
        <div class="font-mono text-[10px] font-extrabold tracking-widest text-[#1B4DFF]">
          05 // PHYSICS BOUNCE ENGINE
        </div>
        <h2 class="font-['Syne',sans-serif] text-xl font-extrabold tracking-tight text-[#0B0B0D]">
          重力弹跳合成盒
        </h2>
      </div>

      <div class="flex flex-wrap items-center gap-1.5">
        <button
          type="button"
          data-physics-toggle
          class="cursor-pointer border-2 border-[#0B0B0D] px-2.5 py-1 font-mono text-[10px] font-extrabold"
          :class="running ? 'bg-[#00F0A8] text-[#0B0B0D]' : 'bg-[#0B0B0D] text-[#D8FF00]'"
          @click="running = !running"
        >
          {{ running ? '⏸ PAUSE' : '▶ RUN' }}
        </button>

        <button
          type="button"
          data-physics-gravity
          class="cursor-pointer border-2 border-[#0B0B0D] px-2.5 py-1 font-mono text-[10px] font-extrabold"
          :class="gravityEnabled ? 'bg-[#D8FF00] text-[#0B0B0D]' : 'bg-[#1B4DFF] text-[#F5F2E8]'"
          @click="gravityEnabled = !gravityEnabled"
        >
          {{ gravityEnabled ? '1G 重力' : '0G 失重' }}
        </button>

        <button
          type="button"
          data-physics-shake
          class="cursor-pointer border-2 border-[#0B0B0D] bg-[#FF3D00] px-2.5 py-1 font-mono text-[10px] font-extrabold text-[#F5F2E8]"
          @click="shakeChamber"
        >
          ⚡ 猛摇
        </button>

        <button
          type="button"
          data-physics-clear
          class="cursor-pointer border-2 border-[#0B0B0D] bg-[#EDE8D5] px-2 py-1 font-mono text-[10px] font-extrabold text-[#0B0B0D]"
          @click="clearPucks"
        >
          清空
        </button>
      </div>
    </div>

    <!-- Interactive Physics Chamber SVG -->
    <div class="relative flex-1">
      <svg
        ref="stageSvg"
        :viewBox="`0 0 ${STAGE_W} ${STAGE_H}`"
        data-physics-stage
        class="h-64 w-full cursor-crosshair border-[3px] border-[#0B0B0D] bg-[#0B0B0D] sm:h-72 lg:h-full"
        role="button"
        tabindex="0"
        aria-label="点击画布投放物理音符弹球，撞击边框和中心弹簧鼓会触发合成器发声"
        @click="spawnPuckAtEvent"
        @keydown.enter.prevent="shakeChamber"
        @keydown.space.prevent="shakeChamber"
      >
        <!-- Subtle Blueprint Grid -->
        <g stroke="#F5F2E8" stroke-opacity="0.08" stroke-width="1">
          <line v-for="x in 11" :key="`gx-${x}`" :x1="x * 35" y1="0" :x2="x * 35" :y2="STAGE_H" />
          <line v-for="y in 8" :key="`gy-${y}`" x1="0" :y1="y * 35" :x2="STAGE_W" :y2="y * 35" />
        </g>

        <!-- Reactive Frequency Walls -->
        <rect x="0" y="0" :width="STAGE_W" height="7" :fill="wallFlash.top > 0.1 ? '#D8FF00' : '#3A3A44'" />
        <rect x="0" :y="STAGE_H - 7" :width="STAGE_W" height="7" :fill="wallFlash.bottom > 0.1 ? '#00F0A8' : '#3A3A44'" />
        <rect x="0" y="0" width="7" :height="STAGE_H" :fill="wallFlash.left > 0.1 ? '#FF3D00' : '#3A3A44'" />
        <rect :x="STAGE_W - 7" y="0" width="7" :height="STAGE_H" :fill="wallFlash.right > 0.1 ? '#FFE100' : '#3A3A44'" />

        <!-- Center Spring Bumper -->
        <g :transform="`translate(${BUMPER_X}, ${BUMPER_Y}) scale(${1 + bumperPulse * 0.2})`">
          <circle
            r="34"
            fill="none"
            stroke="#D8FF00"
            :stroke-opacity="0.2 + bumperPulse * 0.8"
            stroke-width="2"
            stroke-dasharray="5 5"
          />
          <circle
            :r="BUMPER_R"
            :fill="bumperPulse > 0.15 ? '#FF3D00' : '#D8FF00'"
            stroke="#0B0B0D"
            stroke-width="3"
          />
          <text
            x="0"
            y="4"
            text-anchor="middle"
            font-family="monospace"
            font-size="10"
            font-weight="900"
            fill="#0B0B0D"
          >
            SPRING
          </text>
        </g>

        <!-- Bouncing Geometric Sound Pucks -->
        <g v-for="puck in pucks" :key="puck.id" data-physics-puck>
          <circle
            v-if="puck.shape === 'circle'"
            :cx="puck.x"
            :cy="puck.y"
            :r="puck.radius"
            :fill="puck.color"
            stroke="#0B0B0D"
            stroke-width="3"
          />
          <rect
            v-else-if="puck.shape === 'square'"
            :x="puck.x - puck.radius"
            :y="puck.y - puck.radius"
            :width="puck.radius * 2"
            :height="puck.radius * 2"
            :fill="puck.color"
            stroke="#0B0B0D"
            stroke-width="3"
          />
          <polygon
            v-else
            :points="`${puck.x},${puck.y - puck.radius - 2} ${puck.x + puck.radius + 2},${puck.y} ${puck.x},${puck.y + puck.radius + 2} ${puck.x - puck.radius - 2},${puck.y}`"
            :fill="puck.color"
            stroke="#0B0B0D"
            stroke-width="3"
          />
          <text
            :x="puck.x"
            :y="puck.y + 3.5"
            text-anchor="middle"
            font-family="monospace"
            font-size="9"
            font-weight="900"
            fill="#0B0B0D"
          >
            {{ puck.padIndex + 1 }}
          </text>
        </g>

        <!-- Empty hint -->
        <text
          v-if="pucks.length === 0"
          :x="STAGE_W / 2"
          :y="STAGE_H - 32"
          text-anchor="middle"
          font-family="monospace"
          font-size="12"
          font-weight="800"
          fill="#D8FF00"
        >
          CLICK ANYWHERE TO DROP A SOUND PUCK +
        </text>
      </svg>
    </div>

    <!-- Bottom Caption Bar -->
    <div class="mt-3 flex flex-wrap items-center justify-between gap-2 font-mono text-[11px] font-bold text-[#0B0B0D]">
      <span>点击黑盒投放弹球 (最多 6 颗) · 碰撞即发声</span>
      <span class="border-2 border-[#0B0B0D] bg-[#D8FF00] px-2 py-0.5 font-extrabold tabular-nums">
        PUCKS: {{ pucks.length }} · BOUNCES: {{ bounceCount }}
      </span>
    </div>
  </section>
</template>
