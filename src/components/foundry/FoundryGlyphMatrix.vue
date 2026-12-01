<script setup lang="ts">
import { computed } from 'vue'
import { GLYPH_SHOWCASE, type FoundryFont, type PosterTheme } from '@/types/foundry'

const props = defineProps<{
  currentFont: FoundryFont
  currentTheme: PosterTheme
  inspectedGlyph: string
  effectiveWeight: number
  effectiveWidth: number
  effectiveSlant: number
}>()

const emit = defineEmits<{
  'update:inspectedGlyph': [glyph: string]
  appendGlyph: [glyph: string]
}>()

const unicodeHex = computed(() => {
  const cp = props.inspectedGlyph.codePointAt(0) ?? 65
  return `U+${cp.toString(16).toUpperCase().padStart(4, '0')}`
})

const glyphPreviewStyle = computed(() => ({
  fontFamily: props.currentFont.fontFamily,
  fontWeight: props.effectiveWeight,
  fontVariationSettings: `'wght' ${props.effectiveWeight}, 'wdth' ${props.effectiveWidth}, 'slnt' ${props.effectiveSlant}`,
  transform: `skewX(${props.effectiveSlant}deg) scaleX(${(props.effectiveWidth / 100).toFixed(3)})`,
}))
</script>

<template>
  <section id="foundry-glyphs" class="border-t-[3px] border-[#0B0B0D] bg-[#EDE8D5] py-12">
    <div class="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10">
      <div class="mb-7 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div>
          <span class="brutal-box-sm inline-block bg-[#D8FF00] px-3 py-1 font-mono text-xs font-extrabold tracking-widest text-[#0B0B0D]">
            03 // GLYPH ANATOMY LAB
          </span>
          <h2 class="mt-3 font-['Syne','Archivo_Black',sans-serif] text-3xl leading-[0.95] font-extrabold tracking-tight text-[#0B0B0D] sm:text-5xl">
            字形解剖显微镜
          </h2>
        </div>

        <p class="font-mono text-xs font-bold text-[#0B0B0D]/75">
          点击任意字符查看基线、X-Height 与实时轴变形，或直接追加至上方海报试打台
        </p>
      </div>

      <div class="grid gap-6 lg:grid-cols-12">
        <!-- Left 5 cols: Giant Glyph Microscope -->
        <div
          class="brutal-box-lg relative flex min-h-[340px] flex-col justify-between overflow-hidden lg:col-span-5"
          :style="{ backgroundColor: currentTheme.bg, color: currentTheme.fg }"
        >
          <div class="flex items-center justify-between border-b-[3px] border-[#0B0B0D] bg-[#0B0B0D] px-4 py-2 font-mono text-[11px] font-extrabold text-[#D8FF00]">
            <span>{{ currentFont.name }} // SPECIMEN</span>
            <span class="tabular-nums">{{ unicodeHex }}</span>
          </div>

          <!-- Typographic Metric Guides + Giant Glyph -->
          <div class="relative flex flex-1 items-center justify-center px-6 py-8">
            <!-- Cap Height Line -->
            <div class="pointer-events-none absolute right-0 left-0 top-[22%] border-t border-dashed border-current/45">
              <span class="ml-2 bg-[#0B0B0D] px-1 font-mono text-[9px] font-bold text-[#D8FF00]">
                CAP 720
              </span>
            </div>
            <!-- X-Height Line -->
            <div class="pointer-events-none absolute right-0 left-0 top-[42%] border-t border-dashed border-current/35">
              <span class="ml-2 bg-[#0B0B0D] px-1 font-mono text-[9px] font-bold text-[#00F0A8]">
                X-HT 510
              </span>
            </div>
            <!-- Baseline -->
            <div class="pointer-events-none absolute right-0 left-0 top-[76%] border-t-2 border-current/60">
              <span class="ml-2 bg-[#FF3D00] px-1 font-mono text-[9px] font-extrabold text-[#F5F2E8]">
                BASE 0
              </span>
            </div>

            <div
              data-inspected-glyph
              class="relative z-10 text-[168px] leading-none select-none sm:text-[196px]"
              :style="glyphPreviewStyle"
            >
              {{ inspectedGlyph }}
            </div>
          </div>

          <div class="flex flex-wrap items-center justify-between gap-2 border-t-[3px] border-[#0B0B0D] bg-[#F5F2E8] px-4 py-3 text-[#0B0B0D]">
            <span class="font-mono text-[11px] font-extrabold tabular-nums">
              WGHT {{ effectiveWeight }} · WDTH {{ Math.round(effectiveWidth) }}% · SLNT {{ effectiveSlant }}°
            </span>

            <button
              type="button"
              data-append-glyph
              class="brutal-btn cursor-pointer bg-[#0B0B0D] px-3 py-1.5 font-mono text-[11px] font-extrabold text-[#D8FF00]"
              @click="emit('appendGlyph', inspectedGlyph)"
            >
              + 追加「{{ inspectedGlyph }}」至海报
            </button>
          </div>
        </div>

        <!-- Right 7 cols: Brutalist Clickable Glyph Matrix -->
        <div class="brutal-box bg-[#F5F2E8] p-4 sm:p-5 lg:col-span-7">
          <div class="grid grid-cols-4 gap-2 sm:grid-cols-8">
            <button
              v-for="ch in GLYPH_SHOWCASE"
              :key="ch"
              type="button"
              :data-glyph-cell="ch"
              class="flex h-16 cursor-pointer items-center justify-center border-[2.5px] border-[#0B0B0D] text-2xl transition-all sm:h-[72px] sm:text-3xl"
              :class="
                inspectedGlyph === ch
                  ? '-translate-y-0.5 bg-[#0B0B0D] text-[#D8FF00] shadow-[4px_4px_0_#FF3D8B]'
                  : 'bg-[#EDE8D5] text-[#0B0B0D] hover:bg-[#D8FF00]'
              "
              :style="{
                fontFamily: currentFont.fontFamily,
                fontWeight: effectiveWeight,
              }"
              :aria-pressed="inspectedGlyph === ch"
              @click="emit('update:inspectedGlyph', ch)"
            >
              {{ ch }}
            </button>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>
