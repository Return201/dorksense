<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref } from 'vue'
import { getCatalogItem, type CircuitNode, type CircuitWire } from '@/types/circuit'

const props = defineProps<{
  selectedNode: CircuitNode | null
  selectedWire: CircuitWire | null
  nodes: CircuitNode[]
  wires: CircuitWire[]
  powerOn: boolean
  circuitEnergized: boolean
  telemetry: {
    voltage: number
    currentMa: number
    powerMw: number
    frequencyHz: number
  }
}>()

const emit = defineEmits<{
  updateNode: [payload: { id: string; patch: Partial<CircuitNode> }]
  rotateNode: [id: string]
  duplicateNode: [id: string]
  deleteNode: [id: string]
  updateWireColor: [payload: { id: string; color: CircuitWire['color'] }]
  deleteWire: [id: string]
}>()

const ledSwatches = ['#FF3D00', '#D8FF00', '#00F0A8', '#1B4DFF', '#FF3D8B']
const wireColors: { hex: CircuitWire['color']; name: string }[] = [
  { hex: '#0B0B0D', name: 'INK' },
  { hex: '#FF3D00', name: 'VCC' },
  { hex: '#1B4DFF', name: 'SIG' },
  { hex: '#00F0A8', name: 'CLK' },
]

// Live oscilloscope phase animation
const phase = ref(0)
let rafId: number | null = null

const tickWave = () => {
  if (props.circuitEnergized) {
    phase.value = (phase.value + 0.14) % (Math.PI * 2)
  }
  rafId = window.requestAnimationFrame(tickWave)
}

onMounted(() => {
  const reduced =
    typeof window !== 'undefined' &&
    window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
  if (!reduced) {
    rafId = window.requestAnimationFrame(tickWave)
  }
})

onUnmounted(() => {
  if (rafId !== null) window.cancelAnimationFrame(rafId)
})

const scopeWavePath = computed(() => {
  const pts: string[] = []
  const w = 240
  const midY = 36
  const amp = props.circuitEnergized ? Math.min(24, 9 + props.telemetry.voltage * 1.6) : 0
  const cycles = Math.max(1.5, Math.min(6, props.telemetry.frequencyHz / 260))

  for (let x = 0; x <= w; x += 4) {
    const t = (x / w) * Math.PI * 2 * cycles + phase.value
    const y = props.circuitEnergized ? midY - Math.sin(t) * amp : midY
    pts.push(`${x === 0 ? 'M' : 'L'} ${x} ${y.toFixed(1)}`)
  }
  return pts.join(' ')
})

const selectedNodeCatalog = computed(() =>
  props.selectedNode ? getCatalogItem(props.selectedNode.kind) : null,
)

function findNodeDesignator(id: string): string {
  return props.nodes.find((n) => n.id === id)?.designator ?? id
}
</script>

<template>
  <aside
    class="flex flex-col gap-4 xl:h-full xl:min-h-0 xl:overflow-hidden"
    aria-label="元器件属性与电路遥测面板"
  >
    <!-- 1. Property Inspector Card (scrolls internally so panel never exceeds remaining height) -->
    <div class="brutal-box flex min-h-0 flex-1 flex-col overflow-hidden bg-[#F5F2E8]">
      <div class="flex shrink-0 items-center justify-between border-b-[3px] border-[#0B0B0D] bg-[#FFE100] px-4 py-2.5 font-mono text-xs font-extrabold tracking-wider text-[#0B0B0D]">
        <span>INSPECTOR // 参数配置</span>
        <span v-if="selectedNode" class="bg-[#0B0B0D] px-2 py-0.5 text-[#D8FF00]">
          {{ selectedNode.designator }}
        </span>
        <span v-else-if="selectedWire" class="bg-[#FF3D00] px-2 py-0.5 text-[#F5F2E8]">WIRE</span>
      </div>

      <div class="min-h-0 flex-1 overflow-y-auto">
        <!-- Node Inspector -->
        <div v-if="selectedNode" class="space-y-4 p-4">
          <div class="flex items-center justify-between border-2 border-[#0B0B0D] bg-[#EDE8D5] px-3 py-2">
            <div>
              <div class="font-mono text-xs font-extrabold">{{ selectedNodeCatalog?.name }}</div>
              <div class="font-mono text-[10px] opacity-75">{{ selectedNodeCatalog?.zhName }}</div>
            </div>
            <span
              class="border-2 border-[#0B0B0D] px-2 py-0.5 font-mono text-[10px] font-extrabold"
              :style="{
                backgroundColor: selectedNodeCatalog?.accentBg,
                color: selectedNodeCatalog?.accentText,
              }"
            >
              {{ selectedNodeCatalog?.category }}
            </span>
          </div>

          <div class="grid grid-cols-2 gap-2.5">
            <div>
              <label for="node-desig" class="block font-mono text-[10px] font-extrabold uppercase">
                位号 ID
              </label>
              <input
                id="node-desig"
                type="text"
                maxlength="8"
                :value="selectedNode.designator"
                class="mt-1 w-full border-2 border-[#0B0B0D] bg-white px-2.5 py-1.5 font-mono text-xs font-extrabold focus:bg-[#D8FF00] focus:outline-none"
                @input="
                  emit('updateNode', {
                    id: selectedNode.id,
                    patch: { designator: ($event.target as HTMLInputElement).value },
                  })
                "
              />
            </div>
            <div>
              <label for="node-label" class="block font-mono text-[10px] font-extrabold uppercase">
                标签 LABEL
              </label>
              <input
                id="node-label"
                type="text"
                maxlength="16"
                :value="selectedNode.label"
                class="mt-1 w-full border-2 border-[#0B0B0D] bg-white px-2.5 py-1.5 font-mono text-xs font-bold focus:bg-[#D8FF00] focus:outline-none"
                @input="
                  emit('updateNode', {
                    id: selectedNode.id,
                    patch: { label: ($event.target as HTMLInputElement).value },
                  })
                "
              />
            </div>
          </div>

          <!-- Kind-specific controls -->
          <div v-if="selectedNode.kind === 'source'">
            <span class="block font-mono text-[10px] font-extrabold uppercase">
              OUTPUT VOLTAGE // 输出电压
            </span>
            <div class="mt-2 grid grid-cols-4 gap-1.5">
              <button
                v-for="v in [3.3, 5, 9, 12]"
                :key="v"
                type="button"
                class="cursor-pointer border-2 border-[#0B0B0D] py-1.5 font-mono text-xs font-extrabold"
                :class="
                  selectedNode.voltage === v
                    ? 'bg-[#D8FF00] shadow-[2px_2px_0_#0B0B0D]'
                    : 'bg-white hover:bg-[#EDE8D5]'
                "
                @click="emit('updateNode', { id: selectedNode.id, patch: { voltage: v } })"
              >
                {{ v }}V
              </button>
            </div>
          </div>

          <div v-else-if="selectedNode.kind === 'switch'">
            <span class="block font-mono text-[10px] font-extrabold uppercase">
              SWITCH STATE // 开关通断
            </span>
            <button
              type="button"
              class="brutal-btn mt-2 w-full cursor-pointer py-2.5 font-mono text-xs font-extrabold"
              :class="selectedNode.closed ? 'bg-[#00F0A8] text-[#0B0B0D]' : 'bg-[#FF3D00] text-[#F5F2E8]'"
              @click="
                emit('updateNode', {
                  id: selectedNode.id,
                  patch: { closed: !selectedNode.closed },
                })
              "
            >
              {{ selectedNode.closed ? '● CLOSED (已导通) — 点击断开' : '○ OPEN (已断开) — 点击闭合' }}
            </button>
          </div>

          <div v-else-if="selectedNode.kind === 'resistor'">
            <label for="node-res" class="flex justify-between font-mono text-[10px] font-extrabold uppercase">
              <span>RESISTANCE // 阻值</span>
              <span class="text-[#1B4DFF]">{{ selectedNode.resistance ?? 330 }} Ω</span>
            </label>
            <input
              id="node-res"
              type="range"
              min="100"
              max="4700"
              step="10"
              :value="selectedNode.resistance ?? 330"
              class="mt-2 w-full accent-[#FF3D00]"
              @input="
                emit('updateNode', {
                  id: selectedNode.id,
                  patch: { resistance: Number(($event.target as HTMLInputElement).value) },
                })
              "
            />
          </div>

          <div v-else-if="selectedNode.kind === 'capacitor'">
            <label for="node-cap" class="flex justify-between font-mono text-[10px] font-extrabold uppercase">
              <span>CAPACITANCE // 容值</span>
              <span class="text-[#1B4DFF]">{{ selectedNode.capacitance ?? 100 }} μF</span>
            </label>
            <input
              id="node-cap"
              type="range"
              min="10"
              max="470"
              step="10"
              :value="selectedNode.capacitance ?? 100"
              class="mt-2 w-full accent-[#1B4DFF]"
              @input="
                emit('updateNode', {
                  id: selectedNode.id,
                  patch: { capacitance: Number(($event.target as HTMLInputElement).value) },
                })
              "
            />
          </div>

          <div v-else-if="selectedNode.kind === 'potentiometer'">
            <label for="node-wiper" class="flex justify-between font-mono text-[10px] font-extrabold uppercase">
              <span>WIPER RATIO // 分压旋钮</span>
              <span class="text-[#FF3D8B]">{{ selectedNode.wiper ?? 50 }}%</span>
            </label>
            <input
              id="node-wiper"
              type="range"
              min="5"
              max="100"
              :value="selectedNode.wiper ?? 50"
              class="mt-2 w-full accent-[#FF3D8B]"
              @input="
                emit('updateNode', {
                  id: selectedNode.id,
                  patch: { wiper: Number(($event.target as HTMLInputElement).value) },
                })
              "
            />
          </div>

          <div v-else-if="selectedNode.kind === 'oscillator'">
            <label for="node-freq" class="flex justify-between font-mono text-[10px] font-extrabold uppercase">
              <span>CLOCK FREQ // 振荡频率</span>
              <span class="text-[#FF3D00]">{{ selectedNode.frequency ?? 680 }} Hz</span>
            </label>
            <input
              id="node-freq"
              type="range"
              min="220"
              max="2000"
              step="20"
              :value="selectedNode.frequency ?? 680"
              class="mt-2 w-full accent-[#FF3D00]"
              @input="
                emit('updateNode', {
                  id: selectedNode.id,
                  patch: { frequency: Number(($event.target as HTMLInputElement).value) },
                })
              "
            />
          </div>

          <div v-else-if="selectedNode.kind === 'led'">
            <span class="block font-mono text-[10px] font-extrabold uppercase">
              EMISSION COLOR // LED 发光色
            </span>
            <div class="mt-2 flex gap-2">
              <button
                v-for="hex in ledSwatches"
                :key="hex"
                type="button"
                class="h-7 w-7 cursor-pointer border-2 border-[#0B0B0D]"
                :class="selectedNode.ledColor === hex ? 'scale-110 shadow-[3px_3px_0_#0B0B0D]' : ''"
                :style="{ backgroundColor: hex }"
                :aria-label="`LED 颜色 ${hex}`"
                @click="emit('updateNode', { id: selectedNode.id, patch: { ledColor: hex } })"
              />
            </div>
          </div>

          <!-- Actions -->
          <div class="grid grid-cols-3 gap-2 border-t-2 border-[#0B0B0D] pt-3">
            <button
              type="button"
              class="brutal-btn cursor-pointer bg-[#EDE8D5] py-2 font-mono text-[11px] font-extrabold"
              @click="emit('rotateNode', selectedNode.id)"
            >
              ↻ 旋转
            </button>
            <button
              type="button"
              class="brutal-btn cursor-pointer bg-[#00F0A8] py-2 font-mono text-[11px] font-extrabold"
              @click="emit('duplicateNode', selectedNode.id)"
            >
              + 复制
            </button>
            <button
              type="button"
              class="brutal-btn cursor-pointer bg-[#FF3D00] py-2 font-mono text-[11px] font-extrabold text-[#F5F2E8]"
              @click="emit('deleteNode', selectedNode.id)"
            >
              × 删除
            </button>
          </div>
        </div>

        <!-- Wire Inspector -->
        <div v-else-if="selectedWire" class="space-y-4 p-4">
          <div class="border-2 border-[#0B0B0D] bg-[#EDE8D5] p-3 font-mono text-xs font-extrabold">
            <div>TRACE // {{ selectedWire.id.toUpperCase() }}</div>
            <div class="mt-1 text-[#1B4DFF]">
              {{ findNodeDesignator(selectedWire.fromNodeId) }}:{{ selectedWire.fromPinId.toUpperCase() }}
              →
              {{ findNodeDesignator(selectedWire.toNodeId) }}:{{ selectedWire.toPinId.toUpperCase() }}
            </div>
          </div>

          <div>
            <span class="block font-mono text-[10px] font-extrabold uppercase">TRACE COLOR // 导线色标</span>
            <div class="mt-2 grid grid-cols-4 gap-1.5">
              <button
                v-for="c in wireColors"
                :key="c.hex"
                type="button"
                class="cursor-pointer border-2 border-[#0B0B0D] py-1.5 font-mono text-[10px] font-extrabold"
                :style="{
                  backgroundColor: c.hex,
                  color: c.hex === '#00F0A8' ? '#0B0B0D' : '#F5F2E8',
                }"
                @click="emit('updateWireColor', { id: selectedWire.id, color: c.hex })"
              >
                {{ c.name }}
              </button>
            </div>
          </div>

          <button
            type="button"
            class="brutal-btn w-full cursor-pointer bg-[#FF3D00] py-2.5 font-mono text-xs font-extrabold text-[#F5F2E8]"
            @click="emit('deleteWire', selectedWire.id)"
          >
            断开此导线 / DELETE TRACE
          </button>
        </div>

        <!-- Empty Selection Prompt -->
        <div v-else class="p-4 font-mono text-xs leading-relaxed text-[#0B0B0D]/75">
          点击画布中的任意<strong class="text-[#0B0B0D]">元器件</strong>或<strong class="text-[#0B0B0D]">导线</strong>即可编辑参数、阻值、电压与颜色。<br />
          <span class="mt-2 inline-block text-[11px] font-bold text-[#1B4DFF]">
            快捷键：R 旋转 · Delete 删除
          </span>
        </div>
      </div>
    </div>

    <!-- 2. Compact Pinned Oscilloscope & Telemetry Card -->
    <div class="brutal-box shrink-0 bg-[#0B0B0D] text-[#F5F2E8]">
      <div class="flex items-center justify-between border-b-[3px] border-[#0B0B0D] bg-[#00F0A8] px-3.5 py-2 font-mono text-xs font-extrabold text-[#0B0B0D]">
        <span>OSC // LIVE PROBE</span>
        <span>{{ circuitEnergized ? `${telemetry.frequencyHz} Hz` : 'FLATLINE' }}</span>
      </div>

      <div class="p-3">
        <div class="border-2 border-[#D8FF00]/60 bg-[#050507] p-1.5">
          <svg viewBox="0 0 240 72" class="h-[68px] w-full" aria-label="实时电路示波器波形">
            <g stroke="rgba(216,255,0,0.16)" stroke-width="1">
              <line x1="0" y1="18" x2="240" y2="18" />
              <line x1="0" y1="36" x2="240" y2="36" />
              <line x1="0" y1="54" x2="240" y2="54" />
              <line x1="60" y1="0" x2="60" y2="72" />
              <line x1="120" y1="0" x2="120" y2="72" />
              <line x1="180" y1="0" x2="180" y2="72" />
            </g>
            <path
              :d="scopeWavePath"
              fill="none"
              :stroke="circuitEnergized ? '#D8FF00' : '#FF3D00'"
              stroke-width="2.8"
              stroke-linejoin="round"
            />
          </svg>
        </div>

        <div class="mt-2.5 grid grid-cols-2 gap-2 font-mono tabular-nums">
          <div class="border border-[#F5F2E8]/20 bg-[#151519] px-2.5 py-1.5">
            <div class="text-[9px] text-[#F5F2E8]/60">V_BUS</div>
            <div class="text-base font-extrabold text-[#D8FF00]">
              {{ circuitEnergized ? telemetry.voltage.toFixed(1) : '0.0' }}V
            </div>
          </div>
          <div class="border border-[#F5F2E8]/20 bg-[#151519] px-2.5 py-1.5">
            <div class="text-[9px] text-[#F5F2E8]/60">I_LOAD</div>
            <div class="text-base font-extrabold text-[#00F0A8]">
              {{ circuitEnergized ? telemetry.currentMa.toFixed(1) : '0.0' }}mA
            </div>
          </div>
          <div class="border border-[#F5F2E8]/20 bg-[#151519] px-2.5 py-1.5">
            <div class="text-[9px] text-[#F5F2E8]/60">P_DISS</div>
            <div class="text-base font-extrabold text-[#FFE100]">
              {{ circuitEnergized ? telemetry.powerMw.toFixed(0) : '0' }}mW
            </div>
          </div>
          <div class="border border-[#F5F2E8]/20 bg-[#151519] px-2.5 py-1.5">
            <div class="text-[9px] text-[#F5F2E8]/60">NETLIST</div>
            <div class="text-base font-extrabold text-[#FF3D8B]">
              {{ nodes.length }}N/{{ wires.length }}W
            </div>
          </div>
        </div>
      </div>
    </div>
  </aside>
</template>
