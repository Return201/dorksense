<script setup lang="ts">
import { RouterLink } from 'vue-router'
import { MONO_THEMES, type MonoThemeId, type MonoThemeSpec } from '@/types/monoOs'

defineProps<{
  currentTheme: MonoThemeSpec
  activeThemeId: MonoThemeId
  focusXray: boolean
}>()

defineEmits<{
  selectTheme: [id: MonoThemeId]
  toggleFocusXray: []
  openCommand: []
}>()

const anchors = [
  { label: '01 KIT', zh: '控件工坊', href: '#mono-primitives' },
  { label: '02 GRID', zh: '数据密集表', href: '#mono-table' },
  { label: '03 TOKENS', zh: 'WCAG 审计', href: '#mono-tokens' },
  { label: '04 48 SFC', zh: '组件目录', href: '#mono-registry' },
]
</script>

<template>
  <header
    class="sticky top-0 z-50 border-b-[3px] backdrop-blur-xs transition-colors duration-200"
    :style="{
      backgroundColor: currentTheme.surface,
      borderColor: currentTheme.ink,
      color: currentTheme.ink,
    }"
  >
    <div
      class="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-3 px-4 py-2.5 sm:px-6 lg:px-10"
    >
      <!-- Back Home + Module Stamp -->
      <div class="flex flex-wrap items-center gap-2.5">
        <RouterLink
          to="/"
          class="brutal-btn inline-flex items-center gap-1.5 bg-[#1B4DFF] px-3 py-1.5 font-['Syne',sans-serif] text-sm font-extrabold text-[#F5F2E8] sm:text-base"
        >
          <span>← dorksense</span>
        </RouterLink>

        <span
          class="border-2 px-2.5 py-1 font-mono text-[11px] font-extrabold tracking-widest sm:text-xs"
          :style="{
            borderColor: currentTheme.ink,
            backgroundColor: currentTheme.ink,
            color: currentTheme.accent,
          }"
        >
          MONO_OS // 反模板企业级组件系统
        </span>
      </div>

      <!-- Anchor Navigation -->
      <nav aria-label="组件系统导航" class="hidden items-center gap-1.5 xl:flex">
        <a
          v-for="item in anchors"
          :key="item.href"
          :href="item.href"
          class="border-2 border-transparent px-2.5 py-1 font-mono text-xs font-bold tracking-wider transition-all hover:border-current"
        >
          <span>{{ item.label }}</span>
          <span class="ml-1 text-[10px] opacity-70">{{ item.zh }}</span>
        </a>
      </nav>

      <!-- Live Theme + Focus X-Ray + Command Palette -->
      <div class="flex flex-wrap items-center gap-2">
        <div class="hidden items-center gap-1 sm:flex" role="group" aria-label="切换系统主题">
          <button
            v-for="theme in MONO_THEMES"
            :key="theme.id"
            type="button"
            :data-mono-theme="theme.id"
            class="cursor-pointer border-2 px-2 py-1 font-mono text-[10px] font-extrabold transition-colors"
            :style="{
              borderColor: currentTheme.ink,
              backgroundColor: activeThemeId === theme.id ? theme.primary : currentTheme.surfaceAlt,
              color: activeThemeId === theme.id ? theme.primaryText : currentTheme.ink,
            }"
            :aria-pressed="activeThemeId === theme.id"
            @click="$emit('selectTheme', theme.id)"
          >
            {{ theme.zhName }}
          </button>
        </div>

        <button
          type="button"
          data-focus-xray
          class="brutal-btn inline-flex min-w-[132px] cursor-pointer items-center justify-center px-3 py-1.5 font-mono text-xs font-extrabold tracking-wider"
          :class="
            focusXray
              ? 'bg-[#FFE100] text-[#0B0B0D]'
              : 'bg-[#0B0B0D] text-[#00F0A8]'
          "
          :aria-pressed="focusXray"
          @click="$emit('toggleFocusXray')"
        >
          {{ focusXray ? '◎ 焦点环审计: ON' : '◎ 焦点环审计' }}
        </button>

        <button
          type="button"
          data-open-command
          class="brutal-btn cursor-pointer bg-[#1B4DFF] px-3 py-1.5 font-mono text-xs font-extrabold tracking-wider text-[#F5F2E8]"
          @click="$emit('openCommand')"
        >
          ⌘K 指令面板
        </button>
      </div>
    </div>
  </header>
</template>
