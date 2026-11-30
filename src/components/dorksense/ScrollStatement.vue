<script setup lang="ts">
import { computed, ref } from 'vue'
import { useSectionScrollProgress } from '@/composables/useScrollEffects'

const sectionRef = ref<HTMLElement | null>(null)
const { progress } = useSectionScrollProgress(sectionRef)

// Smooth horizontal scroll-scrubbed offsets (centered around 0 at progress = 0.5)
const row1Offset = computed(() => `${((progress.value - 0.5) * -22).toFixed(2)}%`)
const row2Offset = computed(() => `${((progress.value - 0.5) * 24).toFixed(2)}%`)
const row3Offset = computed(() => `${((progress.value - 0.5) * -18).toFixed(2)}%`)
const badgeRotate = computed(() => `${((progress.value - 0.5) * 48).toFixed(1)}deg`)
</script>

<template>
  <section
    ref="sectionRef"
    class="relative overflow-hidden border-b-[3px] border-[#0B0B0D] bg-[#0B0B0D] py-16 text-[#F5F2E8] sm:py-24"
  >
    <div class="bg-halftone-light pointer-events-none absolute inset-0 opacity-60" aria-hidden="true" />

    <!-- Top telemetry label -->
    <div class="relative z-10 mx-auto mb-10 flex max-w-[1440px] items-center justify-between px-4 sm:px-6 lg:px-10">
      <span class="border-2 border-[#D8FF00] bg-[#0B0B0D] px-3 py-1 font-mono text-xs font-extrabold tracking-widest text-[#D8FF00]">
        SCROLL-DRIVEN KINETIC BANDS // 滚动同步视差
      </span>
      <span class="font-mono text-xs font-bold tabular-nums text-[#00F0A8]">
        DELTA: {{ (progress * 100).toFixed(0) }}%
      </span>
    </div>

    <!-- Scroll-Scrubbed Typography Rows -->
    <div class="relative z-10 flex flex-col gap-4 select-none sm:gap-6">
      <div
        class="will-change-transform whitespace-nowrap font-['Syne','Archivo_Black',sans-serif] text-[clamp(2.8rem,8.5vw,6.8rem)] leading-none font-extrabold tracking-tight"
        :style="{ transform: `translate3d(${row1Offset}, 0, 0)` }"
      >
        <span class="text-[#F5F2E8]">BREAK THE GRID</span>
        <span class="mx-6 inline-block border-[3px] border-[#F5F2E8] bg-[#FF3D00] px-4 py-1 text-[#F5F2E8]">
          打破常规
        </span>
        <span class="text-[#D8FF00]">BREAK THE GRID</span>
        <span class="mx-6 text-[#00F0A8]">★</span>
        <span class="text-[#F5F2E8]">RAW CONTRAST</span>
      </div>

      <div
        class="will-change-transform whitespace-nowrap font-['Syne','Archivo_Black',sans-serif] text-[clamp(2.8rem,8.5vw,6.8rem)] leading-none font-extrabold tracking-tight"
        :style="{ transform: `translate3d(${row2Offset}, 0, 0)` }"
      >
        <span class="text-[#00F0A8]">MAKE IT LOUD</span>
        <span class="mx-6 inline-block border-[3px] border-[#0B0B0D] bg-[#FFE100] px-4 py-1 text-[#0B0B0D]">
          DORKSENSE
        </span>
        <span class="text-[#FF3D8B]">ZERO BORING UI</span>
        <span class="mx-6 text-[#D8FF00]">⚡</span>
        <span class="text-[#1B4DFF]">MAKE IT LOUD</span>
      </div>

      <div
        class="will-change-transform whitespace-nowrap font-['Syne','Archivo_Black',sans-serif] text-[clamp(2.8rem,8.5vw,6.8rem)] leading-none font-extrabold tracking-tight"
        :style="{ transform: `translate3d(${row3Offset}, 0, 0)` }"
      >
        <span class="text-[#FFE100]">SHIP WEIRD ART</span>
        <span class="mx-6 inline-block border-[3px] border-[#F5F2E8] bg-[#1B4DFF] px-4 py-1 text-[#F5F2E8]">
          极客美学
        </span>
        <span class="text-[#F5F2E8]">SHIP WEIRD ART</span>
        <span class="mx-6 text-[#FF3D00]">↗</span>
        <span class="text-[#D8FF00]">NO COMPROMISE</span>
      </div>
    </div>

    <!-- Rotating Scroll-Bound Stamp -->
    <div class="relative z-10 mx-auto mt-12 flex max-w-[1440px] flex-wrap items-center justify-between gap-6 px-4 sm:px-6 lg:px-10">
      <p class="max-w-xl font-mono text-xs leading-relaxed text-[#F5F2E8]/85 sm:text-sm">
        “平庸的界面试图让你忘记它的存在；而 dorksense 的界面像一张贴在街角的限量丝网海报，让你一眼记住。”
      </p>

      <div
        class="flex h-20 w-20 items-center justify-center rounded-full border-[3px] border-[#0B0B0D] bg-[#D8FF00] font-mono text-[10px] leading-tight font-extrabold text-[#0B0B0D] shadow-[5px_5px_0_#FF3D00] will-change-transform"
        :style="{ transform: `rotate(${badgeRotate})` }"
        aria-hidden="true"
      >
        <span class="text-center">RAW<br />100%<br />DORK</span>
      </div>
    </div>
  </section>
</template>
