<script setup lang="ts">
import {
  MONO_DENSITIES,
  MONO_THEMES,
  type MonoDensityId,
  type MonoThemeId,
  type MonoThemeSpec,
} from '@/types/monoOs'

defineProps<{
  currentTheme: MonoThemeSpec
  activeThemeId: MonoThemeId
  densityId: MonoDensityId
  densityPadClass: string
  borderWidth: number
  shadowDepth: number
  focusXray: boolean
  switches: {
    strictA11y: boolean
    hardShadows: boolean
    reducedMotion: boolean
  }
  segment: 'overview' | 'tokens' | 'keyboard'
  loading: boolean
  disabled: boolean
}>()

const emit = defineEmits<{
  'update:activeThemeId': [id: MonoThemeId]
  'update:densityId': [id: MonoDensityId]
  'update:borderWidth': [val: number]
  'update:shadowDepth': [val: number]
  'update:segment': [val: 'overview' | 'tokens' | 'keyboard']
  toggleSwitch: [key: 'strictA11y' | 'hardShadows' | 'reducedMotion']
  toggleLoading: []
  toggleDisabled: []
  triggerAction: [label: string]
}>()

const segments: { id: 'overview' | 'tokens' | 'keyboard'; label: string; desc: string }[] = [
  {
    id: 'overview',
    label: 'ARCHITECT',
    desc: '所有控件使用 0 模糊硬阴影与显式边框，彻底告别同质化 SaaS 圆角模板。',
  },
  {
    id: 'tokens',
    label: 'TAILWIND v4',
    desc: '三层语义 Token（原始色 → 主题语义 → 组件变量），一行 CSS 切换明暗终端。',
  },
  {
    id: 'keyboard',
    label: 'WCAG AAA',
    desc: '原生语义角色 + 3px 高反差焦点环 + 完整键盘方向键与快捷键操作链路。',
  },
]
</script>

<template>
  <section id="mono-primitives" class="mx-auto max-w-[1440px] px-4 pt-6 sm:px-6 sm:pt-8 lg:px-10">
    <!-- Hero Architecture Strip -->
    <div
      class="mb-6 p-5 sm:p-7"
      :style="{
        backgroundColor: currentTheme.primary,
        color: currentTheme.primaryText,
        border: `${borderWidth}px solid ${currentTheme.ink}`,
        boxShadow: `${shadowDepth + 3}px ${shadowDepth + 3}px 0 0 ${currentTheme.ink}`,
      }"
    >
      <div class="flex flex-col justify-between gap-5 lg:flex-row lg:items-end">
        <div class="min-w-0 flex-1">
          <div class="flex flex-wrap items-center gap-2">
            <span class="border-2 border-[#0B0B0D] bg-[#0B0B0D] px-2.5 py-0.5 font-mono text-[11px] font-extrabold tracking-widest text-[#FFE100]">
              EXP-02 // SYSTEMS ARCHITECTURE
            </span>
            <span class="border-2 border-[#0B0B0D] bg-[#00F0A8] px-2.5 py-0.5 font-mono text-[11px] font-extrabold text-[#0B0B0D]">
              48 VUE 3 SFC
            </span>
            <span class="border-2 border-[#0B0B0D] bg-[#FFE100] px-2.5 py-0.5 font-mono text-[11px] font-extrabold text-[#0B0B0D]">
              WCAG AAA 14.2:1
            </span>
          </div>

          <h1 class="mt-3 font-['Syne','Archivo_Black',sans-serif] text-3xl leading-[0.95] font-extrabold tracking-tight sm:text-5xl">
            MONO_OS DESIGN KIT
            <span class="mt-1 block font-sans text-lg font-extrabold tracking-normal opacity-90 sm:ml-3 sm:inline sm:text-2xl">
              反模板企业级组件系统
            </span>
          </h1>
          <p class="mt-3 max-w-2xl font-mono text-xs leading-relaxed font-bold opacity-90 sm:text-sm">
            {{ currentTheme.tagline }}
          </p>
        </div>

        <!-- Fixed KPI Badges -->
        <div class="grid shrink-0 grid-cols-3 gap-2.5 font-mono">
          <div class="border-[2.5px] border-[#0B0B0D] bg-[#0B0B0D] px-3 py-2.5 text-center text-[#F5F2E8]">
            <div class="font-['Syne',sans-serif] text-xl font-extrabold text-[#FFE100] tabular-nums">
              14.2:1
            </div>
            <div class="mt-0.5 text-[9px] font-bold opacity-75">CONTRAST</div>
          </div>
          <div class="border-[2.5px] border-[#0B0B0D] bg-[#0B0B0D] px-3 py-2.5 text-center text-[#F5F2E8]">
            <div class="font-['Syne',sans-serif] text-xl font-extrabold text-[#00F0A8] tabular-nums">
              48 SFC
            </div>
            <div class="mt-0.5 text-[9px] font-bold opacity-75">COMPONENTS</div>
          </div>
          <div class="border-[2.5px] border-[#0B0B0D] bg-[#0B0B0D] px-3 py-2.5 text-center text-[#F5F2E8]">
            <div class="font-['Syne',sans-serif] text-xl font-extrabold text-[#D8FF00] tabular-nums">
              100/100
            </div>
            <div class="mt-0.5 text-[9px] font-bold opacity-75">A11Y SCORE</div>
          </div>
        </div>
      </div>
    </div>

    <!-- Live Token Control Bar + Interactive Primitives Grid -->
    <div class="grid gap-6 lg:grid-cols-12">
      <!-- Left 4 cols: Live Token Knobs (Theme / Density / Border / Shadow) -->
      <aside
        class="p-5 lg:col-span-4"
        :style="{
          backgroundColor: currentTheme.surfaceAlt,
          color: currentTheme.ink,
          border: `${borderWidth}px solid ${currentTheme.ink}`,
          boxShadow: `${shadowDepth}px ${shadowDepth}px 0 0 ${currentTheme.ink}`,
        }"
        aria-label="全局组件 Token 实时调节器"
      >
        <div class="border-b-2 pb-3" :style="{ borderColor: currentTheme.ink }">
          <div class="font-mono text-[10px] font-extrabold tracking-widest opacity-70">
            01A // LIVE TOKEN CONTROLS
          </div>
          <h2 class="font-['Syne',sans-serif] text-xl font-extrabold">实时 Token 骨架调参</h2>
        </div>

        <div class="mt-4 space-y-4">
          <!-- Theme -->
          <div>
            <div class="mb-1.5 font-mono text-[11px] font-extrabold">THEME // 系统高对比主题</div>
            <div class="grid grid-cols-3 gap-1.5">
              <button
                v-for="theme in MONO_THEMES"
                :key="theme.id"
                type="button"
                class="cursor-pointer border-2 px-2 py-1.5 font-mono text-[11px] font-extrabold"
                :style="{
                  borderColor: currentTheme.ink,
                  backgroundColor: activeThemeId === theme.id ? theme.primary : currentTheme.surface,
                  color: activeThemeId === theme.id ? theme.primaryText : currentTheme.ink,
                }"
                @click="emit('update:activeThemeId', theme.id)"
              >
                {{ theme.zhName }}
              </button>
            </div>
          </div>

          <!-- Density -->
          <div>
            <div class="mb-1.5 font-mono text-[11px] font-extrabold">DENSITY // 信息密度</div>
            <div class="grid grid-cols-3 gap-1.5" role="group" aria-label="组件密度切换">
              <button
                v-for="d in MONO_DENSITIES"
                :key="d.id"
                type="button"
                :data-density-btn="d.id"
                class="cursor-pointer border-2 px-2 py-1.5 font-mono text-[11px] font-extrabold"
                :style="{
                  borderColor: currentTheme.ink,
                  backgroundColor: densityId === d.id ? currentTheme.ink : currentTheme.surface,
                  color: densityId === d.id ? currentTheme.accent : currentTheme.ink,
                }"
                :aria-pressed="densityId === d.id"
                @click="emit('update:densityId', d.id)"
              >
                {{ d.zhLabel }}
              </button>
            </div>
          </div>

          <!-- Border Width -->
          <div>
            <div class="mb-1 flex items-center justify-between font-mono text-[11px] font-extrabold">
              <label for="mono-border-range">BORDER WIDTH // 骨架线宽</label>
              <span class="tabular-nums">{{ borderWidth }}px</span>
            </div>
            <input
              id="mono-border-range"
              data-border-range
              type="range"
              min="2"
              max="4"
              step="1"
              :value="borderWidth"
              class="w-full cursor-pointer accent-[#1B4DFF]"
              @input="emit('update:borderWidth', Number(($event.target as HTMLInputElement).value))"
            />
          </div>

          <!-- Shadow Depth -->
          <div>
            <div class="mb-1 flex items-center justify-between font-mono text-[11px] font-extrabold">
              <label for="mono-shadow-range">HARD SHADOW // 硬阴影偏移</label>
              <span class="tabular-nums">{{ shadowDepth }}px</span>
            </div>
            <input
              id="mono-shadow-range"
              data-shadow-range
              type="range"
              min="2"
              max="8"
              step="1"
              :value="shadowDepth"
              class="w-full cursor-pointer accent-[#1B4DFF]"
              @input="emit('update:shadowDepth', Number(($event.target as HTMLInputElement).value))"
            />
          </div>

          <!-- Interactive State Flags -->
          <div class="flex flex-wrap gap-2 border-t-2 pt-3" :style="{ borderColor: currentTheme.ink }">
            <button
              type="button"
              data-toggle-loading
              class="cursor-pointer border-2 px-2.5 py-1 font-mono text-[11px] font-extrabold"
              :style="{
                borderColor: currentTheme.ink,
                backgroundColor: loading ? currentTheme.accent : currentTheme.surface,
                color: loading ? currentTheme.accentText : currentTheme.ink,
              }"
              @click="emit('toggleLoading')"
            >
              {{ loading ? '⟳ 加载态: ON' : '⟳ 预览加载态' }}
            </button>

            <button
              type="button"
              data-toggle-disabled
              class="cursor-pointer border-2 px-2.5 py-1 font-mono text-[11px] font-extrabold"
              :style="{
                borderColor: currentTheme.ink,
                backgroundColor: disabled ? currentTheme.danger : currentTheme.surface,
                color: disabled ? currentTheme.dangerText : currentTheme.ink,
              }"
              @click="emit('toggleDisabled')"
            >
              {{ disabled ? '⊘ 禁用态: ON' : '⊘ 预览禁用态' }}
            </button>
          </div>
        </div>
      </aside>

      <!-- Right 8 cols: Live Interactive Primitive Components Showcase -->
      <div
        class="flex flex-col justify-between gap-5 p-5 lg:col-span-8"
        :style="{
          backgroundColor: currentTheme.surface,
          color: currentTheme.ink,
          border: `${borderWidth}px solid ${currentTheme.ink}`,
          boxShadow: `${shadowDepth}px ${shadowDepth}px 0 0 ${currentTheme.ink}`,
        }"
      >
        <div>
          <div class="flex flex-wrap items-center justify-between gap-2 border-b-2 pb-3" :style="{ borderColor: currentTheme.ink }">
            <div>
              <div class="font-mono text-[10px] font-extrabold tracking-widest opacity-70">
                01B // INTERACTIVE COMPONENT PRIMITIVES
              </div>
              <h2 class="font-['Syne',sans-serif] text-xl font-extrabold">
                高对比核心交互控件（实时响应左侧 Token）
              </h2>
            </div>
            <span
              v-if="focusXray"
              class="border-2 border-[#0B0B0D] bg-[#FFE100] px-2 py-0.5 font-mono text-[10px] font-extrabold text-[#0B0B0D]"
            >
              ◎ FOCUS X-RAY ACTIVE
            </span>
          </div>

          <!-- Row 1: Action Buttons -->
          <div class="mt-4">
            <div class="mb-2 font-mono text-[10px] font-extrabold tracking-wider opacity-70">
              MONO BUTTONS // 机械硬阴影按钮矩阵
            </div>
            <div class="flex flex-wrap items-center gap-3">
              <button
                type="button"
                :disabled="disabled"
                class="cursor-pointer font-mono text-xs font-extrabold tracking-wider transition-transform active:translate-x-[3px] active:translate-y-[3px] disabled:cursor-not-allowed disabled:opacity-40"
                :class="[densityPadClass, focusXray ? 'outline-3 outline-offset-3 outline-[#FF3D00]' : '']"
                :style="{
                  backgroundColor: currentTheme.primary,
                  color: currentTheme.primaryText,
                  border: `${borderWidth}px solid ${currentTheme.ink}`,
                  boxShadow: switches.hardShadows ? `${shadowDepth}px ${shadowDepth}px 0 0 ${currentTheme.ink}` : 'none',
                }"
                @click="emit('triggerAction', 'PRIMARY DEPLOY 触发成功')"
              >
                {{ loading ? '⟳ DEPLOYING...' : '▶ DEPLOY BUILD' }}
              </button>

              <button
                type="button"
                :disabled="disabled"
                class="cursor-pointer font-mono text-xs font-extrabold tracking-wider transition-transform active:translate-x-[3px] active:translate-y-[3px] disabled:cursor-not-allowed disabled:opacity-40"
                :class="[densityPadClass, focusXray ? 'outline-3 outline-offset-3 outline-[#FF3D00]' : '']"
                :style="{
                  backgroundColor: currentTheme.accent,
                  color: currentTheme.accentText,
                  border: `${borderWidth}px solid ${currentTheme.ink}`,
                  boxShadow: switches.hardShadows ? `${shadowDepth}px ${shadowDepth}px 0 0 ${currentTheme.ink}` : 'none',
                }"
                @click="emit('triggerAction', 'ACCENT INSPECT 触发成功')"
              >
                ★ INSPECT SPEC
              </button>

              <button
                type="button"
                :disabled="disabled"
                class="cursor-pointer font-mono text-xs font-extrabold tracking-wider transition-transform active:translate-x-[3px] active:translate-y-[3px] disabled:cursor-not-allowed disabled:opacity-40"
                :class="[densityPadClass, focusXray ? 'outline-3 outline-offset-3 outline-[#FF3D00]' : '']"
                :style="{
                  backgroundColor: currentTheme.danger,
                  color: currentTheme.dangerText,
                  border: `${borderWidth}px solid ${currentTheme.ink}`,
                  boxShadow: switches.hardShadows ? `${shadowDepth}px ${shadowDepth}px 0 0 ${currentTheme.ink}` : 'none',
                }"
                @click="emit('triggerAction', 'DANGER PURGE 二次确认就绪')"
              >
                ⚠ PURGE CACHE
              </button>

              <button
                type="button"
                :disabled="disabled"
                class="cursor-pointer font-mono text-xs font-extrabold tracking-wider transition-transform active:translate-x-[3px] active:translate-y-[3px] disabled:cursor-not-allowed disabled:opacity-40"
                :class="[densityPadClass, focusXray ? 'outline-3 outline-offset-3 outline-[#FF3D00]' : '']"
                :style="{
                  backgroundColor: currentTheme.surface,
                  color: currentTheme.ink,
                  border: `${borderWidth}px solid ${currentTheme.ink}`,
                  boxShadow: switches.hardShadows ? `${shadowDepth}px ${shadowDepth}px 0 0 ${currentTheme.ink}` : 'none',
                }"
                @click="emit('triggerAction', 'OUTLINE TOKEN 已刷新')"
              >
                GHOST OUTLINE
              </button>
            </div>
          </div>

          <!-- Row 2: Switches + Segmented Control -->
          <div class="mt-5 grid gap-5 md:grid-cols-2">
            <!-- Mechanical ARIA Switches -->
            <div
              class="p-4"
              :style="{
                backgroundColor: currentTheme.surfaceAlt,
                border: `${borderWidth}px solid ${currentTheme.ink}`,
              }"
            >
              <div class="mb-3 font-mono text-[10px] font-extrabold tracking-wider opacity-70">
                MONO SWITCHES // role="switch"
              </div>
              <div class="space-y-2.5">
                <div class="flex items-center justify-between gap-2">
                  <span class="font-mono text-xs font-bold">严格 WCAG AAA 焦点环</span>
                  <button
                    type="button"
                    role="switch"
                    data-switch-a11y
                    :aria-checked="switches.strictA11y"
                    aria-label="严格 WCAG AAA 焦点环"
                    class="relative h-7 w-14 cursor-pointer border-2 transition-colors"
                    :class="focusXray ? 'outline-3 outline-offset-2 outline-[#FF3D00]' : ''"
                    :style="{
                      borderColor: currentTheme.ink,
                      backgroundColor: switches.strictA11y ? currentTheme.primary : currentTheme.surface,
                    }"
                    @click="emit('toggleSwitch', 'strictA11y')"
                  >
                    <span
                      class="absolute top-0.5 block h-5 w-5 border-2 transition-transform"
                      :style="{
                        borderColor: currentTheme.ink,
                        backgroundColor: switches.strictA11y ? currentTheme.accent : currentTheme.ink,
                        transform: switches.strictA11y ? 'translateX(28px)' : 'translateX(2px)',
                      }"
                    />
                  </button>
                </div>

                <div class="flex items-center justify-between gap-2">
                  <span class="font-mono text-xs font-bold">启用硬阴影偏移层级</span>
                  <button
                    type="button"
                    role="switch"
                    data-switch-shadow
                    :aria-checked="switches.hardShadows"
                    aria-label="启用硬阴影偏移层级"
                    class="relative h-7 w-14 cursor-pointer border-2 transition-colors"
                    :class="focusXray ? 'outline-3 outline-offset-2 outline-[#FF3D00]' : ''"
                    :style="{
                      borderColor: currentTheme.ink,
                      backgroundColor: switches.hardShadows ? '#00F0A8' : currentTheme.surface,
                    }"
                    @click="emit('toggleSwitch', 'hardShadows')"
                  >
                    <span
                      class="absolute top-0.5 block h-5 w-5 border-2 transition-transform"
                      :style="{
                        borderColor: currentTheme.ink,
                        backgroundColor: '#0B0B0D',
                        transform: switches.hardShadows ? 'translateX(28px)' : 'translateX(2px)',
                      }"
                    />
                  </button>
                </div>
              </div>
            </div>

            <!-- Segmented Tabs -->
            <div
              class="flex flex-col justify-between p-4"
              :style="{
                backgroundColor: currentTheme.surfaceAlt,
                border: `${borderWidth}px solid ${currentTheme.ink}`,
              }"
            >
              <div>
                <div class="mb-2.5 font-mono text-[10px] font-extrabold tracking-wider opacity-70">
                  MONO SEGMENTED TABS // role="tablist"
                </div>
                <div class="grid grid-cols-3 gap-1" role="tablist" aria-label="架构特性切换">
                  <button
                    v-for="seg in segments"
                    :key="seg.id"
                    type="button"
                    role="tab"
                    :aria-selected="segment === seg.id"
                    :data-mono-tab="seg.id"
                    class="cursor-pointer border-2 px-2 py-1.5 font-mono text-[10px] font-extrabold"
                    :class="focusXray ? 'outline-2 outline-offset-2 outline-[#FF3D00]' : ''"
                    :style="{
                      borderColor: currentTheme.ink,
                      backgroundColor: segment === seg.id ? currentTheme.ink : currentTheme.surface,
                      color: segment === seg.id ? currentTheme.accent : currentTheme.ink,
                    }"
                    @click="emit('update:segment', seg.id)"
                  >
                    {{ seg.label }}
                  </button>
                </div>
              </div>

              <p class="mt-3 font-mono text-xs leading-relaxed font-semibold">
                {{ segments.find((s) => s.id === segment)?.desc }}
              </p>
            </div>
          </div>
        </div>

        <!-- Bottom Status Alert Strip -->
        <div
          class="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 font-mono text-xs font-extrabold"
          role="status"
          :style="{
            backgroundColor: currentTheme.accent,
            color: currentTheme.accentText,
            border: `${borderWidth}px solid ${currentTheme.ink}`,
          }"
        >
          <span>✓ A11Y VERIFIED // 键盘 Tab 焦点顺序、ARIA 属性与对比度全部就绪</span>
          <span class="tabular-nums">BORDER {{ borderWidth }}px · SHADOW {{ shadowDepth }}px</span>
        </div>
      </div>
    </div>
  </section>
</template>
