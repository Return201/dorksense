<script setup lang="ts">
import { RouterLink } from 'vue-router'
import { SYNTH_PRESETS, type PresetId } from '@/types/synth'

defineProps<{
  activePresetId: PresetId | 'custom'
  muted: boolean
  audioReady: boolean
  isPlaying: boolean
  triggerCount: number
}>()

defineEmits<{
  loadPreset: [id: PresetId]
  randomizePatch: []
  toggleMute: []
  openPatchModal: []
}>()
</script>

<template>
  <header class="sticky top-0 z-50 border-b-[3px] border-[#0B0B0D] bg-[#F5F2E8]/95 backdrop-blur-xs">
    <div
      class="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-3 px-4 py-2.5 sm:px-6 lg:px-10"
    >
      <!-- Back Home + Module Stamp -->
      <div class="flex flex-wrap items-center gap-2.5">
        <RouterLink
          to="/"
          class="brutal-btn inline-flex items-center gap-1.5 bg-[#D8FF00] px-3 py-1.5 font-['Syne',sans-serif] text-sm font-extrabold text-[#0B0B0D] sm:text-base"
        >
          <span>← dorksense</span>
        </RouterLink>

        <span
          class="border-2 border-[#0B0B0D] bg-[#0B0B0D] px-2.5 py-1 font-mono text-[11px] font-extrabold tracking-widest text-[#D8FF00] sm:text-xs"
        >
          KINETIC SYNTH 09 // 浏览器物理合成器玩具
        </span>
      </div>

      <!-- Preset Quick Selector -->
      <div
        class="hidden flex-wrap items-center gap-1.5 xl:flex"
        role="group"
        aria-label="合成器预置音色"
      >
        <button
          v-for="preset in SYNTH_PRESETS"
          :key="preset.id"
          type="button"
          class="brutal-btn cursor-pointer px-2.5 py-1 font-mono text-[11px] font-extrabold tracking-wider"
          :class="
            activePresetId === preset.id
              ? 'bg-[#0B0B0D] text-[#D8FF00]'
              : 'bg-[#EDE8D5] text-[#0B0B0D] hover:bg-[#FFE100]'
          "
          :aria-pressed="activePresetId === preset.id"
          @click="$emit('loadPreset', preset.id)"
        >
          {{ preset.code }} · {{ preset.name }}
        </button>
      </div>

      <!-- Utility Controls -->
      <div class="flex flex-wrap items-center gap-2">
        <span
          class="hidden min-w-[176px] items-center justify-center gap-1.5 border-2 border-[#0B0B0D] bg-[#EDE8D5] px-2.5 py-1 font-mono text-[11px] font-extrabold tabular-nums sm:inline-flex"
        >
          <span
            class="inline-block h-2.5 w-2.5 shrink-0 rounded-full border border-[#0B0B0D]"
            :class="
              muted
                ? 'bg-[#FF3D00]'
                : isPlaying || audioReady
                  ? 'bg-[#00F0A8]'
                  : 'bg-[#FFE100]'
            "
          />
          <span>{{ muted ? 'MUTED' : audioReady ? 'AUDIO LIVE' : 'STANDBY' }}</span>
          <span class="opacity-60">· {{ triggerCount }} HITS</span>
        </span>

        <button
          type="button"
          data-synth-mute
          class="brutal-btn inline-flex min-w-[110px] cursor-pointer items-center justify-center px-3 py-1.5 font-mono text-xs font-extrabold tracking-wider"
          :class="muted ? 'bg-[#FF3D00] text-[#F5F2E8]' : 'bg-[#00F0A8] text-[#0B0B0D]'"
          :aria-pressed="muted"
          @click="$emit('toggleMute')"
        >
          {{ muted ? '🔇 MUTE' : '🔊 OUT: ON' }}
        </button>

        <button
          type="button"
          data-synth-randomize
          class="brutal-btn cursor-pointer bg-[#FFE100] px-3 py-1.5 font-mono text-xs font-extrabold tracking-wider text-[#0B0B0D]"
          @click="$emit('randomizePatch')"
        >
          🎲 随机音色
        </button>

        <button
          type="button"
          data-open-patch-modal
          class="brutal-btn cursor-pointer bg-[#0B0B0D] px-3 py-1.5 font-mono text-xs font-extrabold tracking-wider text-[#D8FF00]"
          @click="$emit('openPatchModal')"
        >
          音色档案 ↗
        </button>
      </div>
    </div>

    <!-- Mobile / Tablet Preset Bar -->
    <div
      class="flex flex-wrap items-center gap-1.5 border-t-2 border-[#0B0B0D] bg-[#EDE8D5] px-4 py-2 xl:hidden"
      role="group"
      aria-label="移动端合成器预置音色"
    >
      <button
        v-for="preset in SYNTH_PRESETS"
        :key="preset.id"
        type="button"
        class="border-2 border-[#0B0B0D] px-2.5 py-1 font-mono text-[11px] font-extrabold"
        :class="
          activePresetId === preset.id
            ? 'bg-[#0B0B0D] text-[#D8FF00]'
            : 'bg-[#F5F2E8] text-[#0B0B0D]'
        "
        @click="$emit('loadPreset', preset.id)"
      >
        {{ preset.name }}
      </button>
    </div>
  </header>
</template>
