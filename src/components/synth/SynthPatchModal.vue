<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref } from 'vue'
import type { PresetId, ScaleId, SynthParams } from '@/types/synth'

const props = defineProps<{
  open: boolean
  activePresetId: PresetId | 'custom'
  scaleId: ScaleId
  bpm: number
  params: SynthParams
  patchJson: string
}>()

const emit = defineEmits<{
  close: []
}>()

const copied = ref(false)
let copyTimer: ReturnType<typeof setTimeout> | null = null

const summaryTags = computed(() => [
  `WAVE: ${props.params.waveform.toUpperCase()}`,
  `CUTOFF: ${Math.round(props.params.cutoff)}Hz`,
  `RESO: Q${props.params.resonance.toFixed(1)}`,
  `SPRING: ${Math.round(props.params.springTension)} N/m`,
  `BPM: ${props.bpm}`,
])

async function copyPatch() {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(props.patchJson)
    }
    copied.value = true
    if (copyTimer) clearTimeout(copyTimer)
    copyTimer = setTimeout(() => {
      copied.value = false
    }, 1800)
  } catch {
    copied.value = false
  }
}

function onKeyDown(e: KeyboardEvent) {
  if (e.key === 'Escape' && props.open) {
    emit('close')
  }
}

onMounted(() => window.addEventListener('keydown', onKeyDown))
onUnmounted(() => {
  window.removeEventListener('keydown', onKeyDown)
  if (copyTimer) clearTimeout(copyTimer)
})
</script>

<template>
  <Teleport to="body">
    <div
      v-if="open"
      class="fixed inset-0 z-[120] flex items-center justify-center bg-[#0B0B0D]/80 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label="KINETIC SYNTH 09 音色档案与导出"
      @click.self="emit('close')"
    >
      <div class="brutal-box-lg max-h-[90vh] w-full max-w-2xl overflow-y-auto bg-[#F5F2E8] text-[#0B0B0D]">
        <div class="flex items-center justify-between border-b-[3px] border-[#0B0B0D] bg-[#D8FF00] px-5 py-3">
          <span class="font-mono text-xs font-extrabold tracking-widest">
            PATCH SHEET // KINETIC SYNTH 09 — {{ activePresetId.toUpperCase() }}
          </span>
          <button
            type="button"
            class="brutal-btn cursor-pointer bg-[#FF3D00] px-3 py-1 font-mono text-xs font-extrabold text-[#F5F2E8]"
            @click="emit('close')"
          >
            关闭 [ESC]
          </button>
        </div>

        <div class="p-5 sm:p-6">
          <div class="flex flex-wrap gap-2">
            <span
              v-for="tag in summaryTags"
              :key="tag"
              class="border-2 border-[#0B0B0D] bg-[#0B0B0D] px-2.5 py-1 font-mono text-[11px] font-extrabold text-[#D8FF00]"
            >
              {{ tag }}
            </span>
          </div>

          <div class="mt-4">
            <div class="mb-2 flex items-center justify-between">
              <span class="font-mono text-xs font-extrabold tracking-wider">
                PATCH JSON // 当前模块参数快照
              </span>
              <button
                type="button"
                data-copy-patch
                class="brutal-btn cursor-pointer px-3 py-1 font-mono text-xs font-extrabold"
                :class="copied ? 'bg-[#00F0A8] text-[#0B0B0D]' : 'bg-[#FFE100] text-[#0B0B0D]'"
                @click="copyPatch"
              >
                {{ copied ? '✓ 已复制 JSON' : '复制音色 JSON' }}
              </button>
            </div>
            <pre
              class="max-h-72 overflow-auto border-[3px] border-[#0B0B0D] bg-[#0B0B0D] p-4 font-mono text-xs leading-relaxed text-[#D8FF00]"
            >{{ patchJson }}</pre>
          </div>
        </div>
      </div>
    </div>
  </Teleport>
</template>
