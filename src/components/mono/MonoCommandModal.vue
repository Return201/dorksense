<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { MONO_COMPONENT_CATALOG, MONO_THEMES, type MonoThemeId } from '@/types/monoOs'

interface CommandAction {
  id: string
  group: string
  label: string
  hint: string
  run: () => void
}

const props = defineProps<{
  open: boolean
}>()

const emit = defineEmits<{
  close: []
  selectTheme: [id: MonoThemeId]
  toggleFocusXray: []
  inspectComponent: [id: string]
}>()

const query = ref('')
const activeIdx = ref(0)

const allActions = computed<CommandAction[]>(() => {
  const themeActions: CommandAction[] = MONO_THEMES.map((t) => ({
    id: `theme-${t.id}`,
    group: 'THEME',
    label: `切换主题：${t.name} (${t.zhName})`,
    hint: 'TOKEN',
    run: () => emit('selectTheme', t.id),
  }))

  const toolActions: CommandAction[] = [
    {
      id: 'toggle-xray',
      group: 'A11Y',
      label: '切换 WCAG 键盘焦点环审计模式 (Focus X-Ray)',
      hint: 'A11Y',
      run: () => emit('toggleFocusXray'),
    },
  ]

  const compActions: CommandAction[] = MONO_COMPONENT_CATALOG.slice(0, 12).map((c) => ({
    id: `comp-${c.id}`,
    group: 'SFC',
    label: `检视组件：${c.name}.vue — ${c.zhName}`,
    hint: c.category,
    run: () => emit('inspectComponent', c.id),
  }))

  return [...themeActions, ...toolActions, ...compActions]
})

const filteredActions = computed(() => {
  const q = query.value.trim().toLowerCase()
  if (!q) return allActions.value
  return allActions.value.filter(
    (a) =>
      a.label.toLowerCase().includes(q) ||
      a.group.toLowerCase().includes(q) ||
      a.hint.toLowerCase().includes(q),
  )
})

watch(
  () => props.open,
  (isOpen) => {
    if (isOpen) {
      query.value = ''
      activeIdx.value = 0
    }
  },
)

function executeAction(action: CommandAction) {
  action.run()
  emit('close')
}

function onInputKeyDown(e: KeyboardEvent) {
  const len = filteredActions.value.length
  if (len === 0) return
  if (e.key === 'ArrowDown') {
    e.preventDefault()
    activeIdx.value = (activeIdx.value + 1) % len
  } else if (e.key === 'ArrowUp') {
    e.preventDefault()
    activeIdx.value = (activeIdx.value - 1 + len) % len
  } else if (e.key === 'Enter') {
    e.preventDefault()
    const target = filteredActions.value[activeIdx.value]
    if (target) executeAction(target)
  }
}
</script>

<template>
  <Teleport to="body">
    <div
      v-if="open"
      class="fixed inset-0 z-[140] flex items-start justify-center bg-[#0B0B0D]/75 p-4 pt-20 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label="MONO_OS 全局键盘指令面板"
      @click.self="emit('close')"
    >
      <div class="brutal-box-lg w-full max-w-xl overflow-hidden bg-[#F5F2E8] text-[#0B0B0D]">
        <div class="flex items-center justify-between border-b-[3px] border-[#0B0B0D] bg-[#1B4DFF] px-4 py-3 text-[#F5F2E8]">
          <span class="font-mono text-xs font-extrabold tracking-widest">
            MONO COMMAND PALETTE // ↑ ↓ ENTER ESC
          </span>
          <button
            type="button"
            data-close-command
            class="cursor-pointer border-2 border-[#0B0B0D] bg-[#FFE100] px-2.5 py-0.5 font-mono text-[11px] font-extrabold text-[#0B0B0D]"
            @click="emit('close')"
          >
            ESC
          </button>
        </div>

        <div class="border-b-[3px] border-[#0B0B0D] p-3">
          <input
            v-model="query"
            data-command-input
            type="text"
            placeholder="输入命令、主题或组件名..."
            aria-label="搜索指令"
            class="w-full border-2 border-[#0B0B0D] bg-[#EDE8D5] px-3 py-2 font-mono text-sm font-bold text-[#0B0B0D] outline-none focus:bg-[#D8FF00]/30"
            @keydown="onInputKeyDown"
          />
        </div>

        <div class="max-h-72 overflow-y-auto p-2" role="listbox" aria-label="可执行指令列表">
          <button
            v-for="(action, idx) in filteredActions"
            :key="action.id"
            type="button"
            role="option"
            :aria-selected="idx === activeIdx"
            :data-command-option="action.id"
            class="flex w-full cursor-pointer items-center justify-between gap-2 border-2 px-3 py-2 text-left font-mono text-xs font-bold"
            :class="
              idx === activeIdx
                ? 'border-[#0B0B0D] bg-[#0B0B0D] text-[#FFE100]'
                : 'border-transparent text-[#0B0B0D] hover:border-[#0B0B0D] hover:bg-[#FFE100]'
            "
            @click="executeAction(action)"
          >
            <span class="truncate">{{ action.label }}</span>
            <span class="shrink-0 border border-current px-1.5 py-0.5 text-[10px] font-extrabold">
              {{ action.hint }}
            </span>
          </button>

          <div
            v-if="filteredActions.length === 0"
            class="p-6 text-center font-mono text-xs font-bold opacity-65"
          >
            未找到匹配指令
          </div>
        </div>
      </div>
    </div>
  </Teleport>
</template>
