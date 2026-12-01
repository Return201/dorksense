<script setup lang="ts">
import { computed } from 'vue'
import type { NodeSortKey } from '@/composables/useMonoOsStudio'
import type { MonoNodeRow, MonoThemeSpec } from '@/types/monoOs'

const props = defineProps<{
  currentTheme: MonoThemeSpec
  borderWidth: number
  shadowDepth: number
  cellPad: string
  rows: MonoNodeRow[]
  query: string
  statusFilter: 'ALL' | MonoNodeRow['status']
  sortKey: NodeSortKey
  sortDir: 'asc' | 'desc'
  selectedIds: string[]
}>()

const emit = defineEmits<{
  'update:query': [val: string]
  'update:statusFilter': [val: 'ALL' | MonoNodeRow['status']]
  toggleSort: [key: NodeSortKey]
  toggleSelect: [id: string]
  toggleSelectAll: []
  healSelected: []
  resetNodes: []
}>()

const allVisibleSelected = computed(
  () => props.rows.length > 0 && props.rows.every((r) => props.selectedIds.includes(r.id)),
)

const statusOptions: ('ALL' | MonoNodeRow['status'])[] = ['ALL', 'ONLINE', 'DEGRADED', 'SYNCING']

function statusBadgeStyle(status: MonoNodeRow['status']) {
  if (status === 'ONLINE') return { backgroundColor: '#00F0A8', color: '#0B0B0D' }
  if (status === 'DEGRADED') return { backgroundColor: '#FF3D00', color: '#F5F2E8' }
  return { backgroundColor: '#FFE100', color: '#0B0B0D' }
}
</script>

<template>
  <section id="mono-table" class="mx-auto max-w-[1440px] px-4 py-10 sm:px-6 lg:px-10">
    <div
      class="overflow-hidden"
      :style="{
        backgroundColor: currentTheme.surface,
        color: currentTheme.ink,
        border: `${borderWidth}px solid ${currentTheme.ink}`,
        boxShadow: `${shadowDepth + 2}px ${shadowDepth + 2}px 0 0 ${currentTheme.ink}`,
      }"
    >
      <!-- Table Top Toolbar -->
      <div
        class="flex flex-col justify-between gap-4 border-b-[3px] p-4 sm:p-5 lg:flex-row lg:items-center"
        :style="{
          borderColor: currentTheme.ink,
          backgroundColor: currentTheme.surfaceAlt,
        }"
      >
        <div>
          <div class="font-mono text-[10px] font-extrabold tracking-widest opacity-70">
            02 // DATA-DENSE ENTERPRISE GRID (MonoDataGrid.vue)
          </div>
          <h2 class="font-['Syne',sans-serif] text-2xl font-extrabold">
            数据密集型集群遥测表格
          </h2>
        </div>

        <div class="flex flex-wrap items-center gap-2.5">
          <input
            data-table-search
            :value="query"
            type="search"
            placeholder="搜索节点 / 集群 / 区域..."
            aria-label="搜索节点数据表格"
            class="w-48 border-2 px-3 py-1.5 font-mono text-xs font-bold outline-none sm:w-56"
            :style="{
              borderColor: currentTheme.ink,
              backgroundColor: currentTheme.surface,
              color: currentTheme.ink,
            }"
            @input="emit('update:query', ($event.target as HTMLInputElement).value)"
          />

          <div class="flex flex-wrap gap-1" role="group" aria-label="按节点状态筛选">
            <button
              v-for="st in statusOptions"
              :key="st"
              type="button"
              :data-status-filter="st"
              class="cursor-pointer border-2 px-2.5 py-1.5 font-mono text-[10px] font-extrabold"
              :style="{
                borderColor: currentTheme.ink,
                backgroundColor: statusFilter === st ? currentTheme.ink : currentTheme.surface,
                color: statusFilter === st ? currentTheme.accent : currentTheme.ink,
              }"
              :aria-pressed="statusFilter === st"
              @click="emit('update:statusFilter', st)"
            >
              {{ st }}
            </button>
          </div>
        </div>
      </div>

      <!-- Bulk Action Bar -->
      <div
        class="flex flex-wrap items-center justify-between gap-3 border-b-2 px-4 py-2.5 font-mono text-xs font-extrabold sm:px-5"
        :style="{
          borderColor: currentTheme.ink,
          backgroundColor: selectedIds.length > 0 ? currentTheme.primary : currentTheme.surface,
          color: selectedIds.length > 0 ? currentTheme.primaryText : currentTheme.ink,
        }"
      >
        <span class="tabular-nums">
          已选择 {{ selectedIds.length }} / {{ rows.length }} 个硬件节点
        </span>

        <div class="flex flex-wrap items-center gap-2">
          <button
            type="button"
            data-heal-nodes
            :disabled="selectedIds.length === 0"
            class="cursor-pointer border-2 border-[#0B0B0D] bg-[#00F0A8] px-3 py-1 text-[11px] font-extrabold text-[#0B0B0D] disabled:cursor-not-allowed disabled:opacity-40"
            @click="emit('healSelected')"
          >
            ⚡ 批量恢复所选节点
          </button>
          <button
            type="button"
            class="cursor-pointer border-2 border-[#0B0B0D] bg-[#F5F2E8] px-3 py-1 text-[11px] font-extrabold text-[#0B0B0D]"
            @click="emit('resetNodes')"
          >
            重置数据
          </button>
        </div>
      </div>

      <!-- Responsive High-Contrast Data Table -->
      <div class="overflow-x-auto">
        <table class="w-full border-collapse text-left font-mono text-xs">
          <thead>
            <tr
              class="border-b-[3px] text-[11px] font-extrabold tracking-wider"
              :style="{
                borderColor: currentTheme.ink,
                backgroundColor: currentTheme.ink,
                color: currentTheme.accent,
              }"
            >
              <th class="w-12 text-center" :class="cellPad">
                <input
                  type="checkbox"
                  aria-label="全选当前节点"
                  :checked="allVisibleSelected"
                  class="h-4 w-4 cursor-pointer accent-[#FFE100]"
                  @change="emit('toggleSelectAll')"
                />
              </th>
              <th :class="cellPad">
                <button
                  type="button"
                  data-sort-id
                  class="cursor-pointer font-extrabold hover:underline"
                  @click="emit('toggleSort', 'id')"
                >
                  NODE ID {{ sortKey === 'id' ? (sortDir === 'asc' ? '↑' : '↓') : '' }}
                </button>
              </th>
              <th :class="cellPad">CLUSTER</th>
              <th :class="cellPad">REGION</th>
              <th :class="cellPad">
                <button
                  type="button"
                  data-sort-latency
                  class="cursor-pointer font-extrabold hover:underline"
                  @click="emit('toggleSort', 'latencyMs')"
                >
                  LATENCY {{ sortKey === 'latencyMs' ? (sortDir === 'asc' ? '↑' : '↓') : '' }}
                </button>
              </th>
              <th :class="cellPad">
                <button
                  type="button"
                  data-sort-cpu
                  class="cursor-pointer font-extrabold hover:underline"
                  @click="emit('toggleSort', 'cpuPct')"
                >
                  CPU LOAD {{ sortKey === 'cpuPct' ? (sortDir === 'asc' ? '↑' : '↓') : '' }}
                </button>
              </th>
              <th :class="cellPad">UPTIME</th>
              <th :class="cellPad">STATUS</th>
            </tr>
          </thead>

          <tbody>
            <tr
              v-for="row in rows"
              :key="row.id"
              :data-node-row="row.id"
              class="border-b-2 transition-colors"
              :style="{
                borderColor: currentTheme.ink,
                backgroundColor: selectedIds.includes(row.id) ? currentTheme.surfaceAlt : 'transparent',
              }"
            >
              <td class="text-center" :class="cellPad">
                <input
                  type="checkbox"
                  :aria-label="`选择节点 ${row.id}`"
                  :checked="selectedIds.includes(row.id)"
                  class="h-4 w-4 cursor-pointer accent-[#1B4DFF]"
                  @change="emit('toggleSelect', row.id)"
                />
              </td>
              <td class="font-extrabold" :class="cellPad">{{ row.id }}</td>
              <td :class="cellPad">{{ row.cluster }}</td>
              <td :class="cellPad">{{ row.region }}</td>
              <td class="font-extrabold tabular-nums" :class="cellPad">
                {{ row.latencyMs.toFixed(1) }} ms
              </td>
              <td :class="cellPad">
                <div class="flex items-center gap-2">
                  <div class="h-3 w-20 border-2 border-current bg-transparent">
                    <div
                      class="h-full"
                      :style="{
                        width: `${row.cpuPct}%`,
                        backgroundColor: row.cpuPct >= 80 ? '#FF3D00' : '#1B4DFF',
                      }"
                    />
                  </div>
                  <span class="font-bold tabular-nums">{{ row.cpuPct }}%</span>
                </div>
              </td>
              <td class="tabular-nums" :class="cellPad">{{ row.uptime }}</td>
              <td :class="cellPad">
                <span
                  class="inline-block border-2 border-[#0B0B0D] px-2 py-0.5 text-[10px] font-extrabold"
                  :style="statusBadgeStyle(row.status)"
                >
                  {{ row.status }}
                </span>
              </td>
            </tr>

            <tr v-if="rows.length === 0">
              <td colspan="8" class="px-6 py-8 text-center font-mono text-xs font-extrabold opacity-75">
                未匹配到符合筛选条件的硬件节点，请调整关键词或状态过滤器。
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  </section>
</template>
