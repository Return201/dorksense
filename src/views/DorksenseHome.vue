<script setup lang="ts">
import { ref } from 'vue'
import { useGlobalScroll, useScrollReveal } from '@/composables/useScrollEffects'
import BrutalNavbar from '@/components/dorksense/BrutalNavbar.vue'
import BrutalHero from '@/components/dorksense/BrutalHero.vue'
import KineticMarquee from '@/components/dorksense/KineticMarquee.vue'
import ManifestoBento from '@/components/dorksense/ManifestoBento.vue'
import ScrollStatement from '@/components/dorksense/ScrollStatement.vue'
import ExperimentVault from '@/components/dorksense/ExperimentVault.vue'
import ChaosPlayground from '@/components/dorksense/ChaosPlayground.vue'
import BrutalContact from '@/components/dorksense/BrutalContact.vue'
import BrutalFooter from '@/components/dorksense/BrutalFooter.vue'

defineOptions({ name: 'DorksenseHome' })

const pageRoot = ref<HTMLElement | null>(null)
const gridVisible = ref(false)
const { progress } = useGlobalScroll()

useScrollReveal(pageRoot)
</script>

<template>
  <div ref="pageRoot" class="relative min-h-screen bg-[#F5F2E8] text-[#0B0B0D]">
    <!-- Optional Architectural Column Grid Overlay -->
    <div
      v-if="gridVisible"
      class="pointer-events-none fixed inset-0 z-40 mx-auto grid max-w-[1440px] grid-cols-4 gap-4 px-4 sm:grid-cols-8 sm:px-6 lg:grid-cols-12 lg:px-10"
      aria-hidden="true"
    >
      <div
        v-for="col in 12"
        :key="col"
        class="h-full border-x border-[#FF3D00]/25 bg-[#FF3D00]/[0.04]"
      />
    </div>

    <a
      href="#main-content"
      class="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[200] focus:border-[3px] focus:border-[#0B0B0D] focus:bg-[#D8FF00] focus:px-4 focus:py-2 focus:font-mono focus:text-xs focus:font-extrabold"
    >
      跳至主要内容
    </a>

    <BrutalNavbar
      :scroll-progress="progress"
      :grid-visible="gridVisible"
      @toggle-grid="gridVisible = !gridVisible"
    />

    <main id="main-content">
      <BrutalHero />
      <KineticMarquee />
      <ManifestoBento />
      <ScrollStatement />
      <ExperimentVault />
      <ChaosPlayground />
      <BrutalContact />
    </main>

    <BrutalFooter />
  </div>
</template>
