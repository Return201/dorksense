<script setup lang="ts">
import type { SequencerStep, SynthPadItem } from '@/types/synth'

defineProps<{
  steps: SequencerStep[]
  pads: SynthPadItem[]
  bpm: number
  isPlaying: boolean
  currentStep: number
}>()

const emit = defineEmits<{
  togglePlay: []
  'update:bpm': [value: number]
  toggleStep: [index: number]
  cycleStepPad: [index: number]
  toggleStepAccent: [index: number]
  randomizePattern: []
  clearPattern: []
}>()
</script>

<template>
  <section class="brutal-box bg-[#EDE8D5] p-4 sm:p-5" aria-label="8 步模块化音序器">
    <div class="mb-4 flex flex-wrap items-center justify-between gap-3">
      <div class="flex flex-wrap items-center gap-2.5">
        <button
          type="button"
          data-seq-play
          class="brutal-btn cursor-pointer px-4 py-2 font-mono text-xs font-extrabold tracking-wider"
          :class="isPlaying ? 'bg-[#FF3D00] text-[#F5F2E8]' : 'bg-[#D8FF00] text-[#0B0B0D]'"
          :aria-pressed="isPlaying"
          @click="emit('togglePlay')"
        >
          {{ isPlaying ? '■ STOP SEQ' : '▶ RUN 8-STEP' }}
        </button>

        <div class="flex items-center gap-2 border-[2.5px] border-[#0B0B0D] bg-[#F5F2E8] px-3 py-1.5">
          <label for="synth-bpm-slider" class="font-mono text-[11px] font-extrabold">BPM</label>
          <input
            id="synth-bpm-slider"
            :value="bpm"
            type="range"
            min="80"
            max="180"
            step="1"
            class="w-24 accent-[#0B0B0D] sm:w-28"
            @input="emit('update:bpm', Number(($event.target as HTMLInputElement).value))"
          />
          <span class="min-w-[34px] text-right font-mono text-xs font-extrabold text-[#1B4DFF] tabular-nums">
            {{ bpm }}
          </span>
        </div>
      </div>

      <div class="flex items-center gap-2">
        <button
          type="button"
          data-seq-random
          class="brutal-btn cursor-pointer bg-[#F5F2E8] px-3 py-1.5 font-mono text-[11px] font-extrabold text-[#0B0B0D] hover:bg-[#FFE100]"
          @click="emit('randomizePattern')"
        >
          随机节奏
        </button>
        <button
          type="button"
          data-seq-clear
          class="brutal-btn cursor-pointer bg-[#F5F2E8] px-3 py-1.5 font-mono text-[11px] font-extrabold text-[#0B0B0D] hover:bg-[#FF3D00] hover:text-[#F5F2E8]"
          @click="emit('clearPattern')"
        >
          清空
        </button>
      </div>
    </div>

    <!-- 8 Steps Grid -->
    <div class="grid grid-cols-4 gap-2 sm:grid-cols-8">
      <div
        v-for="step in steps"
        :key="step.index"
        :data-seq-step="step.index"
        class="flex flex-col border-[3px] border-[#0B0B0D] transition-transform"
        :class="[
          currentStep === step.index ? '-translate-y-1 shadow-[4px_4px_0_#FF3D00]' : 'shadow-[3px_3px_0_#0B0B0D]',
          step.active ? 'bg-[#0B0B0D] text-[#F5F2E8]' : 'bg-[#F5F2E8] text-[#0B0B0D]',
        ]"
      >
        <!-- Playhead LED + Step Toggle -->
        <button
          type="button"
          class="flex cursor-pointer flex-col items-center justify-center gap-1.5 px-1.5 py-2.5"
          :aria-label="`切换第 ${step.index + 1} 步开关`"
          :aria-pressed="step.active"
          @click="emit('toggleStep', step.index)"
        >
          <span
            class="h-2.5 w-full border border-[#0B0B0D]"
            :class="
              currentStep === step.index
                ? 'bg-[#FF3D00]'
                : step.active
                  ? 'bg-[#D8FF00]'
                  : 'bg-[#0B0B0D]/15'
            "
          />
          <span class="font-mono text-[10px] font-extrabold">
            0{{ step.index + 1 }}
          </span>
        </button>

        <!-- Pitch Cycle + Accent Controls -->
        <div class="grid grid-cols-2 border-t-2 border-[#0B0B0D] font-mono text-[10px] font-extrabold">
          <button
            type="button"
            class="cursor-pointer border-r-2 border-[#0B0B0D] py-1 text-center transition-colors"
            :class="step.active ? 'bg-[#1B4DFF] text-[#F5F2E8] hover:bg-[#00F0A8] hover:text-[#0B0B0D]' : 'bg-[#EDE8D5] text-[#0B0B0D]'"
            :title="`切换音高（当前 ${pads[step.padIndex]?.noteName ?? 'C3'}）`"
            @click="emit('cycleStepPad', step.index)"
          >
            {{ pads[step.padIndex]?.noteName ?? 'C3' }}
          </button>
          <button
            type="button"
            class="cursor-pointer py-1 text-center transition-colors"
            :class="step.accent ? 'bg-[#FF3D00] text-[#F5F2E8]' : 'bg-[#F5F2E8] text-[#0B0B0D]/60 hover:bg-[#FFE100] hover:text-[#0B0B0D]'"
            :aria-label="`切换第 ${step.index + 1} 步重音`"
            :aria-pressed="step.accent"
            title="重音开关 (ACCENT)"
            @click="emit('toggleStepAccent', step.index)"
          >
            {{ step.accent ? '★' : '·' }}
          </button>
        </div>
      </div>
    </div>
  </section>
</template>
