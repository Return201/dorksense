<script setup lang="ts">
const topItems = [
  'DORKSENSE LABS',
  'ANTI-BORING INTERFACES',
  'HARD SHADOWS ONLY',
  'VUE 3 REACTIVITY',
  'RAW COLOR PHYSICS',
  'BREAK THE GRID',
]

const bottomItems = [
  '新粗野主义数字工坊',
  '拒绝平庸模板',
  '极客直觉 × 锋利美学',
  'TAILWIND CSS V4',
  '流畅滚动物理动效',
  'DORKSENSE ® 2026',
]
</script>

<template>
  <div class="relative overflow-hidden border-b-[3px] border-[#0B0B0D] bg-[#0B0B0D] py-4 select-none">
    <!-- Track 1: Acid Lime moving left -->
    <div class="-mx-4 -rotate-1 border-y-[3px] border-[#0B0B0D] bg-[#D8FF00] py-2.5">
      <div class="animate-marquee-left flex w-max items-center gap-8 whitespace-nowrap">
        <template v-for="copy in 2" :key="copy">
          <div
            v-for="(item, idx) in topItems"
            :key="`${copy}-${idx}`"
            class="flex items-center gap-8 font-['Syne',sans-serif] text-xl font-extrabold tracking-tight text-[#0B0B0D] sm:text-2xl"
          >
            <span>{{ item }}</span>
            <span class="inline-block h-4 w-4 rotate-45 border-2 border-[#0B0B0D] bg-[#FF3D00]" />
          </div>
        </template>
      </div>
    </div>

    <!-- Track 2: Vermilion moving right -->
    <div class="-mx-4 mt-2.5 rotate-1 border-y-[3px] border-[#0B0B0D] bg-[#FF3D00] py-2.5">
      <div class="animate-marquee-right flex w-max items-center gap-8 whitespace-nowrap">
        <template v-for="copy in 2" :key="copy">
          <div
            v-for="(item, idx) in bottomItems"
            :key="`${copy}-${idx}`"
            class="flex items-center gap-8 font-mono text-base font-extrabold tracking-wider text-[#F5F2E8] sm:text-lg"
          >
            <span>{{ item }}</span>
            <span class="text-[#FFE100]">★</span>
          </div>
        </template>
      </div>
    </div>
  </div>
</template>
