<script setup lang="ts">
import { ref } from 'vue'
import { RouterLink } from 'vue-router'

defineProps<{
  scrollProgress: number
  gridVisible: boolean
}>()

defineEmits<{
  toggleGrid: []
}>()

const mobileMenuOpen = ref(false)

const logoSwatches = [
  { bg: 'bg-[#D8FF00]', text: 'text-[#0B0B0D]' },
  { bg: 'bg-[#FF3D00]', text: 'text-[#F5F2E8]' },
  { bg: 'bg-[#1B4DFF]', text: 'text-[#F5F2E8]' },
  { bg: 'bg-[#00F0A8]', text: 'text-[#0B0B0D]' },
  { bg: 'bg-[#FF3D8B]', text: 'text-[#0B0B0D]' },
]
const swatchIndex = ref(0)

function cycleLogoColor() {
  swatchIndex.value = (swatchIndex.value + 1) % logoSwatches.length
}

const navLinks = [
  { label: 'MANIFESTO', zh: '宣言', href: '#manifesto' },
  { label: 'VAULT', zh: '实验作品', href: '#vault' },
  { label: 'PLAYGROUND', zh: '混沌工坊', href: '#playground' },
  { label: 'CONTACT', zh: '发起合作', href: '#contact' },
]

function closeMobile() {
  mobileMenuOpen.value = false
}
</script>

<template>
  <header
    class="sticky top-0 z-50 border-b-[3px] border-[#0B0B0D] bg-[#F5F2E8]/95 backdrop-blur-xs"
  >
    <div
      class="mx-auto flex max-w-[1440px] items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-10"
    >
      <!-- Brand stamp (clickable color easter egg) -->
      <div class="flex items-center gap-3">
        <button
          type="button"
          title="点击切换品牌色块"
          class="brutal-btn flex cursor-pointer items-center gap-2 px-3 py-1.5 font-['Syne',sans-serif] text-lg font-extrabold tracking-tight sm:text-xl"
          :class="[logoSwatches[swatchIndex]?.bg, logoSwatches[swatchIndex]?.text]"
          @click="cycleLogoColor"
        >
          <span
            class="inline-block h-3 w-3 border-2 border-current bg-current/20"
            aria-hidden="true"
          />
          <span>dorksense</span>
        </button>

        <!-- <span
          class="hidden border-2 border-[#0B0B0D] bg-[#0B0B0D] px-2 py-0.5 font-mono text-[11px] font-bold tracking-wider text-[#D8FF00] xl:inline-block"
        >
          ISSUE 026 // RAW
        </span> -->
      </div>

      <!-- Desktop nav links -->
      <nav aria-label="主导航" class="hidden items-center gap-2 md:flex">
        <a
          v-for="item in navLinks"
          :key="item.href"
          :href="item.href"
          class="group relative border-2 border-transparent px-3 py-1.5 font-mono text-xs font-bold tracking-wider text-[#0B0B0D] transition-all hover:border-[#0B0B0D] hover:bg-[#D8FF00] hover:shadow-[3px_3px_0_#0B0B0D]"
        >
          <span>{{ item.label }}</span>
          <span class="ml-1.5 text-[10px] font-normal opacity-60 group-hover:opacity-100">
            {{ item.zh }}
          </span>
        </a>
        <RouterLink
          to="/circuit"
          class="brutal-btn inline-flex items-center gap-1.5 bg-[#00F0A8] px-3 py-1.5 font-mono text-xs font-extrabold tracking-wider text-[#0B0B0D]"
        >
          <span>⚡ CIRCUIT</span>
          <span class="text-[10px]">电路图</span>
        </RouterLink>
      </nav>

      <!-- Utility controls -->
      <div class="flex items-center gap-2 sm:gap-3">
        <span
          class="hidden border-2 border-[#0B0B0D] bg-[#EDE8D5] px-2.5 py-1 font-mono text-xs font-bold tabular-nums sm:inline-block"
          aria-label="页面滚动进度"
        >
          SCR {{ String(Math.round(scrollProgress * 100)).padStart(3, '0') }}%
        </span>

        <button
          type="button"
          class="brutal-btn hidden cursor-pointer px-3 py-1.5 font-mono text-xs font-bold tracking-wider sm:inline-flex sm:items-center sm:gap-1.5"
          :class="gridVisible ? 'bg-[#0B0B0D] text-[#D8FF00]' : 'bg-[#F5F2E8] text-[#0B0B0D]'"
          :aria-pressed="gridVisible"
          @click="$emit('toggleGrid')"
        >
          <span class="inline-block h-2.5 w-2.5 border border-current" aria-hidden="true" />
          <span>{{ gridVisible ? 'GRID: ON' : 'GRID: OFF' }}</span>
        </button>

        <a
          href="#contact"
          class="brutal-btn hidden bg-[#FF3D00] px-4 py-1.5 font-mono text-xs font-extrabold tracking-wider text-[#F5F2E8] lg:inline-block"
        >
          HIRE US ↗
        </a>

        <!-- Mobile hamburger -->
        <button
          type="button"
          class="brutal-btn inline-flex h-10 w-10 cursor-pointer items-center justify-center bg-[#D8FF00] text-[#0B0B0D] md:hidden"
          :aria-expanded="mobileMenuOpen"
          aria-label="切换导航菜单"
          @click="mobileMenuOpen = !mobileMenuOpen"
        >
          <svg v-if="!mobileMenuOpen" width="20" height="20" viewBox="0 0 24 24" fill="none">
            <path d="M3 6h18M3 12h18M3 18h18" stroke="currentColor" stroke-width="2.8" />
          </svg>
          <svg v-else width="20" height="20" viewBox="0 0 24 24" fill="none">
            <path d="M5 5l14 14M19 5L5 19" stroke="currentColor" stroke-width="2.8" />
          </svg>
        </button>
      </div>
    </div>

    <!-- Mobile drawer -->
    <Transition
      enter-active-class="transition duration-200 ease-out"
      enter-from-class="opacity-0 -translate-y-2"
      enter-to-class="opacity-100 translate-y-0"
      leave-active-class="transition duration-150 ease-in"
      leave-from-class="opacity-100 translate-y-0"
      leave-to-class="opacity-0 -translate-y-2"
    >
      <div
        v-if="mobileMenuOpen"
        class="border-t-[3px] border-[#0B0B0D] bg-[#D8FF00] px-4 py-5 md:hidden"
      >
        <div class="grid gap-2.5">
          <a
            v-for="item in navLinks"
            :key="item.href"
            :href="item.href"
            class="brutal-btn flex items-center justify-between bg-[#F5F2E8] px-4 py-3 font-mono text-sm font-extrabold text-[#0B0B0D]"
            @click="closeMobile"
          >
            <span>{{ item.label }}</span>
            <span class="text-xs font-bold opacity-75">{{ item.zh }} ↗</span>
          </a>
          <RouterLink
            to="/circuit"
            class="brutal-btn flex items-center justify-between bg-[#00F0A8] px-4 py-3 font-mono text-sm font-extrabold text-[#0B0B0D]"
            @click="closeMobile"
          >
            <span>⚡ CIRCUIT LAB</span>
            <span class="text-xs font-bold">电路图配置 →</span>
          </RouterLink>
          <button
            type="button"
            class="brutal-btn mt-1 cursor-pointer bg-[#0B0B0D] px-4 py-3 font-mono text-xs font-bold text-[#D8FF00]"
            @click="$emit('toggleGrid')"
          >
            {{ gridVisible ? '关闭辅助网格 / GRID OFF' : '开启辅助网格 / GRID ON' }}
          </button>
        </div>
      </div>
    </Transition>

    <!-- Vivid scroll progress bar -->
    <div class="h-1.5 w-full bg-[#0B0B0D]/12" aria-hidden="true">
      <div
        class="h-full origin-left bg-[#FF3D00] transition-transform duration-75"
        :style="{ transform: `scaleX(${scrollProgress})` }"
      />
    </div>
  </header>
</template>
