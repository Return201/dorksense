<script setup lang="ts">
import { formatNodeMetric, getCatalogItem, type CircuitNode } from '@/types/circuit'

defineProps<{
  nodes: CircuitNode[]
  wireCount: number
  selectedNodeId: string | null
  circuitEnergized: boolean
}>()

defineEmits<{
  selectNode: [id: string]
}>()
</script>

<template>
  <div class="brutal-box shrink-0 overflow-hidden bg-[#F5F2E8]">
    <div class="flex items-center justify-between border-b-[3px] border-[#0B0B0D] bg-[#1B4DFF] px-4 py-2 font-mono text-xs font-extrabold text-[#F5F2E8]">
      <span>BOM // 当前电路元器件清单</span>
      <span>{{ nodes.length }} PARTS · {{ wireCount }} TRACES</span>
    </div>

    <div class="h-52 overflow-auto">
      <table class="w-full border-collapse text-left font-mono text-xs">
        <thead class="sticky top-0 z-10 bg-[#EDE8D5] shadow-[0_2px_0_#0B0B0D]">
          <tr class="text-[10px] font-extrabold uppercase">
            <th class="px-3 py-2">位号</th>
            <th class="px-3 py-2">元器件</th>
            <th class="px-3 py-2">标签</th>
            <th class="px-3 py-2">参数</th>
            <th class="px-3 py-2">坐标 (X,Y)</th>
            <th class="px-3 py-2">角度</th>
          </tr>
        </thead>
        <tbody>
          <tr v-if="nodes.length === 0">
            <td colspan="6" class="px-3 py-4 text-center font-bold opacity-60">
              暂无已放置元器件
            </td>
          </tr>
          <tr
            v-for="node in nodes"
            :key="node.id"
            class="cursor-pointer border-b border-[#0B0B0D]/20 transition-colors"
            :class="
              selectedNodeId === node.id
                ? 'bg-[#D8FF00] font-extrabold'
                : 'hover:bg-[#FFE100]/45'
            "
            @click="$emit('selectNode', node.id)"
          >
            <td class="px-3 py-2 font-extrabold">{{ node.designator }}</td>
            <td class="px-3 py-2">{{ getCatalogItem(node.kind).zhName }}</td>
            <td class="px-3 py-2">{{ node.label }}</td>
            <td class="px-3 py-2 font-bold text-[#1B4DFF]">
              {{ formatNodeMetric(node, circuitEnergized) }}
            </td>
            <td class="px-3 py-2 tabular-nums">{{ node.x }}, {{ node.y }}</td>
            <td class="px-3 py-2 tabular-nums">{{ node.rotation }}°</td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>
