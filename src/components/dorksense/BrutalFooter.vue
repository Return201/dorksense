<script setup lang="ts">
import { onMounted, onUnmounted, ref } from 'vue'
import { RouterLink } from 'vue-router'

const clock = ref('--:--:--')
let timer: ReturnType<typeof setInterval> | undefined

function tick() {
  clock.value = new Date().toLocaleTimeString('zh-CN', { hour12: false })
}

function scrollToTop() {
  window.scrollTo({ top: 0, behavior: 'smooth' })
}

onMounted(() => {
  tick()
  timer = setInterval(tick, 1000)
})

onUnmounted(() => {
  if (timer) clearInterval(timer)
})
</script>

<template>
  <footer class="bg-[#0B0B0D] text-[#F5F2E8]">
    <div class="mx-auto max-w-[1440px] px-4 pt-14 pb-10 sm:px-6 lg:px-10">
      <!-- Top Row -->
      <div class="flex flex-col justify-between gap-8 border-b-[3px] border-[#F5F2E8]/20 pb-10 md:flex-row md:items-end">
        <div>
          <span class="inline-block border-2 border-[#D8FF00] px-2.5 py-0.5 font-mono text-[11px] font-extrabold text-[#D8FF00]">
            NEO-BRUTALIST DIGITAL LAB
          </span>
          <p class="mt-4 max-w-md font-mono text-xs leading-relaxed text-[#F5F2E8]/75 sm:text-sm">
            用 Vue 3、Tailwind CSS 与反平庸的视觉勇气构建数字界面。所有像素均为高对比度原生态渲染。
          </p>
        </div>

        <div class="flex flex-wrap items-center gap-3">
          <span class="border-2 border-[#F5F2E8]/30 bg-[#141418] px-3 py-2 font-mono text-xs font-bold tabular-nums text-[#00F0A8]">
            LOCAL {{ clock }}
          </span>
          <button
            type="button"
            class="brutal-btn cursor-pointer bg-[#D8FF00] px-4 py-2 font-mono text-xs font-extrabold text-[#0B0B0D]"
            @click="scrollToTop"
          >
            BACK TO TOP ↑
          </button>
        </div>
      </div>

      <!-- Oversized Edge-to-Edge Wordmark -->
      <div class="my-8 overflow-hidden select-none">
        <div
          class="font-['Syne','Archivo_Black',sans-serif] text-[clamp(3.6rem,15.5vw,13.5rem)] leading-[0.84] font-extrabold tracking-[-0.05em] text-[#D8FF00]"
        >
          dorksense
        </div>
      </div>

      <!-- Bottom Credits -->
      <div class="flex flex-col justify-between gap-4 border-t-[3px] border-[#F5F2E8]/20 pt-6 font-mono text-xs text-[#F5F2E8]/70 sm:flex-row sm:items-center">
        <span>© {{ new Date().getFullYear() }} dorksense. ALL RIGHTS RESERVED.</span>
        <div class="flex flex-wrap gap-4 font-bold">
          <a href="#manifesto" class="hover:text-[#D8FF00]">MANIFESTO</a>
          <a href="#vault" class="hover:text-[#00F0A8]">VAULT</a>
          <a href="#playground" class="hover:text-[#FFE100]">PLAYGROUND</a>
          <RouterLink to="/circuit" class="text-[#00F0A8] hover:text-[#D8FF00]">
            ⚡ CIRCUIT LAB
          </RouterLink>
          <a href="#contact" class="hover:text-[#FF3D8B]">CONTACT</a>
        </div>
      </div>
    </div>
  </footer>
</template>
