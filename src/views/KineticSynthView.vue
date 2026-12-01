<script setup lang="ts">
import { computed } from 'vue'
import { RouterLink } from 'vue-router'
import { useSynthStudio } from '@/composables/useSynthStudio'
import { WAVEFORM_OPTIONS } from '@/types/synth'
import SynthFader from '@/components/synth/SynthFader.vue'
import SynthKnob from '@/components/synth/SynthKnob.vue'
import SynthNavbar from '@/components/synth/SynthNavbar.vue'
import SynthOscilloscope from '@/components/synth/SynthOscilloscope.vue'
import SynthPadDeck from '@/components/synth/SynthPadDeck.vue'
import SynthPatchModal from '@/components/synth/SynthPatchModal.vue'
import SynthPhysicsStage from '@/components/synth/SynthPhysicsStage.vue'
import SynthSequencer from '@/components/synth/SynthSequencer.vue'

defineOptions({ name: 'KineticSynthView' })

const {
  activePresetId,
  params,
  scaleId,
  octaveShift,
  scopeMode,
  muted,
  audioReady,
  patchModalOpen,
  bpm,
  isPlaying,
  currentStep,
  steps,
  pads,
  activePadIndices,
  triggerCount,
  lastFeedback,
  lastTrigger,
  triggerPad,
  updateParam,
  setWaveform,
  setScale,
  shiftOctave,
  loadPreset,
  randomizePatch,
  toggleSequencer,
  toggleStep,
  cycleStepPad,
  toggleStepAccent,
  randomizePattern,
  clearPattern,
  toggleMute,
  readLiveAnalyser,
  exportPatchJson,
} = useSynthStudio()

const patchJson = computed(() => (patchModalOpen.value ? exportPatchJson() : ''))

function formatHz(val: number): string {
  if (val >= 1000) return `${(val / 1000).toFixed(1)}k`
  return `${Math.round(val)}Hz`
}

function formatMs(val: number): string {
  return val < 1 ? `${Math.round(val * 1000)}ms` : `${val.toFixed(2)}s`
}
</script>

<template>
  <div id="synth-top" class="min-h-screen bg-[#F5F2E8] bg-grid-paper text-[#0B0B0D]">
    <a
      href="#synth-rack"
      class="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[200] focus:border-[3px] focus:border-[#0B0B0D] focus:bg-[#D8FF00] focus:px-4 focus:py-2 focus:font-mono focus:text-xs focus:font-extrabold focus:text-[#0B0B0D]"
    >
      跳至模块化合成器主面板
    </a>

    <SynthNavbar
      :active-preset-id="activePresetId"
      :muted="muted"
      :audio-ready="audioReady"
      :is-playing="isPlaying"
      :trigger-count="triggerCount"
      @load-preset="loadPreset"
      @randomize-patch="randomizePatch"
      @toggle-mute="toggleMute"
      @open-patch-modal="patchModalOpen = true"
    />

    <main id="synth-rack" class="mx-auto max-w-[1440px] px-4 py-6 sm:px-6 sm:py-8 lg:px-10">
      <!-- Compact Hardware Header Banner -->
      <section class="brutal-box-lg mb-6 bg-[#D8FF00] p-5 sm:p-6">
        <div class="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
          <div class="min-w-0 flex-1">
            <div class="flex flex-wrap items-center gap-2">
              <span
                class="border-2 border-[#0B0B0D] bg-[#0B0B0D] px-2.5 py-0.5 font-mono text-[11px] font-extrabold tracking-widest text-[#D8FF00]"
              >
                EXP-01 // AUDIO / TOYS
              </span>
              <span
                class="border-2 border-[#0B0B0D] bg-[#F5F2E8] px-2.5 py-0.5 font-mono text-[11px] font-extrabold text-[#0B0B0D]"
              >
                WEB AUDIO SYNTH ENGINE
              </span>
              <span
                class="border-2 border-[#0B0B0D] bg-[#00F0A8] px-2.5 py-0.5 font-mono text-[11px] font-extrabold text-[#0B0B0D]"
              >
                SPRING PHYSICS CONTROLS
              </span>
            </div>

            <h1
              class="mt-3 font-['Syne','Archivo_Black',sans-serif] text-3xl leading-[0.95] font-extrabold tracking-tight text-[#0B0B0D] sm:text-5xl"
            >
              KINETIC SYNTH 09
              <span
                class="mt-1 block font-sans text-lg font-extrabold tracking-normal text-[#0B0B0D]/85 sm:ml-3 sm:inline sm:text-2xl"
              >
                浏览器音乐合成器玩具
              </span>
            </h1>
          </div>

          <!-- Live Console Status Readout (fixed width & line height to prevent banner height jitter) -->
          <div
            data-synth-feedback
            class="w-full shrink-0 border-[3px] border-[#0B0B0D] bg-[#0B0B0D] px-4 py-2.5 font-mono text-xs font-bold text-[#D8FF00] lg:w-[400px]"
            role="status"
            aria-live="polite"
          >
            <div class="h-4 leading-4 text-[10px] tracking-widest text-[#00F0A8]">
              TELEMETRY // LIVE SIGNAL
            </div>
            <div class="mt-1 h-5 truncate leading-5 tabular-nums">{{ lastFeedback }}</div>
          </div>
        </div>
      </section>

      <!-- Row 1: Vector Oscilloscope + Modular Knob/Fader Rack -->
      <div class="grid gap-6 lg:grid-cols-12">
        <!-- Left 5 cols: 60fps Vector Oscilloscope -->
        <div class="lg:col-span-5">
          <SynthOscilloscope
            :params="params"
            :scope-mode="scopeMode"
            :last-trigger="lastTrigger"
            :is-playing="isPlaying"
            :read-live-analyser="readLiveAnalyser"
            @update:scope-mode="(m) => (scopeMode = m)"
          />
        </div>

        <!-- Right 7 cols: Modular Controls (VCO + VCF/SPRING + ENV/DELAY) -->
        <section
          class="brutal-box flex flex-col justify-between gap-5 bg-[#F5F2E8] p-4 sm:p-5 lg:col-span-7"
          aria-label="模块化旋钮与包络推子面板"
        >
          <!-- Module 01: VCO + Waveform Selector -->
          <div
            class="grid gap-4 border-b-[3px] border-[#0B0B0D] pb-4 md:grid-cols-12 md:items-center"
          >
            <div class="md:col-span-6">
              <div class="mb-2 font-mono text-[10px] font-extrabold tracking-widest text-[#FF3D00]">
                01 // VCO OSCILLATOR 振荡器波形
              </div>
              <div class="grid grid-cols-4 gap-2" role="group" aria-label="振荡器波形选择">
                <button
                  v-for="wf in WAVEFORM_OPTIONS"
                  :key="wf.id"
                  type="button"
                  :data-waveform-btn="wf.id"
                  class="brutal-btn flex cursor-pointer flex-col items-center gap-1 px-2 py-2 font-mono text-[11px] font-extrabold"
                  :class="
                    params.waveform === wf.id
                      ? 'bg-[#0B0B0D] text-[#D8FF00]'
                      : 'bg-[#EDE8D5] text-[#0B0B0D] hover:bg-[#D8FF00]'
                  "
                  :aria-pressed="params.waveform === wf.id"
                  @click="setWaveform(wf.id)"
                >
                  <svg viewBox="0 0 28 20" class="h-5 w-7" aria-hidden="true">
                    <path
                      :d="wf.path"
                      fill="none"
                      stroke="currentColor"
                      stroke-width="2.6"
                      stroke-linecap="square"
                      stroke-linejoin="miter"
                    />
                  </svg>
                  <span>{{ wf.label }}</span>
                </button>
              </div>
            </div>

            <div class="flex items-center justify-around gap-3 md:col-span-6">
              <SynthKnob
                label="DETUNE"
                zh-label="失谐"
                :model-value="params.detune"
                :min="-50"
                :max="50"
                :step="1"
                :default-value="12"
                unit="¢"
                accent-color="#D8FF00"
                :spring-tension="params.springTension"
                @update:model-value="(v) => updateParam('detune', v)"
              />
              <SynthKnob
                label="SUB MIX"
                zh-label="次低频"
                :model-value="params.subMix"
                :min="0"
                :max="100"
                :step="1"
                :default-value="40"
                unit="%"
                accent-color="#00F0A8"
                :spring-tension="params.springTension"
                @update:model-value="(v) => updateParam('subMix', v)"
              />
              <SynthKnob
                label="SPRING K"
                zh-label="弹簧张力"
                :model-value="params.springTension"
                :min="120"
                :max="420"
                :step="5"
                :default-value="290"
                unit="N"
                accent-color="#FFE100"
                :spring-tension="params.springTension"
                @update:model-value="(v) => updateParam('springTension', v)"
              />
            </div>
          </div>

          <!-- Module 02 + 03: VCF/Drive Knobs + ADSR Spring Faders -->
          <div class="grid gap-5 md:grid-cols-12 md:items-center">
            <!-- VCF & Drive & Delay Knobs -->
            <div class="md:col-span-7">
              <div
                class="mb-2.5 font-mono text-[10px] font-extrabold tracking-widest text-[#1B4DFF]"
              >
                02 // VCF FILTER · DRIVE · ECHO 滤波与空间
              </div>
              <div class="grid grid-cols-2 gap-y-4 sm:grid-cols-4">
                <SynthKnob
                  label="CUTOFF"
                  zh-label="截止频率"
                  :model-value="params.cutoff"
                  :min="120"
                  :max="12000"
                  :step="40"
                  :default-value="1450"
                  accent-color="#FF3D00"
                  :spring-tension="params.springTension"
                  :format-value="formatHz"
                  @update:model-value="(v) => updateParam('cutoff', v)"
                />
                <SynthKnob
                  label="RESO Q"
                  zh-label="共振峰"
                  :model-value="params.resonance"
                  :min="0.5"
                  :max="18"
                  :step="0.5"
                  :default-value="8"
                  accent-color="#1B4DFF"
                  :spring-tension="params.springTension"
                  @update:model-value="(v) => updateParam('resonance', v)"
                />
                <SynthKnob
                  label="DRIVE"
                  zh-label="过载饱和"
                  :model-value="params.drive"
                  :min="0"
                  :max="100"
                  :step="2"
                  :default-value="40"
                  unit="%"
                  accent-color="#FF3D8B"
                  :spring-tension="params.springTension"
                  @update:model-value="(v) => updateParam('drive', v)"
                />
                <SynthKnob
                  label="DELAY"
                  zh-label="反馈延迟"
                  :model-value="params.delayMix"
                  :min="0"
                  :max="75"
                  :step="1"
                  :default-value="28"
                  unit="%"
                  accent-color="#00F0A8"
                  :spring-tension="params.springTension"
                  @update:model-value="(v) => updateParam('delayMix', v)"
                />
              </div>
            </div>

            <!-- ADSR Spring Faders -->
            <div
              class="border-t-[3px] border-[#0B0B0D] pt-4 md:col-span-5 md:border-t-0 md:border-l-[3px] md:pt-0 md:pl-5"
            >
              <div
                class="mb-2.5 font-mono text-[10px] font-extrabold tracking-widest text-[#0B0B0D]"
              >
                03 // ADSR ENVELOPE 弹簧推子
              </div>
              <div class="flex items-end justify-between gap-2">
                <SynthFader
                  label="ATK"
                  :model-value="params.attack"
                  :min="0.005"
                  :max="0.6"
                  :step="0.005"
                  accent-color="#D8FF00"
                  :spring-tension="params.springTension"
                  :format-value="formatMs"
                  @update:model-value="(v) => updateParam('attack', v)"
                />
                <SynthFader
                  label="DEC"
                  :model-value="params.decay"
                  :min="0.04"
                  :max="1.1"
                  :step="0.02"
                  accent-color="#00F0A8"
                  :spring-tension="params.springTension"
                  :format-value="formatMs"
                  @update:model-value="(v) => updateParam('decay', v)"
                />
                <SynthFader
                  label="SUS"
                  :model-value="params.sustain"
                  :min="0"
                  :max="100"
                  :step="2"
                  unit="%"
                  accent-color="#FFE100"
                  :spring-tension="params.springTension"
                  @update:model-value="(v) => updateParam('sustain', v)"
                />
                <SynthFader
                  label="REL"
                  :model-value="params.release"
                  :min="0.05"
                  :max="1.4"
                  :step="0.02"
                  accent-color="#FF3D00"
                  :spring-tension="params.springTension"
                  :format-value="formatMs"
                  @update:model-value="(v) => updateParam('release', v)"
                />
              </div>
            </div>
          </div>
        </section>
      </div>

      <!-- Row 2: Trigger Pads + 8-Step Sequencer & 2D Physics Bounce Chamber -->
      <div class="mt-6 grid gap-6 lg:grid-cols-12">
        <div class="flex flex-col gap-6 lg:col-span-7">
          <SynthPadDeck
            :pads="pads"
            :active-pad-indices="activePadIndices"
            :scale-id="scaleId"
            :octave-shift="octaveShift"
            :spring-tension="params.springTension"
            @trigger-pad="({ index, velocity, source }) => triggerPad(index, { velocity, source })"
            @select-scale="setScale"
            @shift-octave="shiftOctave"
          />

          <SynthSequencer
            :steps="steps"
            :pads="pads"
            :bpm="bpm"
            :is-playing="isPlaying"
            :current-step="currentStep"
            @toggle-play="toggleSequencer"
            @update:bpm="(v) => (bpm = v)"
            @toggle-step="toggleStep"
            @cycle-step-pad="cycleStepPad"
            @toggle-step-accent="toggleStepAccent"
            @randomize-pattern="randomizePattern"
            @clear-pattern="clearPattern"
          />
        </div>

        <div class="lg:col-span-5">
          <SynthPhysicsStage
            :spring-tension="params.springTension"
            @bounce-trigger="
              ({ padIndex, velocity, userGesture }) =>
                triggerPad(padIndex, { velocity, source: 'physics', holdMs: 140, userGesture })
            "
          />
        </div>
      </div>
    </main>

    <footer class="mt-10 border-t-[3px] border-[#0B0B0D] bg-[#D8FF00] py-7 text-[#0B0B0D]">
      <div
        class="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-4 px-4 font-mono text-xs font-extrabold sm:px-6 lg:px-10"
      >
        <div>DORKSENSE // EXP-01 · KINETIC SYNTH 09 浏览器音乐合成器玩具</div>
        <div class="flex flex-wrap items-center gap-3">
          <a href="#synth-top" class="underline underline-offset-4">返回顶部 ↑</a>
          <RouterLink to="/" class="brutal-btn bg-[#0B0B0D] px-3.5 py-1.5 text-[#D8FF00]">
            ← 返回 DORKSENSE 主页
          </RouterLink>
        </div>
      </div>
    </footer>

    <SynthPatchModal
      :open="patchModalOpen"
      :active-preset-id="activePresetId"
      :scale-id="scaleId"
      :bpm="bpm"
      :params="params"
      :patch-json="patchJson"
      @close="patchModalOpen = false"
    />
  </div>
</template>
