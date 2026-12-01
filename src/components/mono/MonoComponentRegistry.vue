<script setup lang="ts">
import { onUnmounted, ref } from 'vue'
import type {
  MonoComponentCategory,
  MonoComponentEntry,
  MonoThemeSpec,
} from '@/types/monoOs'

const props = defineProps<{
  currentTheme: MonoThemeSpec
  borderWidth: number
  shadowDepth: number
  components: MonoComponentEntry[]
  totalCount: number
  query: string
  category: MonoComponentCategory
  inspected: MonoComponentEntry
}>()

const emit = defineEmits<{
  'update:query': [val: string]
  'update:category': [cat: MonoComponentCategory]
  selectComponent: [id: string]
}>()

const categories: { id: MonoComponentCategory; label: string }[] = [
  { id: 'ALL', label: 'ALL [48]' },
  { id: 'INPUTS', label: 'INPUTS [12]' },
  { id: 'DATA', label: 'DATA [12]' },
  { id: 'FEEDBACK', label: 'FEEDBACK [08]' },
  { id: 'NAVIGATION', label: 'NAV [08]' },
  { id: 'OVERLAY', label: 'OVERLAY [08]' },
]

const copiedSnippet = ref(false)
let copyTimer: ReturnType<typeof setTimeout> | null = null

async function copySnippet() {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(props.inspected.codeSnippet)
    }
    copiedSnippet.value = true
    if (copyTimer) clearTimeout(copyTimer)
    copyTimer = setTimeout(() => {
      copiedSnippet.value = false
    }, 1600)
  } catch {
    copiedSnippet.value = false
  }
}

onUnmounted(() => {
  if (copyTimer) clearTimeout(copyTimer)
})
</script>

<template>
  <section id="mono-registry" class="mx-auto max-w-[1440px] px-4 py-10 sm:px-6 lg:px-10">
    <!-- Section Header -->
    <div class="mb-6 flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
      <div>
        <span
          class="inline-block border-2 border-[#0B0B0D] bg-[#FFE100] px-3 py-1 font-mono text-xs font-extrabold tracking-widest text-[#0B0B0D]"
        >
          04 // COMPLETE {{ totalCount }} VUE 3 SFC REGISTRY
        </span>
        <h2 class="mt-3 font-['Syne','Archivo_Black',sans-serif] text-3xl leading-[0.95] font-extrabold tracking-tight sm:text-5xl">
          48 个无障碍组件全景目录
        </h2>
      </div>

      <input
        data-registry-search
        :value="query"
        type="search"
        placeholder="搜索组件名 / 中文 / ARIA role..."
        aria-label="搜索 48 个 MONO_OS 组件"
        class="w-full border-[3px] px-3.5 py-2 font-mono text-xs font-bold outline-none sm:w-72"
        :style="{
          borderColor: currentTheme.ink,
          backgroundColor: currentTheme.surface,
          color: currentTheme.ink,
        }"
        @input="emit('update:query', ($event.target as HTMLInputElement).value)"
      />
    </div>

    <!-- Category Filter Pills -->
    <div class="mb-5 flex flex-wrap gap-2" role="group" aria-label="按组件类别筛选">
      <button
        v-for="cat in categories"
        :key="cat.id"
        type="button"
        :data-registry-cat="cat.id"
        class="cursor-pointer border-2 px-3 py-1.5 font-mono text-xs font-extrabold"
        :style="{
          borderColor: currentTheme.ink,
          backgroundColor: category === cat.id ? currentTheme.primary : currentTheme.surfaceAlt,
          color: category === cat.id ? currentTheme.primaryText : currentTheme.ink,
        }"
        :aria-pressed="category === cat.id"
        @click="emit('update:category', cat.id)"
      >
        {{ cat.label }}
      </button>
    </div>

    <!-- 12-Col Split: 48-Component Grid (8 cols) + Live SFC Inspector (4 cols) -->
    <div class="grid gap-6 lg:grid-cols-12">
      <div class="lg:col-span-8">
        <div class="grid max-h-[540px] gap-2.5 overflow-y-auto pr-1 sm:grid-cols-2 xl:grid-cols-3">
          <button
            v-for="comp in components"
            :key="comp.id"
            type="button"
            :data-registry-item="comp.name"
            class="flex cursor-pointer flex-col justify-between border-2 p-3 text-left transition-transform hover:-translate-y-0.5"
            :style="{
              borderColor: currentTheme.ink,
              backgroundColor:
                inspected.id === comp.id ? currentTheme.ink : currentTheme.surface,
              color: inspected.id === comp.id ? currentTheme.accent : currentTheme.ink,
            }"
            :aria-pressed="inspected.id === comp.id"
            @click="emit('selectComponent', comp.id)"
          >
            <div class="flex items-center justify-between gap-2 font-mono text-[10px] font-bold opacity-75">
              <span>{{ comp.id.toUpperCase() }}</span>
              <span>{{ comp.category }}</span>
            </div>
            <div class="mt-1.5 font-mono text-sm font-extrabold">{{ comp.name }}</div>
            <div class="mt-0.5 text-xs font-semibold opacity-85">{{ comp.zhName }}</div>
            <div class="mt-2 flex items-center justify-between font-mono text-[10px] opacity-75">
              <span>role="{{ comp.a11yRole }}"</span>
              <span>{{ comp.keys.join(' / ') }}</span>
            </div>
          </button>
        </div>
      </div>

      <!-- Right 4 cols: Selected SFC Inspector -->
      <aside
        data-sfc-inspector
        class="flex flex-col justify-between p-5 lg:col-span-4"
        :style="{
          backgroundColor: currentTheme.surfaceAlt,
          color: currentTheme.ink,
          border: `${borderWidth}px solid ${currentTheme.ink}`,
          boxShadow: `${shadowDepth}px ${shadowDepth}px 0 0 ${currentTheme.ink}`,
        }"
        aria-label="组件代码与无障碍规范检视面板"
      >
        <div>
          <div class="flex items-center justify-between border-b-2 pb-3" :style="{ borderColor: currentTheme.ink }">
            <span class="font-mono text-[10px] font-extrabold tracking-widest opacity-70">
              SFC INSPECTOR // {{ inspected.id.toUpperCase() }}
            </span>
            <span class="border-2 border-[#0B0B0D] bg-[#00F0A8] px-2 py-0.5 font-mono text-[10px] font-extrabold text-[#0B0B0D]">
              AAA READY
            </span>
          </div>

          <h3 class="mt-3 font-mono text-xl font-extrabold">{{ inspected.name }}.vue</h3>
          <p class="mt-1 text-sm font-bold opacity-80">{{ inspected.zhName }}</p>

          <div class="mt-4 space-y-2 border-2 p-3 font-mono text-xs" :style="{ borderColor: currentTheme.ink, backgroundColor: currentTheme.surface }">
            <div class="flex justify-between">
              <span class="opacity-70">CATEGORY</span>
              <span class="font-extrabold">{{ inspected.category }}</span>
            </div>
            <div class="flex justify-between">
              <span class="opacity-70">ARIA ROLE</span>
              <span class="font-extrabold">{{ inspected.a11yRole }}</span>
            </div>
            <div class="flex items-center justify-between gap-2">
              <span class="opacity-70">KEYBOARD</span>
              <div class="flex flex-wrap justify-end gap-1">
                <kbd
                  v-for="k in inspected.keys"
                  :key="k"
                  class="border border-current px-1.5 py-0.5 text-[10px] font-extrabold"
                >
                  {{ k }}
                </kbd>
              </div>
            </div>
          </div>

          <div class="mt-4">
            <div class="mb-1.5 flex items-center justify-between font-mono text-[10px] font-extrabold">
              <span>VUE 3 USAGE SNIPPET</span>
              <button
                type="button"
                class="cursor-pointer underline underline-offset-2"
                @click="copySnippet"
              >
                {{ copiedSnippet ? '✓ 已复制' : '复制代码' }}
              </button>
            </div>
            <pre
              class="overflow-x-auto border-2 border-[#0B0B0D] bg-[#0B0B0D] p-3 font-mono text-[11px] leading-relaxed text-[#D8FF00]"
            >{{ inspected.codeSnippet }}</pre>
          </div>
        </div>
      </aside>
    </div>
  </section>
</template>
