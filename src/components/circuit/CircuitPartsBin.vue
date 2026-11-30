<script setup lang="ts">
import { computed, ref } from 'vue'
import ComponentSymbol from './ComponentSymbol.vue'
import { COMPONENT_CATALOG, type ComponentCategory, type ComponentKind } from '@/types/circuit'

defineEmits<{
  addComponent: [kind: ComponentKind]
}>()

const activeCategory = ref<'ALL' | ComponentCategory>('ALL')

const categories: { key: 'ALL' | ComponentCategory; label: string }[] = [
  { key: 'ALL', label: 'ALL' },
  { key: 'POWER', label: '电源' },
  { key: 'PASSIVE', label: '无源' },
  { key: 'ACTIVE', label: '有源' },
  { key: 'LOGIC', label: '逻辑' },
]

const filteredCatalog = computed(() =>
  activeCategory.value === 'ALL'
    ? COMPONENT_CATALOG
    : COMPONENT_CATALOG.filter((item) => item.category === activeCategory.value),
)
</script>

<template>
  <section
    class="brutal-box flex max-h-[540px] flex-col overflow-hidden bg-[#F5F2E8] xl:h-full xl:max-h-none xl:min-h-0"
    aria-label="电子元器件库"
  >
    <!-- Fixed Header -->
    <div class="flex shrink-0 items-center justify-between border-b-[3px] border-[#0B0B0D] bg-[#FF3D00] px-4 py-2.5 font-mono text-xs font-extrabold tracking-wider text-[#F5F2E8]">
      <span>PARTS BIN // 元器件库</span>
      <span class="bg-[#0B0B0D] px-2 py-0.5 text-[#D8FF00]">{{ filteredCatalog.length }}</span>
    </div>

    <!-- Fixed Category Filter Bar -->
    <div class="flex shrink-0 flex-wrap gap-1.5 border-b-2 border-[#0B0B0D] bg-[#EDE8D5] p-3">
      <button
        v-for="cat in categories"
        :key="cat.key"
        type="button"
        class="cursor-pointer border-2 border-[#0B0B0D] px-2.5 py-1 font-mono text-[10px] font-extrabold"
        :class="
          activeCategory === cat.key
            ? 'bg-[#0B0B0D] text-[#D8FF00]'
            : 'bg-white text-[#0B0B0D] hover:bg-[#FFE100]'
        "
        @click="activeCategory = cat.key"
      >
        {{ cat.label }}
      </button>
    </div>

    <!-- Internally Scrollable Parts List -->
    <div class="min-h-0 flex-1 overflow-y-auto p-3">
      <div class="grid grid-cols-1 gap-2.5 sm:grid-cols-2 xl:grid-cols-1">
        <button
          v-for="item in filteredCatalog"
          :key="item.kind"
          type="button"
          class="brutal-btn group flex cursor-pointer items-center gap-3 bg-white p-2.5 text-left hover:bg-[#FFFBE6]"
          @click="$emit('addComponent', item.kind)"
        >
          <div
            class="flex h-12 w-16 shrink-0 items-center justify-center border-2 border-[#0B0B0D] p-1"
            :style="{ backgroundColor: item.accentBg }"
          >
            <ComponentSymbol
              :node="{
                id: item.kind,
                kind: item.kind,
                designator: item.prefix,
                label: item.name,
                x: 0,
                y: 0,
                rotation: 0,
                ...item.defaultParams,
              }"
              :energized="true"
            />
          </div>
          <div class="min-w-0 flex-1">
            <div class="flex items-center justify-between gap-1">
              <span class="truncate font-mono text-xs font-extrabold text-[#0B0B0D]">
                {{ item.name }}
              </span>
              <span class="border border-[#0B0B0D] bg-[#D8FF00] px-1.5 py-0.5 font-mono text-[9px] font-extrabold text-[#0B0B0D]">
                + ADD
              </span>
            </div>
            <div class="mt-0.5 font-mono text-[10px] font-bold text-[#1B4DFF]">
              {{ item.zhName }}
            </div>
            <p class="mt-0.5 truncate text-[11px] text-[#0B0B0D]/70">
              {{ item.description }}
            </p>
          </div>
        </button>
      </div>
    </div>
  </section>
</template>
