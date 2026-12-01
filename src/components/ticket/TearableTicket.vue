<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref } from 'vue'
import TicketStampMark from '@/components/ticket/TicketStampMark.vue'
import type { FestivalStage, PaperStock, PlacedStamp, StampDefinition } from '@/types/ticket'

const props = defineProps<{
  paper: PaperStock
  stage: FestivalStage
  holder: string
  serial: string
  uvMode: boolean
  activeStamp: StampDefinition
  placedStamps: PlacedStamp[]
  selectedStampUid: string | null
  tearProgress: number
  isTorn: boolean
  tornAt: string | null
  verifyHash: string
  canAddStamp: boolean
}>()

const emit = defineEmits<{
  stampAt: [xPercent: number, yPercent: number]
  selectPlacedStamp: [uid: string | null]
  rotatePlacedStamp: [uid: string, deltaDeg: number]
  setPlacedStampRotation: [uid: string, angleDeg: number]
  removePlacedStamp: [uid: string]
  updateTear: [progress: number]
  releaseTear: []
  completeTear: []
}>()

const ticketMainRef = ref<HTMLElement | null>(null)
const seamTrackRef = ref<HTMLElement | null>(null)

const isDraggingTear = ref(false)
const isOverPlacedStamp = ref(false)
const hoverCoords = ref<{ x: number; y: number } | null>(null)
const dragStart = ref({ clientX: 0, clientY: 0, startProgress: 0 })

const rotatingState = ref<{
  uid: string
  centerX: number
  centerY: number
  startPointerAngle: number
  startStampRotation: number
} | null>(null)

const barcodeBars = [4, 2, 6, 2, 3, 5, 2, 2, 6, 3, 2, 5, 4, 2, 3, 6, 2, 4, 2, 5, 3, 2, 6, 2]
const teethCount = 15

const stubTransform = computed(() => {
  if (props.isTorn) {
    return 'translate3d(34px, 18px, 0) rotate(13deg)'
  }
  const p = props.tearProgress
  const tx = Math.round(p * 24)
  const ty = Math.round(p * 12)
  const rot = Number((p * 10.5).toFixed(2))
  return `translate3d(${tx}px, ${ty}px, 0) rotate(${rot}deg)`
})

const handleTopPercent = computed(() => {
  const clamped = Math.min(0.92, Math.max(0.06, props.isTorn ? 0.92 : 0.06 + props.tearProgress * 0.86))
  return `${Math.round(clamped * 100)}%`
})

function clampCoord(val: number): number {
  return Math.min(98, Math.max(2, Math.round(val * 10) / 10))
}

function getToolbarPositionClass(stamp: PlacedStamp): string {
  const vertical = stamp.y < 28 ? 'top-full mt-2' : 'bottom-full mb-2'
  if (stamp.x < 22) return `${vertical} left-0`
  if (stamp.x > 78) return `${vertical} right-0`
  return `${vertical} left-1/2 -translate-x-1/2`
}

function getSurfacePercent(el: HTMLElement, clientX: number, clientY: number): { x: number; y: number } | null {
  const rect = el.getBoundingClientRect()
  const width = el.clientWidth || rect.width
  const height = el.clientHeight || rect.height
  if (width <= 0 || height <= 0) return null
  const x = clampCoord(((clientX - rect.left - el.clientLeft) / width) * 100)
  const y = clampCoord(((clientY - rect.top - el.clientTop) / height) * 100)
  return { x, y }
}

function onSurfacePointerMove(e: PointerEvent) {
  if (isOverPlacedStamp.value || rotatingState.value) {
    hoverCoords.value = null
    return
  }
  const el = ticketMainRef.value
  if (!el) return
  hoverCoords.value = getSurfacePercent(el, e.clientX, e.clientY)
}

function onSurfacePointerLeave() {
  hoverCoords.value = null
}

function onSurfaceClick(e: MouseEvent) {
  if (rotatingState.value) return
  const el = ticketMainRef.value
  if (!el) return
  const pos = getSurfacePercent(el, e.clientX, e.clientY)
  if (!pos) {
    emit('stampAt', 50, 50)
    return
  }
  emit('stampAt', pos.x, pos.y)
}

function startRotateDrag(e: PointerEvent, stamp: PlacedStamp) {
  e.preventDefault()
  e.stopPropagation()
  const el = ticketMainRef.value
  if (!el) return
  const rect = el.getBoundingClientRect()
  const width = el.clientWidth || rect.width
  const height = el.clientHeight || rect.height
  const centerX = rect.left + el.clientLeft + (stamp.x / 100) * width
  const centerY = rect.top + el.clientTop + (stamp.y / 100) * height
  const startPointerAngle = (Math.atan2(e.clientY - centerY, e.clientX - centerX) * 180) / Math.PI

  rotatingState.value = {
    uid: stamp.uid,
    centerX,
    centerY,
    startPointerAngle,
    startStampRotation: stamp.rotation,
  }
  window.addEventListener('pointermove', onRotatePointerMove)
  window.addEventListener('pointerup', onRotatePointerUp)
  window.addEventListener('pointercancel', onRotatePointerUp)
}

function onRotatePointerMove(e: PointerEvent) {
  const st = rotatingState.value
  if (!st) return
  const currentAngle = (Math.atan2(e.clientY - st.centerY, e.clientX - st.centerX) * 180) / Math.PI
  const delta = currentAngle - st.startPointerAngle
  emit('setPlacedStampRotation', st.uid, st.startStampRotation + delta)
}

function onRotatePointerUp() {
  if (!rotatingState.value) return
  rotatingState.value = null
  window.removeEventListener('pointermove', onRotatePointerMove)
  window.removeEventListener('pointerup', onRotatePointerUp)
  window.removeEventListener('pointercancel', onRotatePointerUp)
}

function startTearDrag(e: PointerEvent) {
  if (props.isTorn) return
  e.preventDefault()
  e.stopPropagation()
  isDraggingTear.value = true
  dragStart.value = {
    clientX: e.clientX,
    clientY: e.clientY,
    startProgress: props.tearProgress,
  }
  window.addEventListener('pointermove', onTearPointerMove)
  window.addEventListener('pointerup', onTearPointerUp)
  window.addEventListener('pointercancel', onTearPointerUp)
}

function onTearPointerMove(e: PointerEvent) {
  if (!isDraggingTear.value || props.isTorn) return
  const trackHeight = seamTrackRef.value?.getBoundingClientRect().height || 260
  const dy = Math.max(0, e.clientY - dragStart.value.clientY)
  const dx = Math.max(0, e.clientX - dragStart.value.clientX)
  // Support dragging downward along perforation OR pulling stub right/down
  const effectivePull = Math.max(dy, dx * 1.15)
  const deltaProgress = effectivePull / Math.max(160, trackHeight * 0.82)
  emit('updateTear', dragStart.value.startProgress + deltaProgress)
}

function onTearPointerUp() {
  if (!isDraggingTear.value) return
  isDraggingTear.value = false
  window.removeEventListener('pointermove', onTearPointerMove)
  window.removeEventListener('pointerup', onTearPointerUp)
  window.removeEventListener('pointercancel', onTearPointerUp)
  emit('releaseTear')
}

function onKeyDown(e: KeyboardEvent) {
  if (!props.selectedStampUid) return
  const target = e.target as HTMLElement | null
  if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.tagName === 'SELECT')) {
    return
  }
  if (e.key === 'Escape') {
    emit('selectPlacedStamp', null)
  } else if (e.key === 'Delete' || e.key === 'Backspace') {
    e.preventDefault()
    emit('removePlacedStamp', props.selectedStampUid)
  }
}

onMounted(() => window.addEventListener('keydown', onKeyDown))

onUnmounted(() => {
  window.removeEventListener('keydown', onKeyDown)
  window.removeEventListener('pointermove', onTearPointerMove)
  window.removeEventListener('pointerup', onTearPointerUp)
  window.removeEventListener('pointercancel', onTearPointerUp)
  window.removeEventListener('pointermove', onRotatePointerMove)
  window.removeEventListener('pointerup', onRotatePointerUp)
  window.removeEventListener('pointercancel', onRotatePointerUp)
})
</script>

<template>
  <div class="relative py-4">
    <!-- Top Live Status Strip -->
    <div class="mb-3 flex flex-wrap items-center justify-between gap-2 font-mono text-xs font-extrabold">
      <span class="flex items-center gap-2">
        <span
          class="inline-block h-2.5 w-2.5 border-2 border-[#0B0B0D]"
          :class="isTorn ? 'bg-[#FF3D00]' : 'bg-[#00F0A8]'"
        />
        <span>
          {{
            isTorn
              ? `已撕票核验 · ${tornAt} · HASH ${verifyHash}`
              : `点击票面盖「${activeStamp.zhLabel}」，点击已有印章可旋转/删除，或沿右侧齿孔撕拉`
          }}
        </span>
      </span>
      <span class="tabular-nums opacity-75">
        TEAR {{ Math.round(tearProgress * 100) }}%
      </span>
    </div>

    <!-- Physical Fluorescent Paper Ticket Assembly -->
    <div class="relative mx-auto flex max-w-4xl flex-col items-stretch sm:flex-row">
      <!-- LEFT: MAIN TICKET BODY (Stampable Fluorescent Paper Surface) -->
      <div
        ref="ticketMainRef"
        data-ticket-surface
        role="button"
        tabindex="0"
        :aria-label="`荧光纸票主票面，点击盖下${activeStamp.zhLabel}印章`"
        class="relative flex-1 cursor-crosshair border-[3px] p-5 transition-all duration-300 select-none sm:p-7"
        :style="{
          backgroundColor: uvMode ? '#101015' : paper.bg,
          color: uvMode ? paper.bg : paper.ink,
          borderColor: uvMode ? paper.bg : '#0B0B0D',
          boxShadow: uvMode
            ? `0 0 34px ${paper.uvGlow}, inset 0 0 28px rgba(216,255,0,0.08)`
            : '8px 8px 0 0 #0B0B0D',
        }"
        @pointermove="onSurfacePointerMove"
        @pointerleave="onSurfacePointerLeave"
        @click="onSurfaceClick"
        @keydown.enter.prevent="emit('stampAt', 52, 52)"
        @keydown.space.prevent="emit('stampAt', 52, 52)"
      >
        <!-- Paper fiber + halftone micro-texture -->
        <div
          class="pointer-events-none absolute inset-0 overflow-hidden"
          :class="uvMode ? 'bg-halftone-light opacity-25' : 'bg-halftone opacity-35'"
          aria-hidden="true"
        />

        <!-- UV Hidden Security Ink Layer (Only glows vividly in UV Blacklight mode) -->
        <div
          v-if="uvMode"
          class="pointer-events-none absolute inset-0 overflow-hidden"
          aria-hidden="true"
        >
          <div
            class="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 -rotate-12 font-['Syne',sans-serif] text-5xl font-extrabold tracking-widest whitespace-nowrap opacity-25 sm:text-6xl"
            :style="{ color: '#00F0A8', textShadow: '0 0 18px #00F0A8' }"
          >
            UV VERIFIED // 026
          </div>
          <div
            class="absolute inset-3 border-2 border-dashed border-[#00F0A8]/60"
            style="box-shadow: inset 0 0 18px rgba(0, 240, 168, 0.28)"
          />
          <div class="absolute right-4 bottom-3 font-mono text-[10px] font-extrabold tracking-widest text-[#00F0A8]">
            ✦ UV-INK SECURITY MATRIX · {{ verifyHash }}
          </div>
        </div>

        <!-- Ticket Content Header -->
        <div class="relative z-10 flex flex-wrap items-center justify-between gap-2 border-b-[3px] border-current pb-3">
          <div class="flex items-center gap-2">
            <span
              class="px-2 py-0.5 font-mono text-[11px] font-extrabold tracking-widest"
              :style="{
                backgroundColor: uvMode ? paper.bg : paper.ink,
                color: uvMode ? '#0B0B0D' : paper.bg,
              }"
            >
              SUB-BASS 026
            </span>
            <span class="font-mono text-[11px] font-extrabold tracking-wider">
              {{ paper.paperCode }} · {{ paper.gsm }}
            </span>
          </div>
          <span class="font-mono text-xs font-extrabold tabular-nums">
            {{ serial }}
          </span>
        </div>

        <!-- Main Festival Typography -->
        <div class="relative z-10 mt-5 grid gap-5 sm:grid-cols-12">
          <div class="sm:col-span-8">
            <div class="font-mono text-xs font-extrabold tracking-widest opacity-80">
              UNDERGROUND SOUND FESTIVAL · 地下音乐节限量荧光票
            </div>
            <h3 class="mt-1.5 font-['Syne','Archivo_Black',sans-serif] text-3xl leading-[0.95] font-extrabold tracking-tight sm:text-5xl">
              {{ stage.name }}
            </h3>
            <p class="mt-2 font-mono text-sm font-extrabold">
              {{ stage.zhName }} · {{ stage.gate }} · {{ stage.bpm }}
            </p>
          </div>

          <!-- Stamp Hint / Edition Seal -->
          <div class="flex flex-col justify-between border-2 border-current p-3 font-mono text-xs sm:col-span-4">
            <div class="text-[10px] font-bold tracking-widest opacity-75">ADMISSION // 入场时段</div>
            <div class="mt-1 text-base font-extrabold">2026.12.19</div>
            <div class="text-[11px] font-bold">{{ stage.timeSlot }}</div>
            <div class="mt-2 border-t border-current/40 pt-1.5 text-[10px] font-extrabold">
              {{ isTorn ? '✓ STUB DETACHED' : '● READY TO TEAR' }}
            </div>
          </div>
        </div>

        <!-- Lineup Pills -->
        <div class="relative z-10 mt-5 flex flex-wrap gap-2">
          <span
            v-for="act in stage.lineup"
            :key="act"
            class="border-2 border-current px-2.5 py-1 font-mono text-[11px] font-extrabold"
          >
            ♪ {{ act }}
          </span>
        </div>

        <!-- Holder + Barcode Footer -->
        <div class="relative z-10 mt-6 flex flex-wrap items-end justify-between gap-4 border-t-[3px] border-current pt-4">
          <div>
            <div class="font-mono text-[10px] font-bold tracking-widest opacity-75">
              TICKET HOLDER // 持票人代号
            </div>
            <div class="mt-0.5 font-['Syne',sans-serif] text-xl font-extrabold tracking-wide uppercase sm:text-2xl">
              {{ holder.trim() || 'ANONYMOUS_026' }}
            </div>
          </div>

          <div class="flex flex-col items-end">
            <div class="flex h-9 items-end gap-[2px]" aria-hidden="true">
              <span
                v-for="(w, idx) in barcodeBars"
                :key="idx"
                class="block h-full bg-current"
                :style="{ width: `${w}px` }"
              />
            </div>
            <span class="mt-1 font-mono text-[10px] font-extrabold tracking-widest">
              {{ verifyHash }} · {{ serial }}
            </span>
          </div>
        </div>

        <!-- Placed Rubber Stamps Overlay -->
        <div class="pointer-events-none absolute inset-0 z-20">
          <!-- Faint Live Hover Stamp Aiming Ghost (centered strictly on cursor via single transform) -->
          <div
            v-if="hoverCoords && canAddStamp && !isOverPlacedStamp"
            data-stamp-ghost
            class="pointer-events-none absolute opacity-35"
            :style="{
              left: `${hoverCoords.x}%`,
              top: `${hoverCoords.y}%`,
              transform: 'translate(-50%, -50%)',
            }"
          >
            <TicketStampMark :type-id="activeStamp.id" :uv-mode="uvMode" />
          </div>

          <TransitionGroup name="stamp-pop">
            <div
              v-for="stamp in placedStamps"
              :key="stamp.uid"
              data-placed-stamp
              :data-stamp-uid="stamp.uid"
              :data-stamp-x="stamp.x"
              :data-stamp-y="stamp.y"
              :data-stamp-rotation="stamp.rotation"
              class="pointer-events-auto absolute"
              :class="selectedStampUid === stamp.uid ? 'z-30' : 'z-20'"
              :style="{
                left: `${stamp.x}%`,
                top: `${stamp.y}%`,
                transform: 'translate(-50%, -50%)',
              }"
              @pointerenter="isOverPlacedStamp = true; hoverCoords = null"
              @pointerleave="isOverPlacedStamp = false"
              @click.stop="emit('selectPlacedStamp', stamp.uid)"
            >
              <!-- Rotated Stamp Visual -->
              <div
                class="group relative cursor-pointer p-1 transition-shadow"
                :class="
                  selectedStampUid === stamp.uid
                    ? 'border-2 border-dashed border-[#0B0B0D] bg-[#F5F2E8]/25 shadow-[0_0_0_2px_#D8FF00]'
                    : 'hover:outline-2 hover:outline-dashed hover:outline-[#0B0B0D]/70'
                "
                :style="{
                  transform: `rotate(${stamp.rotation}deg) scale(${stamp.scale})`,
                }"
                :title="`点击选中印章（当前 ${stamp.rotation}°）进行旋转或删除`"
              >
                <TicketStampMark :type-id="stamp.typeId" :uv-mode="uvMode" />

                <!-- Draggable Free-Rotate Handle on Selected Stamp -->
                <button
                  v-if="selectedStampUid === stamp.uid"
                  data-stamp-rotate-handle
                  type="button"
                  title="按住拖动自由旋转角度"
                  aria-label="按住拖动自由旋转印章角度"
                  class="absolute -top-3.5 left-1/2 flex h-6 w-6 -translate-x-1/2 cursor-grab touch-none items-center justify-center border-2 border-[#0B0B0D] bg-[#D8FF00] font-mono text-xs font-extrabold text-[#0B0B0D] shadow-[2px_2px_0_#0B0B0D] active:cursor-grabbing"
                  @pointerdown="startRotateDrag($event, stamp)"
                  @click.stop
                >
                  ⟳
                </button>
              </div>

              <!-- Upright Floating Action Bar for Selected Stamp -->
              <div
                v-if="selectedStampUid === stamp.uid"
                data-stamp-toolbar
                class="absolute z-40 flex items-center gap-1 border-2 border-[#0B0B0D] bg-[#0B0B0D] px-1.5 py-1 font-mono text-[11px] font-extrabold whitespace-nowrap text-[#F5F2E8] shadow-[4px_4px_0_#D8FF00]"
                :class="getToolbarPositionClass(stamp)"
                @click.stop
              >
                <button
                  data-stamp-rotate-left
                  type="button"
                  title="逆时针旋转 15°"
                  class="cursor-pointer border border-[#F5F2E8]/35 bg-[#1C1C22] px-1.5 py-0.5 text-[#D8FF00] hover:bg-[#D8FF00] hover:text-[#0B0B0D]"
                  @click.stop="emit('rotatePlacedStamp', stamp.uid, -15)"
                >
                  ↺-15°
                </button>
                <span class="px-1 text-[10px] text-[#00F0A8] tabular-nums">
                  {{ stamp.rotation }}°
                </span>
                <button
                  data-stamp-rotate-right
                  type="button"
                  title="顺时针旋转 15°"
                  class="cursor-pointer border border-[#F5F2E8]/35 bg-[#1C1C22] px-1.5 py-0.5 text-[#D8FF00] hover:bg-[#D8FF00] hover:text-[#0B0B0D]"
                  @click.stop="emit('rotatePlacedStamp', stamp.uid, 15)"
                >
                  ↻+15°
                </button>
                <button
                  data-stamp-delete
                  type="button"
                  title="删除该印章"
                  class="ml-0.5 cursor-pointer border border-[#FF3D00] bg-[#FF3D00] px-1.5 py-0.5 text-[#F5F2E8] hover:bg-[#F5F2E8] hover:text-[#FF3D00]"
                  @click.stop="emit('removePlacedStamp', stamp.uid)"
                >
                  ✕ 删除
                </button>
              </div>
            </div>
          </TransitionGroup>
        </div>

        <!-- Right Torn Jagged Edge Overlay (Shown once torn) -->
        <svg
          v-if="isTorn"
          class="pointer-events-none absolute top-0 right-0 z-30 h-full w-3"
          viewBox="0 0 12 300"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <polyline
            points="12,0 2,10 12,20 2,30 12,40 2,50 12,60 2,70 12,80 2,90 12,100 2,110 12,120 2,130 12,140 2,150 12,160 2,170 12,180 2,190 12,200 2,210 12,220 2,230 12,240 2,250 12,260 2,270 12,280 2,290 12,300"
            fill="none"
            :stroke="uvMode ? paper.bg : '#0B0B0D'"
            stroke-width="3"
          />
        </svg>
      </div>

      <!-- CENTER: INTERACTIVE PERFORATED TEAR SEAM -->
      <div
        ref="seamTrackRef"
        class="relative z-30 flex items-center justify-center sm:w-9 sm:flex-col"
        :class="isTorn ? 'pointer-events-none opacity-65' : ''"
      >
        <!-- Desktop Vertical Perforation Track -->
        <div
          class="relative hidden h-full w-full flex-col items-center justify-between py-2 sm:flex"
          aria-hidden="true"
        >
          <!-- Top & Bottom Cutout Notches -->
          <span
            class="h-4 w-4 rounded-full border-2"
            :class="uvMode ? 'border-[#D8FF00] bg-[#0B0B0D]' : 'border-[#0B0B0D] bg-[#F5F2E8]'"
          />

          <!-- Serrated Perforation Teeth splitting open with tearProgress -->
          <div class="flex flex-1 flex-col items-center justify-evenly py-1">
            <span
              v-for="idx in teethCount"
              :key="idx"
              class="block w-1.5 transition-all duration-100"
              :style="{
                height: '8px',
                backgroundColor:
                  idx / teethCount <= tearProgress
                    ? '#FF3D00'
                    : uvMode
                      ? paper.bg
                      : '#0B0B0D',
                transform:
                  idx / teethCount <= tearProgress
                    ? 'scaleX(0.35) translateX(4px)'
                    : 'scaleX(1)',
                opacity: idx / teethCount <= tearProgress ? 0.35 : 0.9,
              }"
            />
          </div>

          <span
            class="h-4 w-4 rounded-full border-2"
            :class="uvMode ? 'border-[#D8FF00] bg-[#0B0B0D]' : 'border-[#0B0B0D] bg-[#F5F2E8]'"
          />
        </div>

        <!-- Draggable Tear Handle -->
        <button
          v-if="!isTorn"
          data-tear-handle
          type="button"
          class="brutal-btn z-40 flex cursor-grab touch-none items-center gap-1.5 bg-[#FF3D00] px-3 py-2 font-mono text-[11px] font-extrabold tracking-wider text-[#F5F2E8] active:cursor-grabbing sm:absolute sm:left-1/2 sm:-translate-x-1/2 sm:-translate-y-1/2 sm:flex-col sm:px-1.5 sm:py-2.5"
          :style="{ top: handleTopPercent }"
          aria-label="拖拽向下撕拉票券齿孔线"
          @pointerdown="startTearDrag"
        >
          <span aria-hidden="true">✂</span>
          <span class="sm:[writing-mode:vertical-rl]">撕拉</span>
          <span aria-hidden="true">▼</span>
        </button>
      </div>

      <!-- RIGHT: DETACHABLE TICKET STUB (副券/入场存根) -->
      <div
        data-ticket-stub
        class="relative flex flex-col justify-between border-[3px] p-5 transition-transform select-none sm:w-52 sm:shrink-0"
        :class="[
          isDraggingTear ? 'duration-0' : 'duration-300 ease-out',
          !isTorn ? 'cursor-grab active:cursor-grabbing' : '',
        ]"
        :style="{
          backgroundColor: uvMode ? '#16161D' : paper.bg,
          color: uvMode ? paper.bg : paper.ink,
          borderColor: uvMode ? paper.bg : '#0B0B0D',
          transform: stubTransform,
          transformOrigin: 'top left',
          boxShadow: uvMode
            ? `0 0 24px ${paper.uvGlow}`
            : isTorn
              ? '12px 12px 0 0 #FF3D00'
              : '8px 8px 0 0 #0B0B0D',
        }"
        @pointerdown="startTearDrag"
      >
        <!-- Torn Badge Stamp -->
        <div
          v-if="isTorn"
          class="absolute -top-3.5 right-3 border-2 border-[#0B0B0D] bg-[#FF3D00] px-2.5 py-0.5 font-mono text-[10px] font-extrabold tracking-widest text-[#F5F2E8] shadow-[3px_3px_0_#0B0B0D]"
        >
          DETACHED // 已撕离
        </div>

        <div>
          <div class="flex items-center justify-between border-b-2 border-current pb-2 font-mono text-[10px] font-extrabold">
            <span>STUB // 存根</span>
            <span>{{ stage.gate }}</span>
          </div>

          <div class="mt-4 font-['Syne',sans-serif] text-2xl leading-none font-extrabold">
            ADMIT ONE
          </div>
          <div class="mt-1 font-mono text-xs font-extrabold opacity-85">
            {{ stage.name }}
          </div>
          <div class="mt-2 font-mono text-[11px] font-bold">
            {{ serial }}
          </div>
        </div>

        <!-- Vertical Mini Barcode -->
        <div class="my-4 flex flex-col gap-1 border-y-2 border-current py-3" aria-hidden="true">
          <span
            v-for="idx in 10"
            :key="idx"
            class="block bg-current"
            :style="{
              height: idx % 3 === 0 ? '4px' : '2px',
              width: idx % 2 === 0 ? '100%' : '76%',
            }"
          />
        </div>

        <div class="font-mono text-[10px] leading-relaxed font-extrabold">
          <div>HOLDER: {{ holder.trim() || 'DORK_026' }}</div>
          <div class="mt-0.5 opacity-80">
            {{ isTorn ? `CHECKED ${tornAt}` : '向下拖动齿孔撕离副券 →' }}
          </div>
        </div>
      </div>
    </div>

    <!-- Accessible Quick Tear & Progress Meter Bar -->
    <div class="mx-auto mt-6 flex max-w-4xl flex-wrap items-center justify-between gap-3 border-[3px] border-[#0B0B0D] bg-[#0B0B0D] px-4 py-3 text-[#F5F2E8]">
      <div class="flex min-w-[200px] flex-1 items-center gap-3">
        <span class="font-mono text-[11px] font-extrabold text-[#D8FF00]">TEAR METER</span>
        <div class="h-3 flex-1 border-2 border-[#F5F2E8]/40 bg-[#1B1B20]">
          <div
            class="h-full transition-all duration-100"
            :class="isTorn ? 'bg-[#FF3D00]' : 'bg-[#00F0A8]'"
            :style="{ width: `${Math.round(tearProgress * 100)}%` }"
          />
        </div>
        <span class="font-mono text-xs font-extrabold tabular-nums">
          {{ Math.round(tearProgress * 100) }}%
        </span>
      </div>

      <button
        v-if="!isTorn"
        data-quick-tear
        type="button"
        class="brutal-btn cursor-pointer bg-[#FF3D00] px-4 py-1.5 font-mono text-xs font-extrabold tracking-wider text-[#F5F2E8]"
        @click="emit('completeTear')"
      >
        ✂ 一键撕票入场
      </button>
      <span
        v-else
        class="border-2 border-[#00F0A8] bg-[#00F0A8] px-3 py-1 font-mono text-xs font-extrabold text-[#0B0B0D]"
      >
        ✓ 已核验入场 · {{ verifyHash }}
      </span>
    </div>
  </div>
</template>

<style scoped>
.stamp-pop-enter-active {
  animation: stamp-impact 240ms cubic-bezier(0.22, 1, 0.36, 1);
}

@keyframes stamp-impact {
  0% {
    opacity: 0;
    filter: blur(1px);
  }
  55% {
    opacity: 1;
  }
  100% {
    opacity: 1;
    filter: blur(0);
  }
}

@media (prefers-reduced-motion: reduce) {
  .stamp-pop-enter-active {
    animation: none;
  }
}
</style>
