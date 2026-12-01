<script setup lang="ts">
import { RouterLink } from 'vue-router'
import { useGlobalScroll } from '@/composables/useScrollEffects'
import { useTicketStudio } from '@/composables/useTicketStudio'
import TicketInteractiveDesk from '@/components/ticket/TicketInteractiveDesk.vue'
import TicketNavbar from '@/components/ticket/TicketNavbar.vue'
import TicketParallaxCraft from '@/components/ticket/TicketParallaxCraft.vue'
import TicketParallaxHero from '@/components/ticket/TicketParallaxHero.vue'
import TicketPosterModal from '@/components/ticket/TicketPosterModal.vue'

defineOptions({ name: 'HyperTicketView' })

const { progress } = useGlobalScroll()

const {
  holderName,
  uvMode,
  sfxEnabled,
  activeStampId,
  selectedStampUid,
  placedStamps,
  tearProgress,
  isTorn,
  tornAt,
  verifyHash,
  lastFeedback,
  posterOpen,
  stubArchive,
  currentPaper,
  currentStage,
  currentStamp,
  selectedStamp,
  formattedSerial,
  canAddStamp,
  maxStamps,
  setPaper,
  setStage,
  rerollSerial,
  toggleUvMode,
  toggleSfx,
  addStampAt,
  selectPlacedStamp,
  rotatePlacedStamp,
  setPlacedStampRotation,
  removePlacedStamp,
  quickStamp,
  undoStamp,
  clearStamps,
  updateTearProgress,
  releaseTear,
  completeTear,
  printFreshTicket,
} = useTicketStudio()
</script>

<template>
  <div
    class="min-h-screen transition-colors duration-300"
    :class="uvMode ? 'bg-[#0B0B0D] text-[#F5F2E8]' : 'bg-[#F5F2E8] text-[#0B0B0D]'"
  >
    <a
      href="#ticket-desk"
      class="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[200] focus:border-[3px] focus:border-[#0B0B0D] focus:bg-[#D8FF00] focus:px-4 focus:py-2 focus:font-mono focus:text-xs focus:font-extrabold focus:text-[#0B0B0D]"
    >
      跳至荧光纸票撕票台
    </a>

    <TicketNavbar
      :scroll-progress="progress"
      :uv-mode="uvMode"
      :sfx-enabled="sfxEnabled"
      :is-torn="isTorn"
      @toggle-uv="toggleUvMode"
      @toggle-sfx="toggleSfx"
      @open-poster="posterOpen = true"
    />

    <main>
      <TicketParallaxHero
        :paper="currentPaper"
        :stage="currentStage"
        :serial="formattedSerial"
        :holder="holderName"
        :uv-mode="uvMode"
        :is-torn="isTorn"
        :stamp-count="placedStamps.length"
        @select-stage="setStage"
        @toggle-uv="toggleUvMode"
      />

      <TicketInteractiveDesk
        :paper="currentPaper"
        :stage="currentStage"
        :holder="holderName"
        :serial="formattedSerial"
        :uv-mode="uvMode"
        :active-stamp="currentStamp"
        :placed-stamps="placedStamps"
        :selected-stamp-uid="selectedStampUid"
        :selected-stamp="selectedStamp"
        :tear-progress="tearProgress"
        :is-torn="isTorn"
        :torn-at="tornAt"
        :verify-hash="verifyHash"
        :last-feedback="lastFeedback"
        :can-add-stamp="canAddStamp"
        :max-stamps="maxStamps"
        @update:holder="(val) => (holderName = val)"
        @select-paper="setPaper"
        @select-stage="setStage"
        @reroll-serial="rerollSerial"
        @select-stamp="(id) => (activeStampId = id)"
        @stamp-at="addStampAt"
        @select-placed-stamp="selectPlacedStamp"
        @rotate-placed-stamp="rotatePlacedStamp"
        @set-placed-stamp-rotation="setPlacedStampRotation"
        @remove-placed-stamp="removePlacedStamp"
        @quick-stamp="quickStamp"
        @undo-stamp="undoStamp"
        @clear-stamps="clearStamps"
        @update-tear="updateTearProgress"
        @release-tear="releaseTear"
        @complete-tear="completeTear"
        @print-fresh="printFreshTicket"
        @open-poster="posterOpen = true"
        @toggle-uv="toggleUvMode"
      />

      <TicketParallaxCraft
        :uv-mode="uvMode"
        :stub-archive="stubArchive"
        @print-fresh="printFreshTicket"
        @open-poster="posterOpen = true"
      />
    </main>

    <footer
      class="border-t-[3px] py-8"
      :class="
        uvMode
          ? 'border-[#D8FF00] bg-[#0B0B0D] text-[#F5F2E8]'
          : 'border-[#0B0B0D] bg-[#D8FF00] text-[#0B0B0D]'
      "
    >
      <div class="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-4 px-4 font-mono text-xs font-extrabold sm:px-6 lg:px-10">
        <div>DORKSENSE // EXP-03 · 地下音乐节撕票交互官网</div>
        <div class="flex flex-wrap items-center gap-3">
          <a href="#ticket-hero" class="underline underline-offset-4">返回顶部 ↑</a>
          <RouterLink
            to="/"
            class="brutal-btn bg-[#0B0B0D] px-3.5 py-1.5 text-[#D8FF00]"
          >
            ← 返回 DORKSENSE 主页
          </RouterLink>
        </div>
      </div>
    </footer>

    <TicketPosterModal
      :open="posterOpen"
      :paper="currentPaper"
      :stage="currentStage"
      :holder="holderName"
      :serial="formattedSerial"
      :uv-mode="uvMode"
      :placed-stamps="placedStamps"
      :is-torn="isTorn"
      :torn-at="tornAt"
      :verify-hash="verifyHash"
      @close="posterOpen = false"
    />
  </div>
</template>
