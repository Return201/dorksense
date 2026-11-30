<script setup lang="ts">
import { computed, ref } from 'vue'
import {
  buildOrthogonalWirePath,
  formatNodeMetric,
  getAbsolutePinPos,
  NODE_HEIGHT,
  NODE_WIDTH,
  type CircuitNode,
  type CircuitWire,
} from '@/types/circuit'

const props = defineProps<{
  open: boolean
  nodes: CircuitNode[]
  wires: CircuitWire[]
  circuitEnergized: boolean
  telemetry: {
    voltage: number
    currentMa: number
    powerMw: number
    frequencyHz: number
  }
}>()

defineEmits<{
  close: []
}>()

type SheetTheme = 'blueprint' | 'paper' | 'neon'

const sheetTheme = ref<SheetTheme>('blueprint')
const previewZoom = ref(1)
const svgRef = ref<SVGSVGElement | null>(null)
const downloaded = ref(false)

const themePalette = computed(() => {
  if (sheetTheme.value === 'blueprint') {
    return {
      bg: '#1034A6',
      grid: 'rgba(245,242,232,0.16)',
      frame: '#F5F2E8',
      ink: '#F5F2E8',
      nodeFill: '#1B4DFF',
      wire: '#D8FF00',
      accent: '#00F0A8',
      titleBg: '#0A206E',
    }
  }
  if (sheetTheme.value === 'neon') {
    return {
      bg: '#0B0B0D',
      grid: 'rgba(216,255,0,0.12)',
      frame: '#D8FF00',
      ink: '#F5F2E8',
      nodeFill: '#15151A',
      wire: '#00F0A8',
      accent: '#FF3D00',
      titleBg: '#121216',
    }
  }
  return {
    bg: '#F5F2E8',
    grid: 'rgba(11,11,13,0.1)',
    frame: '#0B0B0D',
    ink: '#0B0B0D',
    nodeFill: '#FFFFFF',
    wire: '#0B0B0D',
    accent: '#FF3D00',
    titleBg: '#EDE8D5',
  }
})

// Compute tight auto-framed viewBox around placed nodes so the blueprint always looks well-balanced
const sheetBounds = computed(() => {
  if (props.nodes.length === 0) {
    return { x: 0, y: 0, w: 920, h: 520 }
  }
  const pad = 76
  const minX = Math.min(...props.nodes.map((n) => n.x)) - pad
  const minY = Math.min(...props.nodes.map((n) => n.y)) - pad
  const maxX = Math.max(...props.nodes.map((n) => n.x + NODE_WIDTH)) + pad
  const maxY = Math.max(...props.nodes.map((n) => n.y + NODE_HEIGHT)) + pad + 78
  return {
    x: Math.floor(minX),
    y: Math.floor(minY),
    w: Math.max(820, Math.ceil(maxX - minX)),
    h: Math.max(480, Math.ceil(maxY - minY)),
  }
})

const wirePaths = computed(() => {
  const nodeMap = new Map(props.nodes.map((n) => [n.id, n]))
  return props.wires
    .map((wire) => {
      const fromNode = nodeMap.get(wire.fromNodeId)
      const toNode = nodeMap.get(wire.toNodeId)
      if (!fromNode || !toNode) return null
      const p1 = getAbsolutePinPos(fromNode, wire.fromPinId)
      const p2 = getAbsolutePinPos(toNode, wire.toPinId)
      return {
        id: wire.id,
        p1,
        p2,
        d: buildOrthogonalWirePath(p1.x, p1.y, p2.x, p2.y),
      }
    })
    .filter((item): item is NonNullable<typeof item> => item !== null)
})

function downloadBlueprintSvg() {
  const svg = svgRef.value
  if (!svg) return
  const serializer = new XMLSerializer()
  const source = serializer.serializeToString(svg)
  const blob = new Blob([source], { type: 'image/svg+xml;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = 'dorksense-circuit-blueprint.svg'
  a.click()
  URL.revokeObjectURL(url)
  downloaded.value = true
  setTimeout(() => {
    downloaded.value = false
  }, 1800)
}
</script>

<template>
  <Teleport to="body">
    <div
      v-if="open"
      class="fixed inset-0 z-[120] flex items-center justify-center bg-[#0B0B0D]/80 p-3 backdrop-blur-xs sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-label="电路图图纸预览"
      @click.self="$emit('close')"
    >
      <div class="brutal-box-lg flex max-h-[92vh] w-full max-w-6xl flex-col overflow-hidden bg-[#F5F2E8] text-[#0B0B0D]">
        <!-- Modal Header Bar -->
        <div class="flex flex-wrap items-center justify-between gap-3 border-b-[3px] border-[#0B0B0D] bg-[#D8FF00] px-4 py-3 sm:px-5">
          <div class="flex items-center gap-3">
            <span class="border-2 border-[#0B0B0D] bg-[#0B0B0D] px-2 py-0.5 font-mono text-xs font-extrabold text-[#D8FF00]">
              DWG // 001
            </span>
            <h2 class="font-['Syne',sans-serif] text-lg font-extrabold tracking-tight sm:text-xl">
              SCHEMATIC BLUEPRINT PREVIEW · 电路图图纸预览
            </h2>
          </div>

          <div class="flex flex-wrap items-center gap-2">
            <!-- Theme Swatches -->
            <div class="flex border-2 border-[#0B0B0D] bg-white font-mono text-[11px] font-extrabold">
              <button
                type="button"
                class="cursor-pointer px-2.5 py-1"
                :class="sheetTheme === 'blueprint' ? 'bg-[#1B4DFF] text-[#F5F2E8]' : ''"
                @click="sheetTheme = 'blueprint'"
              >
                工程蓝图
              </button>
              <button
                type="button"
                class="cursor-pointer border-x-2 border-[#0B0B0D] px-2.5 py-1"
                :class="sheetTheme === 'paper' ? 'bg-[#0B0B0D] text-[#D8FF00]' : ''"
                @click="sheetTheme = 'paper'"
              >
                印刷白底
              </button>
              <button
                type="button"
                class="cursor-pointer px-2.5 py-1"
                :class="sheetTheme === 'neon' ? 'bg-[#0B0B0D] text-[#00F0A8]' : ''"
                @click="sheetTheme = 'neon'"
              >
                荧光暗黑
              </button>
            </div>

            <!-- Zoom pills -->
            <div class="hidden items-center border-2 border-[#0B0B0D] bg-white font-mono text-[11px] font-extrabold sm:flex">
              <button
                type="button"
                class="cursor-pointer px-2 py-1 hover:bg-[#FFE100]"
                @click="previewZoom = Math.max(0.75, Number((previewZoom - 0.15).toFixed(2)))"
              >
                −
              </button>
              <span class="border-x border-[#0B0B0D] px-2 py-1 tabular-nums">
                {{ Math.round(previewZoom * 100) }}%
              </span>
              <button
                type="button"
                class="cursor-pointer px-2 py-1 hover:bg-[#FFE100]"
                @click="previewZoom = Math.min(1.5, Number((previewZoom + 0.15).toFixed(2)))"
              >
                +
              </button>
            </div>

            <button
              type="button"
              class="brutal-btn cursor-pointer bg-[#00F0A8] px-3 py-1 font-mono text-xs font-extrabold text-[#0B0B0D]"
              @click="downloadBlueprintSvg"
            >
              {{ downloaded ? '✓ SVG 已导出' : '↓ 导出 SVG 图纸' }}
            </button>

            <button
              type="button"
              class="brutal-btn cursor-pointer bg-[#FF3D00] px-3 py-1 font-mono text-xs font-extrabold text-[#F5F2E8]"
              @click="$emit('close')"
            >
              关闭 [ESC]
            </button>
          </div>
        </div>

        <!-- Scrollable Blueprint Sheet Viewport -->
        <div class="min-h-0 flex-1 overflow-auto bg-[#EDE8D5] p-4 sm:p-6">
          <div
            class="mx-auto origin-top transition-transform duration-150"
            :style="{ transform: `scale(${previewZoom})` }"
          >
            <svg
              ref="svgRef"
              xmlns="http://www.w3.org/2000/svg"
              :viewBox="`${sheetBounds.x} ${sheetBounds.y} ${sheetBounds.w} ${sheetBounds.h}`"
              class="h-auto w-full border-[3px] border-[#0B0B0D] shadow-[8px_8px_0_#0B0B0D]"
            >
              <defs>
                <pattern
                  id="bp-grid"
                  width="32"
                  height="32"
                  patternUnits="userSpaceOnUse"
                >
                  <path
                    d="M 32 0 L 0 0 0 32"
                    fill="none"
                    :stroke="themePalette.grid"
                    stroke-width="1"
                  />
                </pattern>
              </defs>

              <!-- Sheet Background & Grid -->
              <rect
                :x="sheetBounds.x"
                :y="sheetBounds.y"
                :width="sheetBounds.w"
                :height="sheetBounds.h"
                :fill="themePalette.bg"
              />
              <rect
                :x="sheetBounds.x"
                :y="sheetBounds.y"
                :width="sheetBounds.w"
                :height="sheetBounds.h"
                fill="url(#bp-grid)"
              />

              <!-- Double Engineering Border Frame -->
              <rect
                :x="sheetBounds.x + 14"
                :y="sheetBounds.y + 14"
                :width="sheetBounds.w - 28"
                :height="sheetBounds.h - 28"
                fill="none"
                :stroke="themePalette.frame"
                stroke-width="3"
              />
              <rect
                :x="sheetBounds.x + 22"
                :y="sheetBounds.y + 22"
                :width="sheetBounds.w - 44"
                :height="sheetBounds.h - 44"
                fill="none"
                :stroke="themePalette.frame"
                stroke-width="1"
                stroke-dasharray="6 4"
              />

              <!-- Traces -->
              <g>
                <g v-for="seg in wirePaths" :key="seg.id">
                  <path
                    :d="seg.d"
                    fill="none"
                    :stroke="themePalette.wire"
                    stroke-width="3.5"
                    stroke-linejoin="miter"
                  />
                  <circle :cx="seg.p1.x" :cy="seg.p1.y" r="4.5" :fill="themePalette.accent" />
                  <circle :cx="seg.p2.x" :cy="seg.p2.y" r="4.5" :fill="themePalette.accent" />
                </g>
              </g>

              <!-- Schematic Component Blocks -->
              <g
                v-for="node in nodes"
                :key="node.id"
                :transform="`translate(${node.x}, ${node.y}) rotate(${node.rotation} ${NODE_WIDTH / 2} ${NODE_HEIGHT / 2})`"
              >
                <rect
                  x="0"
                  y="0"
                  :width="NODE_WIDTH"
                  :height="NODE_HEIGHT"
                  :fill="themePalette.nodeFill"
                  :stroke="themePalette.frame"
                  stroke-width="3"
                />
                <rect
                  x="0"
                  y="0"
                  :width="NODE_WIDTH"
                  height="22"
                  :fill="themePalette.titleBg"
                  :stroke="themePalette.frame"
                  stroke-width="2"
                />
                <text
                  x="8"
                  y="15"
                  :fill="themePalette.wire"
                  font-family="monospace"
                  font-size="11"
                  font-weight="800"
                >
                  {{ node.designator }}
                </text>
                <text
                  :x="NODE_WIDTH - 8"
                  y="15"
                  text-anchor="end"
                  :fill="themePalette.ink"
                  font-family="monospace"
                  font-size="10"
                  font-weight="700"
                >
                  {{ formatNodeMetric(node, circuitEnergized) }}
                </text>

                <!-- Center Schematic Glyph -->
                <g transform="translate(10, 26)" :stroke="themePalette.ink" stroke-width="2.6" fill="none">
                  <template v-if="node.kind === 'source'">
                    <line x1="0" y1="22" x2="36" y2="22" />
                    <line x1="80" y1="22" x2="116" y2="22" />
                    <circle cx="58" cy="22" r="18" :stroke="themePalette.wire" />
                    <text x="58" y="27" text-anchor="middle" :fill="themePalette.ink" stroke="none" font-family="monospace" font-size="14" font-weight="800">
                      ±
                    </text>
                  </template>
                  <template v-else-if="node.kind === 'switch'">
                    <line x1="0" y1="24" x2="34" y2="24" />
                    <line x1="82" y1="24" x2="116" y2="24" />
                    <circle cx="36" cy="24" r="4" :fill="themePalette.accent" />
                    <circle cx="80" cy="24" r="4" :fill="themePalette.accent" />
                    <line x1="40" y1="22" :x2="node.closed ? 76 : 72" :y2="node.closed ? 22 : 6" :stroke="themePalette.wire" stroke-width="3.2" />
                  </template>
                  <template v-else-if="node.kind === 'resistor'">
                    <line x1="0" y1="22" x2="24" y2="22" />
                    <line x1="92" y1="22" x2="116" y2="22" />
                    <rect x="24" y="10" width="68" height="24" :stroke="themePalette.wire" />
                  </template>
                  <template v-else-if="node.kind === 'capacitor'">
                    <line x1="0" y1="22" x2="48" y2="22" />
                    <line x1="68" y1="22" x2="116" y2="22" />
                    <line x1="48" y1="5" x2="48" y2="39" :stroke="themePalette.wire" stroke-width="4" />
                    <line x1="68" y1="5" x2="68" y2="39" :stroke="themePalette.accent" stroke-width="4" />
                  </template>
                  <template v-else-if="node.kind === 'led'">
                    <line x1="0" y1="22" x2="36" y2="22" />
                    <line x1="80" y1="22" x2="116" y2="22" />
                    <polygon points="38,8 74,22 38,36" :fill="circuitEnergized ? themePalette.accent : 'none'" :stroke="themePalette.wire" />
                    <line x1="76" y1="8" x2="76" y2="36" stroke-width="3.5" />
                  </template>
                  <template v-else-if="node.kind === 'potentiometer'">
                    <line x1="0" y1="24" x2="24" y2="24" />
                    <line x1="92" y1="24" x2="116" y2="24" />
                    <rect x="24" y="14" width="68" height="20" :stroke="themePalette.wire" />
                    <line x1="58" y1="0" x2="58" y2="14" :stroke="themePalette.accent" />
                  </template>
                  <template v-else-if="node.kind === 'and_gate'">
                    <line x1="0" y1="14" x2="32" y2="14" />
                    <line x1="0" y1="30" x2="32" y2="30" />
                    <line x1="84" y1="22" x2="116" y2="22" />
                    <path d="M32 6 H58 A16 16 0 0 1 58 38 H32 Z" :stroke="themePalette.wire" />
                  </template>
                  <template v-else-if="node.kind === 'oscillator'">
                    <line x1="0" y1="22" x2="26" y2="22" />
                    <line x1="90" y1="22" x2="116" y2="22" />
                    <rect x="26" y="6" width="64" height="32" :stroke="themePalette.wire" />
                    <polyline points="34,28 44,28 44,14 56,14 56,28 68,28 68,14 80,14" :stroke="themePalette.accent" />
                  </template>
                  <template v-else>
                    <line x1="58" y1="0" x2="58" y2="16" />
                    <line x1="32" y1="16" x2="84" y2="16" :stroke="themePalette.wire" stroke-width="3.5" />
                    <line x1="40" y1="25" x2="76" y2="25" :stroke="themePalette.wire" stroke-width="3" />
                    <line x1="48" y1="34" x2="68" y2="34" :stroke="themePalette.wire" stroke-width="2.5" />
                  </template>
                </g>

                <text
                  :x="NODE_WIDTH / 2"
                  :y="NODE_HEIGHT - 6"
                  text-anchor="middle"
                  :fill="themePalette.ink"
                  font-family="monospace"
                  font-size="9"
                  font-weight="700"
                >
                  {{ node.label }}
                </text>
              </g>

              <!-- Engineering Title Block (Bottom Right) -->
              <g :transform="`translate(${sheetBounds.x + sheetBounds.w - 318}, ${sheetBounds.y + sheetBounds.h - 90})`">
                <rect x="0" y="0" width="292" height="64" :fill="themePalette.titleBg" :stroke="themePalette.frame" stroke-width="2.5" />
                <line x1="0" y1="26" x2="292" y2="26" :stroke="themePalette.frame" stroke-width="1.5" />
                <line x1="168" y1="26" x2="168" y2="64" :stroke="themePalette.frame" stroke-width="1.5" />
                <text x="10" y="17" :fill="themePalette.wire" font-family="monospace" font-size="11" font-weight="800">
                  DORKSENSE // CIRCUIT SCHEMATIC
                </text>
                <text x="10" y="42" :fill="themePalette.ink" font-family="monospace" font-size="9" font-weight="700">
                  PARTS: {{ nodes.length }} · TRACES: {{ wires.length }}
                </text>
                <text x="10" y="56" :fill="themePalette.accent" font-family="monospace" font-size="9" font-weight="700">
                  {{ circuitEnergized ? `${telemetry.voltage.toFixed(1)}V / ${telemetry.currentMa.toFixed(1)}mA` : 'STANDBY / OPEN' }}
                </text>
                <text x="178" y="42" :fill="themePalette.ink" font-family="monospace" font-size="9" font-weight="700">
                  REV: 2026.11
                </text>
                <text x="178" y="56" :fill="themePalette.wire" font-family="monospace" font-size="9" font-weight="800">
                  SCALE 1:1
                </text>
              </g>
            </svg>
          </div>
        </div>
      </div>
    </div>
  </Teleport>
</template>
