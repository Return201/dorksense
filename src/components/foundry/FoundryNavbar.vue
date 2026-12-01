<script setup lang="ts">
import { RouterLink } from 'vue-router'

defineProps<{
  cartCount: number
  cartTotal: number
  showPrintGrid: boolean
}>()

defineEmits<{
  toggleGrid: []
  randomizeClash: []
  openCart: []
}>()

const anchors = [
  { label: '01 TESTER', zh: '海报试打台', href: '#foundry-stage' },
  { label: '02 STORE', zh: '字库商店', href: '#foundry-catalog' },
  { label: '03 GLYPHS', zh: '字符解剖', href: '#foundry-glyphs' },
]
</script>

<template>
  <header class="sticky top-0 z-50 border-b-[3px] border-[#0B0B0D] bg-[#F5F2E8]/95 backdrop-blur-xs">
    <div
      class="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-3 px-4 py-2.5 sm:px-6 lg:px-10"
    >
      <!-- Back Home + Brand Stamp -->
      <div class="flex flex-wrap items-center gap-2.5">
        <RouterLink
          to="/"
          class="brutal-btn inline-flex items-center gap-1.5 bg-[#FF3D8B] px-3 py-1.5 font-['Syne',sans-serif] text-sm font-extrabold text-[#0B0B0D] sm:text-base"
        >
          <span>← dorksense</span>
        </RouterLink>

        <span
          class="border-2 border-[#0B0B0D] bg-[#0B0B0D] px-2.5 py-1 font-mono text-[11px] font-extrabold tracking-widest text-[#D8FF00] sm:text-xs"
        >
          NOISE TYPE FOUNDRY // 可变字体动态海报商店
        </span>
      </div>

      <!-- Anchor Navigation -->
      <nav aria-label="字体商店导航" class="hidden items-center gap-1.5 xl:flex">
        <a
          v-for="item in anchors"
          :key="item.href"
          :href="item.href"
          class="border-2 border-transparent px-2.5 py-1 font-mono text-xs font-bold tracking-wider text-[#0B0B0D] transition-all hover:border-[#0B0B0D] hover:bg-[#D8FF00] hover:shadow-[3px_3px_0_#0B0B0D]"
        >
          <span>{{ item.label }}</span>
          <span class="ml-1 text-[10px] opacity-65">{{ item.zh }}</span>
        </a>
      </nav>

      <!-- Action Controls -->
      <div class="flex flex-wrap items-center gap-2">
        <button
          type="button"
          data-foundry-grid-toggle
          class="brutal-btn hidden min-w-[104px] cursor-pointer px-3 py-1.5 font-mono text-xs font-extrabold tracking-wider sm:inline-block"
          :class="showPrintGrid ? 'bg-[#0B0B0D] text-[#D8FF00]' : 'bg-[#EDE8D5] text-[#0B0B0D]'"
          :aria-pressed="showPrintGrid"
          @click="$emit('toggleGrid')"
        >
          {{ showPrintGrid ? 'GRID: ON' : 'GRID: OFF' }}
        </button>

        <button
          type="button"
          data-foundry-randomize
          class="brutal-btn cursor-pointer bg-[#FFE100] px-3 py-1.5 font-mono text-xs font-extrabold tracking-wider text-[#0B0B0D]"
          @click="$emit('randomizeClash')"
        >
          ⚡ 随机撞色海报
        </button>

        <button
          type="button"
          data-open-cart
          class="brutal-btn inline-flex min-w-[148px] cursor-pointer items-center justify-center gap-1.5 bg-[#D8FF00] px-3.5 py-1.5 font-mono text-xs font-extrabold tracking-wider text-[#0B0B0D] tabular-nums"
          @click="$emit('openCart')"
        >
          <span>字库袋 [{{ cartCount }}]</span>
          <span v-if="cartTotal > 0" class="border-l-2 border-[#0B0B0D] pl-1.5">¥{{ cartTotal }}</span>
        </button>
      </div>
    </div>
  </header>
</template>
