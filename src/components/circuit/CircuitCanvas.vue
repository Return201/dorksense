<script setup lang="ts">
import { computed, reactive, ref } from 'vue'
import ComponentSymbol from './ComponentSymbol.vue'
import {
  buildOrthogonalWirePath,
  formatNodeMetric,
  getAbsolutePinPos,
  getNodePins,
  NODE_HEIGHT,
  NODE_WIDTH,
  type CircuitNode,
  type CircuitWire,
} from '@/types/circuit'

const props = defineProps<{
  nodes: CircuitNode[]
  wires: CircuitWire[]
  selectedNodeId: string | null
  selectedWireId: string | null
  powerOn: boolean
  circuitEnergized: boolean
  snapToGrid: boolean
}>()

const emit = defineEmits<{
  selectNode: [id: string | null]
  selectWire: [id: string | null]
  moveNode: [payload: { id: string; x: number; y: number }]
  connectPins: [payload: { fromNodeId: string; fromPinId: string; toNodeId: string; toPinId: string }]
  toggleSwitch: [id: string]
  rotateNode: [id: string]
  deleteNode: [id: string]
  openPreview: []
}>()

const viewportRef = ref<HTMLElement | null>(null)
const pendingWire = ref<{ nodeId: string; pinId: string } | null>(null)
const cursorWorld = reactive({ x: 0, y: 0 })

// Viewport Pan & Zoom state
const pan = reactive({ x: 0, y: 0 })
const zoom = ref(1)
const panToolActive = ref(false)
const isPanning = ref(false)

let nodeDrag: {
  id: string
  startClientX: number
  startClientY: number
  origX: number
  origY: number
} | null = null

let panDrag: {
  startClientX: number
  startClientY: number
  origPanX: number
  origPanY: number
  moved: boolean
} | null = null

function snap(val: number): number {
  return props.snapToGrid ? Math.round(val / 20) * 20 : Math.round(val)
}

function clientToWorld(clientX: number, clientY: number) {
  const el = viewportRef.value
  if (!el) return { x: 0, y: 0 }
  const rect = el.getBoundingClientRect()
  return {
    x: Math.round((clientX - rect.left - pan.x) / zoom.value),
    y: Math.round((clientY - rect.top - pan.y) / zoom.value),
  }
}

function startViewportPan(e: PointerEvent) {
  const isMiddleButton = e.button === 1
  const clickedNode = Boolean((e.target as HTMLElement).closest('[data-circuit-node]'))
  const clickedWire = Boolean((e.target as HTMLElement).closest('[data-circuit-wire]'))
  const clickedHud = Boolean((e.target as HTMLElement).closest('[data-viewport-hud]'))

  if (clickedHud) return
  if (!panToolActive.value && !isMiddleButton && (clickedNode || clickedWire)) return

  if (isMiddleButton) e.preventDefault()
  ;(e.currentTarget as HTMLElement).setPointerCapture?.(e.pointerId)
  isPanning.value = true
  panDrag = {
    startClientX: e.clientX,
    startClientY: e.clientY,
    origPanX: pan.x,
    origPanY: pan.y,
    moved: false,
  }
}

function startNodeDrag(node: CircuitNode, e: PointerEvent) {
  if (panToolActive.value || e.button === 1) return
  if ((e.target as HTMLElement).closest('[data-pin], [data-node-action]')) return

  emit('selectNode', node.id)
  emit('selectWire', null)
  ;(e.currentTarget as HTMLElement).setPointerCapture?.(e.pointerId)
  nodeDrag = {
    id: node.id,
    startClientX: e.clientX,
    startClientY: e.clientY,
    origX: node.x,
    origY: node.y,
  }
}

function onViewportPointerMove(e: PointerEvent) {
  const world = clientToWorld(e.clientX, e.clientY)
  cursorWorld.x = world.x
  cursorWorld.y = world.y

  if (panDrag) {
    const dx = e.clientX - panDrag.startClientX
    const dy = e.clientY - panDrag.startClientY
    if (Math.abs(dx) > 3 || Math.abs(dy) > 3) panDrag.moved = true
    pan.x = Math.round(panDrag.origPanX + dx)
    pan.y = Math.round(panDrag.origPanY + dy)
    return
  }

  if (nodeDrag) {
    const dx = (e.clientX - nodeDrag.startClientX) / zoom.value
    const dy = (e.clientY - nodeDrag.startClientY) / zoom.value
    emit('moveNode', {
      id: nodeDrag.id,
      x: snap(nodeDrag.origX + dx),
      y: snap(nodeDrag.origY + dy),
    })
  }
}

function onViewportPointerUp() {
  if (panDrag && !panDrag.moved && !panToolActive.value) {
    pendingWire.value = null
    emit('selectNode', null)
    emit('selectWire', null)
  }
  panDrag = null
  isPanning.value = false
  nodeDrag = null
}

const MIN_ZOOM = 0.3
const MAX_ZOOM = 2.5

function applyZoomAt(nextZoomRaw: number, anchorLocalX?: number, anchorLocalY?: number) {
  const prevZoom = zoom.value
  const nextZoom = Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, Number(nextZoomRaw.toFixed(2))))
  if (nextZoom === prevZoom) return

  const el = viewportRef.value
  if (el && anchorLocalX !== undefined && anchorLocalY !== undefined) {
    const worldX = (anchorLocalX - pan.x) / prevZoom
    const worldY = (anchorLocalY - pan.y) / prevZoom
    pan.x = Math.round(anchorLocalX - worldX * nextZoom)
    pan.y = Math.round(anchorLocalY - worldY * nextZoom)
  }
  zoom.value = nextZoom
}

function adjustZoom(delta: number) {
  const el = viewportRef.value
  if (el) {
    const rect = el.getBoundingClientRect()
    applyZoomAt(zoom.value + delta, rect.width / 2, rect.height / 2)
  } else {
    applyZoomAt(zoom.value + delta)
  }
}

function resetView() {
  pan.x = 0
  pan.y = 0
  zoom.value = 1
}

function onViewportWheel(e: WheelEvent) {
  const el = viewportRef.value
  const step = e.deltaY < 0 ? 0.1 : -0.1
  if (el) {
    const rect = el.getBoundingClientRect()
    applyZoomAt(zoom.value + step, e.clientX - rect.left, e.clientY - rect.top)
  } else {
    applyZoomAt(zoom.value + step)
  }
}

function onPinClick(node: CircuitNode, pinId: string) {
  if (panToolActive.value) return
  if (!pendingWire.value) {
    pendingWire.value = { nodeId: node.id, pinId }
    const pos = getAbsolutePinPos(node, pinId)
    cursorWorld.x = pos.x
    cursorWorld.y = pos.y
    return
  }

  if (pendingWire.value.nodeId === node.id) {
    pendingWire.value = null
    return
  }

  emit('connectPins', {
    fromNodeId: pendingWire.value.nodeId,
    fromPinId: pendingWire.value.pinId,
    toNodeId: node.id,
    toPinId: pinId,
  })
  pendingWire.value = null
}

function onNodeClick(id: string) {
  if (panToolActive.value) return
  emit('selectNode', id)
  emit('selectWire', null)
}

function onWireClick(id: string) {
  if (panToolActive.value) return
  emit('selectWire', id)
  emit('selectNode', null)
}

const wireSegments = computed(() => {
  const nodeMap = new Map(props.nodes.map((n) => [n.id, n]))
  return props.wires
    .map((wire) => {
      const fromNode = nodeMap.get(wire.fromNodeId)
      const toNode = nodeMap.get(wire.toNodeId)
      if (!fromNode || !toNode) return null
      const p1 = getAbsolutePinPos(fromNode, wire.fromPinId)
      const p2 = getAbsolutePinPos(toNode, wire.toPinId)
      return {
        wire,
        p1,
        p2,
        d: buildOrthogonalWirePath(p1.x, p1.y, p2.x, p2.y),
      }
    })
    .filter((item): item is NonNullable<typeof item> => item !== null)
})

const pendingWirePath = computed(() => {
  if (!pendingWire.value) return ''
  const fromNode = props.nodes.find((n) => n.id === pendingWire.value?.nodeId)
  if (!fromNode) return ''
  const p1 = getAbsolutePinPos(fromNode, pendingWire.value.pinId)
  return buildOrthogonalWirePath(p1.x, p1.y, cursorWorld.x, cursorWorld.y)
})
const gridStyle = computed(() => {
  const step = Math.max(12, Math.round(36 * zoom.value))
  return {
    backgroundImage:
      'linear-gradient(to right, rgba(11, 11, 13, 0.09) 1px, transparent 1px), linear-gradient(to bottom, rgba(11, 11, 13, 0.09) 1px, transparent 1px)',
    backgroundSize: `${step}px ${step}px`,
    backgroundPosition: `${pan.x}px ${pan.y}px`,
  }
})
</script>

<template>
  <div class="brutal-box-lg flex flex-col overflow-hidden bg-[#F5F2E8]">
    <!-- Top Schematic Status Strip -->
    <div class="flex flex-wrap items-center justify-between gap-2 border-b-[3px] border-[#0B0B0D] bg-[#0B0B0D] px-4 py-2 font-mono text-[11px] font-extrabold text-[#F5F2E8]">
      <div class="flex items-center gap-3">
        <span class="text-[#D8FF00]">SCHEMATIC VIEWPORT</span>
        <span
          v-if="pendingWire"
          class="animate-pulse border border-[#FFE100] bg-[#FF3D00] px-2 py-0.5 text-[10px] text-[#F5F2E8]"
        >
          WIRING MODE: 点击目标引脚完成连线
        </span>
        <span v-else class="hidden text-[#F5F2E8]/70 md:inline">
          滚轮缩放 · 空白处拖动平移视角 · 拖拽元器件定位 · 点引脚连线
        </span>
      </div>

      <div class="flex items-center gap-2 tabular-nums">
        <span
          class="border border-[#0B0B0D] px-2 py-0.5 text-[10px]"
          :class="
            circuitEnergized
              ? 'bg-[#00F0A8] text-[#0B0B0D]'
              : powerOn
                ? 'bg-[#FFE100] text-[#0B0B0D]'
                : 'bg-[#26262B] text-[#F5F2E8]/70'
          "
        >
          {{ circuitEnergized ? '⚡ LOOP ENERGIZED' : powerOn ? 'OPEN CIRCUIT' : 'POWER OFF' }}
        </span>
      </div>
    </div>

    <!-- Infinite Pannable & Zoomable Viewport (no board width/height limits) -->
    <div
      ref="viewportRef"
      data-circuit-viewport
      class="relative h-[500px] w-full overflow-hidden bg-[#F5F2E8] select-none touch-none sm:h-[540px]"
      :class="isPanning ? 'cursor-grabbing' : 'cursor-grab'"
      :style="gridStyle"
      @pointerdown="startViewportPan"
      @pointermove="onViewportPointerMove"
      @pointerup="onViewportPointerUp"
      @pointercancel="onViewportPointerUp"
      @wheel.prevent="onViewportWheel"
    >
      <!-- Unbounded Infinite World Layer transformed by pan & zoom -->
      <div
        class="absolute top-0 left-0 h-0 w-0 origin-top-left overflow-visible"
        :style="{
          transform: `translate3d(${pan.x}px, ${pan.y}px, 0) scale(${zoom})`,
        }"
      >
        <!-- Origin (0,0) spatial reference marker -->
        <div
          class="pointer-events-none absolute top-0 left-0 z-0"
          aria-hidden="true"
        >
          <div class="absolute top-0 left-[-4000px] h-px w-[8000px] bg-[#0B0B0D]/15" />
          <div class="absolute top-[-4000px] left-0 h-[8000px] w-px bg-[#0B0B0D]/15" />
          <span class="absolute top-1.5 left-1.5 border border-[#0B0B0D]/40 bg-[#EDE8D5]/90 px-1 py-0.5 font-mono text-[9px] font-bold text-[#0B0B0D]/60">
            0,0
          </span>
        </div>

        <!-- Unbounded PCB SVG Wire Layer -->
        <svg
          width="1"
          height="1"
          class="pointer-events-none absolute top-0 left-0 z-10 overflow-visible"
        >
          <g
            v-for="seg in wireSegments"
            :key="seg.wire.id"
            data-circuit-wire="true"
            class="pointer-events-auto cursor-pointer"
          >
            <path
              :d="seg.d"
              fill="none"
              stroke="transparent"
              stroke-width="18"
              @click.stop="onWireClick(seg.wire.id)"
            />
            <path
              :d="seg.d"
              fill="none"
              :stroke="selectedWireId === seg.wire.id ? '#FF3D00' : '#0B0B0D'"
              :stroke-width="selectedWireId === seg.wire.id ? 9 : 7"
              stroke-linejoin="miter"
            />
            <path
              :d="seg.d"
              fill="none"
              :stroke="selectedWireId === seg.wire.id ? '#FFE100' : seg.wire.color"
              stroke-width="3.5"
              stroke-linejoin="miter"
            />
            <path
              v-if="circuitEnergized"
              :d="seg.d"
              fill="none"
              stroke="#D8FF00"
              stroke-width="3"
              stroke-dasharray="8 14"
              class="wire-flow"
            />
            <circle :cx="seg.p1.x" :cy="seg.p1.y" r="4.5" fill="#0B0B0D" />
            <circle :cx="seg.p2.x" :cy="seg.p2.y" r="4.5" fill="#0B0B0D" />
          </g>

          <path
            v-if="pendingWirePath"
            :d="pendingWirePath"
            fill="none"
            stroke="#FF3D00"
            stroke-width="3.5"
            stroke-dasharray="7 6"
          />
        </svg>

        <!-- Empty board prompt -->
        <div
          v-if="nodes.length === 0"
          class="pointer-events-none absolute top-40 left-12 max-w-lg"
        >
          <div class="brutal-box bg-[#D8FF00] px-5 py-3 font-mono text-sm font-extrabold text-[#0B0B0D]">
            BOARD EMPTY // 从左侧元器件库添加元件，或点击顶部加载预设电路
          </div>
        </div>

        <!-- Draggable Component Nodes -->
        <div
          v-for="node in nodes"
          :key="node.id"
          data-circuit-node="true"
          class="absolute z-20 touch-none transition-shadow"
          :class="panToolActive ? 'cursor-grab' : 'cursor-move'"
          :style="{
            left: `${node.x}px`,
            top: `${node.y}px`,
            width: `${NODE_WIDTH}px`,
            height: `${NODE_HEIGHT}px`,
            transform: `rotate(${node.rotation}deg)`,
          }"
          @pointerdown.stop="startNodeDrag(node, $event)"
          @click.stop="onNodeClick(node.id)"
        >
          <div
            class="flex h-full w-full flex-col justify-between border-[3px] border-[#0B0B0D] bg-white p-1.5"
            :class="
              selectedNodeId === node.id
                ? 'bg-[#FFFDF2] shadow-[6px_6px_0_#FF3D00] ring-2 ring-[#FF3D00]'
                : 'shadow-[4px_4px_0_#0B0B0D] hover:shadow-[6px_6px_0_#0B0B0D]'
            "
          >
            <div class="flex items-center justify-between gap-1 border-b-2 border-[#0B0B0D] px-1 pb-0.5 font-mono text-[10px] leading-none font-extrabold">
              <span class="bg-[#0B0B0D] px-1 py-0.5 text-[#D8FF00]">{{ node.designator }}</span>
              <span
                class="truncate"
                :class="
                  node.kind === 'switch'
                    ? node.closed
                      ? 'text-[#009E6E]'
                      : 'text-[#FF3D00]'
                    : 'text-[#0B0B0D]'
                "
              >
                {{ formatNodeMetric(node, circuitEnergized) }}
              </span>
            </div>

            <div class="my-auto h-10 w-full px-1">
              <ComponentSymbol :node="node" :energized="circuitEnergized" />
            </div>

            <div class="flex items-center justify-between gap-1 px-1 font-mono text-[9px] font-bold text-[#0B0B0D]/80">
              <span class="truncate">{{ node.label }}</span>
              <button
                v-if="node.kind === 'switch'"
                type="button"
                data-node-action="switch"
                class="cursor-pointer border border-[#0B0B0D] px-1 py-0.5 text-[8px] font-extrabold"
                :class="node.closed ? 'bg-[#00F0A8] text-[#0B0B0D]' : 'bg-[#FF3D00] text-[#F5F2E8]'"
                @click.stop="emit('toggleSwitch', node.id)"
              >
                {{ node.closed ? 'ON' : 'OFF' }}
              </button>
            </div>
          </div>

          <!-- Interactive Connection Pins -->
          <button
            v-for="pin in getNodePins(node.kind)"
            :key="pin.id"
            type="button"
            data-pin="true"
            :title="`引脚 ${node.designator}:${pin.label}（点击连线）`"
            class="absolute z-30 flex h-5 w-5 -translate-x-1/2 -translate-y-1/2 cursor-crosshair items-center justify-center rounded-full border-2 border-[#0B0B0D] font-mono text-[8px] font-extrabold transition-transform hover:scale-125"
            :class="
              pendingWire?.nodeId === node.id && pendingWire?.pinId === pin.id
                ? 'scale-125 bg-[#FF3D00] text-[#F5F2E8]'
                : pin.direction === 'out'
                  ? 'bg-[#D8FF00] text-[#0B0B0D]'
                  : 'bg-[#00F0A8] text-[#0B0B0D]'
            "
            :style="{ left: `${pin.x}px`, top: `${pin.y}px` }"
            @click.stop="onPinClick(node, pin.id)"
          >
            {{ pin.label.slice(0, 1) }}
          </button>

          <!-- Floating Node Toolbar -->
          <div
            v-if="selectedNodeId === node.id && !panToolActive"
            data-node-action="toolbar"
            class="absolute -top-9 left-1/2 z-40 flex -translate-x-1/2 items-center gap-1 border-2 border-[#0B0B0D] bg-[#0B0B0D] p-0.5 shadow-[3px_3px_0_#D8FF00]"
            :style="{ transform: `translateX(-50%) rotate(${-node.rotation}deg)` }"
          >
            <button
              type="button"
              title="旋转 90°"
              class="cursor-pointer bg-[#FFE100] px-1.5 py-0.5 font-mono text-[10px] font-extrabold text-[#0B0B0D] hover:bg-[#D8FF00]"
              @click.stop="emit('rotateNode', node.id)"
            >
              ↻90°
            </button>
            <button
              type="button"
              title="删除元器件"
              class="cursor-pointer bg-[#FF3D00] px-1.5 py-0.5 font-mono text-[10px] font-extrabold text-[#F5F2E8]"
              @click.stop="emit('deleteNode', node.id)"
            >
              DEL
            </button>
          </div>
        </div>
      </div>

      <!-- Bottom-Left Viewport Camera Controls HUD -->
      <div
        data-viewport-hud="true"
        class="brutal-box-sm absolute bottom-3 left-3 z-30 flex flex-wrap items-center gap-1.5 bg-[#0B0B0D] p-1.5 font-mono text-[10px] font-extrabold text-[#F5F2E8]"
      >
        <button
          type="button"
          class="cursor-pointer border border-[#F5F2E8]/30 px-2 py-1"
          :class="panToolActive ? 'bg-[#D8FF00] text-[#0B0B0D]' : 'bg-[#18181D] text-[#F5F2E8]'"
          title="切换抓手模式（或直接拖动空白区域）"
          @click="panToolActive = !panToolActive"
        >
          {{ panToolActive ? '✋ 拖视角: ON' : '✋ 拖视角' }}
        </button>

        <button
          type="button"
          class="cursor-pointer border border-[#F5F2E8]/30 bg-[#18181D] px-2 py-1 hover:bg-[#FFE100] hover:text-[#0B0B0D]"
          aria-label="缩小画布"
          @click="adjustZoom(-0.15)"
        >
          −
        </button>
        <span class="min-w-[40px] text-center tabular-nums text-[#00F0A8]">
          {{ Math.round(zoom * 100) }}%
        </span>
        <button
          type="button"
          class="cursor-pointer border border-[#F5F2E8]/30 bg-[#18181D] px-2 py-1 hover:bg-[#FFE100] hover:text-[#0B0B0D]"
          aria-label="放大画布"
          @click="adjustZoom(0.15)"
        >
          +
        </button>

        <button
          type="button"
          class="cursor-pointer border border-[#F5F2E8]/30 bg-[#18181D] px-2 py-1 text-[#FFE100] hover:bg-[#FFE100] hover:text-[#0B0B0D]"
          title="重置视角"
          @click="resetView"
        >
          ↺ 归位
        </button>

        <span class="hidden border-l border-[#F5F2E8]/25 pl-2 tabular-nums text-[#F5F2E8]/70 sm:inline">
          PAN {{ pan.x }},{{ pan.y }}
        </span>
      </div>

      <!-- Bottom-Right Quick Blueprint Preview Trigger -->
      <button
        type="button"
        data-viewport-hud="true"
        class="brutal-btn absolute right-3 bottom-3 z-30 cursor-pointer bg-[#1B4DFF] px-3 py-1.5 font-mono text-[11px] font-extrabold text-[#F5F2E8]"
        @click="emit('openPreview')"
      >
        👁 图纸预览
      </button>
    </div>
  </div>
</template>

<style scoped>
@keyframes wire-dash {
  from {
    stroke-dashoffset: 44;
  }
  to {
    stroke-dashoffset: 0;
  }
}

.wire-flow {
  animation: wire-dash 0.9s linear infinite;
}

@media (prefers-reduced-motion: reduce) {
  .wire-flow {
    animation: none;
  }
}
</style>
