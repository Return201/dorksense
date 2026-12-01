<script setup lang="ts">
import { RouterLink } from 'vue-router'

defineProps<{
  scrollProgress: number
  uvMode: boolean
  sfxEnabled: boolean
  isTorn: boolean
}>()

defineEmits<{
  toggleUv: []
  toggleSfx: []
  openPoster: []
}>()

const navAnchors = [
  { label: '01 PARALLAX', zh: '视差入场', href: '#ticket-hero' },
  { label: '02 DESK', zh: '撕票盖章台', href: '#ticket-desk' },
  { label: '03 CRAFT', zh: '纸艺与存根', href: '#ticket-craft' },
]
</script>

<template>
  <header
    class="sticky top-0 z-50 border-b-[3px] transition-colors duration-300"
    :class="
      uvMode
        ? 'border-[#D8FF00] bg-[#0B0B0D]/95 text-[#F5F2E8] backdrop-blur-xs'
        : 'border-[#0B0B0D] bg-[#F5F2E8]/95 text-[#0B0B0D] backdrop-blur-xs'
    "
  >
    <div class="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-3 px-4 py-2.5 sm:px-6 lg:px-10">
      <!-- Back Home + Page Title -->
      <div class="flex flex-wrap items-center gap-2.5">
        <RouterLink
          to="/"
          class="brutal-btn inline-flex items-center gap-2 bg-[#D8FF00] px-3 py-1.5 font-['Syne',sans-serif] text-sm font-extrabold text-[#0B0B0D] sm:text-base"
        >
          <span>← dorksense</span>
        </RouterLink>

        <span
          class="border-2 px-2.5 py-1 font-mono text-[11px] font-extrabold tracking-widest sm:text-xs"
          :class="
            uvMode
              ? 'border-[#00F0A8] bg-[#0B0B0D] text-[#00F0A8]'
              : 'border-[#0B0B0D] bg-[#0B0B0D] text-[#00F0A8]'
          "
        >
          地下音乐节撕票 // HYPER-TICKET
        </span>
      </div>

      <!-- Anchor Navigation -->
      <nav aria-label="撕票体验导航" class="hidden items-center gap-1.5 lg:flex">
        <a
          v-for="item in navAnchors"
          :key="item.href"
          :href="item.href"
          class="border-2 border-transparent px-2.5 py-1 font-mono text-xs font-bold tracking-wider transition-all"
          :class="
            uvMode
              ? 'text-[#F5F2E8] hover:border-[#D8FF00] hover:bg-[#D8FF00] hover:text-[#0B0B0D]'
              : 'text-[#0B0B0D] hover:border-[#0B0B0D] hover:bg-[#D8FF00] hover:shadow-[3px_3px_0_#0B0B0D]'
          "
        >
          <span>{{ item.label }}</span>
          <span class="ml-1 text-[10px] opacity-70">{{ item.zh }}</span>
        </a>
      </nav>

      <!-- Live Controls -->
      <div class="flex flex-wrap items-center gap-2">
        <span
          class="hidden border-2 px-2 py-1 font-mono text-xs font-bold tabular-nums sm:inline-block"
          :class="
            uvMode
              ? 'border-[#F5F2E8]/40 bg-[#141418] text-[#D8FF00]'
              : 'border-[#0B0B0D] bg-[#EDE8D5] text-[#0B0B0D]'
          "
          aria-label="页面滚动视差进度"
        >
          SCR {{ String(Math.round(scrollProgress * 100)).padStart(3, '0') }}%
        </span>

        <button
          type="button"
          class="brutal-btn cursor-pointer px-3 py-1.5 font-mono text-xs font-extrabold tracking-wider"
          :class="
            uvMode
              ? 'bg-[#D8FF00] text-[#0B0B0D]'
              : 'bg-[#0B0B0D] text-[#D8FF00]'
          "
          :aria-pressed="uvMode"
          @click="$emit('toggleUv')"
        >
          {{ uvMode ? '✦ UV 黑光: ON' : '☾ UV 黑光: OFF' }}
        </button>

        <button
          type="button"
          class="brutal-btn hidden cursor-pointer px-3 py-1.5 font-mono text-xs font-extrabold tracking-wider sm:inline-block"
          :class="
            sfxEnabled
              ? 'bg-[#00F0A8] text-[#0B0B0D]'
              : 'bg-[#EDE8D5] text-[#0B0B0D]'
          "
          :aria-pressed="sfxEnabled"
          @click="$emit('toggleSfx')"
        >
          {{ sfxEnabled ? '♪ SFX: ON' : '♪ SFX: MUTE' }}
        </button>

        <button
          type="button"
          class="brutal-btn cursor-pointer bg-[#FF3D00] px-3 py-1.5 font-mono text-xs font-extrabold tracking-wider text-[#F5F2E8]"
          @click="$emit('openPoster')"
        >
          {{ isTorn ? '导出票根海报 ↗' : '预览票面海报 ↗' }}
        </button>
      </div>
    </div>

    <!-- Scroll Progress Bar -->
    <div
      class="h-1.5 w-full"
      :class="uvMode ? 'bg-[#F5F2E8]/15' : 'bg-[#0B0B0D]/12'"
      aria-hidden="true"
    >
      <div
        class="h-full origin-left transition-transform duration-75"
        :class="uvMode ? 'bg-[#D8FF00]' : 'bg-[#FF3D00]'"
        :style="{ transform: `scaleX(${scrollProgress})` }"
      />
    </div>
  </header>
</template>
