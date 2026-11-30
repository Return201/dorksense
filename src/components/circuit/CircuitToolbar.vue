<script setup lang="ts">
import { RouterLink } from 'vue-router'
import { CIRCUIT_PRESETS, type CircuitPreset } from '@/types/circuit'

defineProps<{
  activePresetId: string
  powerOn: boolean
  snapToGrid: boolean
  exportCopied: boolean
}>()

defineEmits<{
  togglePower: []
  toggleSnap: []
  openPreview: []
  exportNetlist: []
  clearBoard: []
  loadPreset: [preset: CircuitPreset]
}>()
</script>

<template>
  <header class="shrink-0 border-b-[3px] border-[#0B0B0D] bg-[#F5F2E8]">
    <div class="mx-auto flex max-w-[1680px] flex-wrap items-center justify-between gap-3 px-4 py-2.5 sm:px-6">
      <!-- Brand + Route Title -->
      <div class="flex flex-wrap items-center gap-3">
        <RouterLink
          to="/"
          class="brutal-btn inline-flex items-center gap-2 bg-[#D8FF00] px-3 py-1.5 font-['Syne',sans-serif] text-base font-extrabold text-[#0B0B0D] sm:text-lg"
        >
          <span>← dorksense</span>
        </RouterLink>

        <span class="border-2 border-[#0B0B0D] bg-[#0B0B0D] px-2.5 py-1 font-mono text-xs font-extrabold tracking-widest text-[#00F0A8]">
          CIRCUIT LAB // 新粗野电路配置台
        </span>
      </div>

      <!-- Master Controls -->
      <div class="flex flex-wrap items-center gap-2">
        <button
          type="button"
          class="brutal-btn cursor-pointer px-3.5 py-1.5 font-mono text-xs font-extrabold tracking-wider"
          :class="powerOn ? 'bg-[#00F0A8] text-[#0B0B0D]' : 'bg-[#FF3D00] text-[#F5F2E8]'"
          @click="$emit('togglePower')"
        >
          {{ powerOn ? '⚡ POWER: ON' : '○ POWER: OFF' }}
        </button>

        <button
          type="button"
          class="brutal-btn cursor-pointer bg-[#1B4DFF] px-3.5 py-1.5 font-mono text-xs font-extrabold tracking-wider text-[#F5F2E8]"
          @click="$emit('openPreview')"
        >
          👁 预览图纸
        </button>

        <button
          type="button"
          class="brutal-btn cursor-pointer px-3 py-1.5 font-mono text-xs font-extrabold"
          :class="snapToGrid ? 'bg-[#0B0B0D] text-[#D8FF00]' : 'bg-[#F5F2E8] text-[#0B0B0D]'"
          @click="$emit('toggleSnap')"
        >
          SNAP: {{ snapToGrid ? '20PX' : 'FREE' }}
        </button>

        <button
          type="button"
          class="brutal-btn cursor-pointer bg-[#FFE100] px-3 py-1.5 font-mono text-xs font-extrabold text-[#0B0B0D]"
          @click="$emit('exportNetlist')"
        >
          {{ exportCopied ? '✓ JSON COPIED!' : 'EXPORT JSON ↗' }}
        </button>

        <button
          type="button"
          class="brutal-btn cursor-pointer bg-[#F5F2E8] px-3 py-1.5 font-mono text-xs font-extrabold text-[#FF3D00] hover:bg-[#FF3D00] hover:text-[#F5F2E8]"
          @click="$emit('clearBoard')"
        >
          CLEAR
        </button>
      </div>
    </div>

    <!-- Preset Selector Ribbon -->
    <div class="border-t-[3px] border-[#0B0B0D] bg-[#0B0B0D] px-4 py-1.5 sm:px-6">
      <div class="mx-auto flex max-w-[1680px] flex-wrap items-center gap-2">
        <span class="mr-1 font-mono text-[11px] font-extrabold tracking-widest text-[#D8FF00]">
          PRESETS // 预设电路:
        </span>
        <button
          v-for="preset in CIRCUIT_PRESETS"
          :key="preset.id"
          type="button"
          class="cursor-pointer border-2 px-2.5 py-0.5 font-mono text-[11px] font-extrabold transition-all"
          :class="
            activePresetId === preset.id
              ? 'border-[#D8FF00] bg-[#D8FF00] text-[#0B0B0D]'
              : 'border-[#F5F2E8]/35 bg-[#151519] text-[#F5F2E8] hover:border-[#00F0A8] hover:text-[#00F0A8]'
          "
          @click="$emit('loadPreset', preset)"
        >
          {{ preset.code }} · {{ preset.name }} ({{ preset.zhName }})
        </button>
      </div>
    </div>
  </header>
</template>
