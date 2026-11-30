<script setup lang="ts">
import { computed, ref } from 'vue'

interface PalettePreset {
  name: string
  bg: string
  text: string
  badgeBg: string
  badgeText: string
  shadow: string
}

const presets: PalettePreset[] = [
  { name: 'ACID LIME', bg: '#D8FF00', text: '#0B0B0D', badgeBg: '#0B0B0D', badgeText: '#D8FF00', shadow: '#0B0B0D' },
  { name: 'VERMILION', bg: '#FF3D00', text: '#F5F2E8', badgeBg: '#FFE100', badgeText: '#0B0B0D', shadow: '#0B0B0D' },
  { name: 'COBALT', bg: '#1B4DFF', text: '#F5F2E8', badgeBg: '#00F0A8', badgeText: '#0B0B0D', shadow: '#0B0B0D' },
  { name: 'HYPER MINT', bg: '#00F0A8', text: '#0B0B0D', badgeBg: '#FF3D8B', badgeText: '#0B0B0D', shadow: '#0B0B0D' },
  { name: 'HOT PINK', bg: '#FF3D8B', text: '#0B0B0D', badgeBg: '#D8FF00', badgeText: '#0B0B0D', shadow: '#0B0B0D' },
  { name: 'VOID INK', bg: '#0B0B0D', text: '#D8FF00', badgeBg: '#FF3D00', badgeText: '#F5F2E8', shadow: '#D8FF00' },
]

type PatternKind = 'NONE' | 'GRID' | 'HALFTONE' | 'STRIPES'

const headline = ref('dorksense')
const tagline = ref('RAW CODE × LOUD INTERFACES // 2026')
const selectedPreset = ref<PalettePreset>(presets[0]!)
const shadowOffset = ref(10)
const borderWidth = ref(4)
const tiltAngle = ref(-2)
const pattern = ref<PatternKind>('HALFTONE')
const activeStamp = ref('★ 100% RAW')
const copied = ref(false)
const shaking = ref(false)

const stamps = ['★ 100% RAW', '⚡ VUE 3 LAB', 'NO BLUR ALLOWED', 'ISSUE // 026']
const sampleHeadlines = ['dorksense', 'NO POLITE UI', 'PURE VOLTAGE', 'BREAK GRIDS', 'RAW PIXELS']

const previewStyle = computed(() => ({
  backgroundColor: selectedPreset.value.bg,
  color: selectedPreset.value.text,
  borderWidth: `${borderWidth.value}px`,
  borderStyle: 'solid',
  borderColor: '#0B0B0D',
  boxShadow: `${shadowOffset.value}px ${shadowOffset.value}px 0px 0px ${selectedPreset.value.shadow}`,
  transform: `rotate(${tiltAngle.value}deg)`,
}))

const generatedTailwind = computed(
  () =>
    `border-[${borderWidth.value}px] border-[#0B0B0D] bg-[${selectedPreset.value.bg}] text-[${selectedPreset.value.text}] shadow-[${shadowOffset.value}px_${shadowOffset.value}px_0_#0B0B0D] rotate-[${tiltAngle.value}deg]`,
)

function randomizeChaos() {
  const randomItem = <T,>(arr: T[]): T => arr[Math.floor(Math.random() * arr.length)]!
  selectedPreset.value = randomItem(presets)
  headline.value = randomItem(sampleHeadlines)
  activeStamp.value = randomItem(stamps)
  pattern.value = randomItem<PatternKind>(['NONE', 'GRID', 'HALFTONE', 'STRIPES'])
  shadowOffset.value = Math.floor(4 + Math.random() * 14)
  borderWidth.value = Math.floor(2 + Math.random() * 5)
  tiltAngle.value = Math.floor(-6 + Math.random() * 13)
  shaking.value = true
  setTimeout(() => {
    shaking.value = false
  }, 240)
}

async function copyClasses() {
  try {
    await navigator.clipboard.writeText(generatedTailwind.value)
  } catch {
    // Fallback ignored in restricted environments
  }
  copied.value = true
  setTimeout(() => {
    copied.value = false
  }, 1800)
}
</script>

<template>
  <section id="playground" class="border-b-[3px] border-[#0B0B0D] bg-[#FFE100] py-16 sm:py-24">
    <div class="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10">
      <!-- Header -->
      <div class="ds-reveal mb-10 flex flex-col justify-between gap-6 md:flex-row md:items-end">
        <div>
          <span class="brutal-box-sm inline-block bg-[#0B0B0D] px-3 py-1 font-mono text-xs font-extrabold tracking-widest text-[#00F0A8]">
            03 // INTERACTIVE CHAOS PLAYGROUND
          </span>
          <h2 class="mt-4 font-['Syne','Archivo_Black',sans-serif] text-4xl leading-[0.95] font-extrabold tracking-tight text-[#0B0B0D] sm:text-6xl">
            BUILD YOUR OWN<br />BRUTAL POSTER
          </h2>
        </div>

        <button
          type="button"
          class="brutal-btn inline-flex cursor-pointer items-center gap-2 self-start bg-[#FF3D00] px-5 py-3.5 font-mono text-sm font-extrabold tracking-wider text-[#F5F2E8] md:self-auto"
          @click="randomizeChaos"
        >
          <span>🎲 RANDOMIZE CHAOS // 一键随机</span>
        </button>
      </div>

      <!-- Sandbox Grid -->
      <div class="grid gap-8 lg:grid-cols-12">
        <!-- Left Controls Panel -->
        <div class="ds-reveal brutal-box-lg bg-[#F5F2E8] p-6 lg:col-span-5" data-reveal="left">
          <div class="space-y-5">
            <!-- Headline Input -->
            <div>
              <label for="ds-headline-input" class="block font-mono text-xs font-extrabold tracking-wider uppercase">
                POSTER HEADLINE // 主标题文字
              </label>
              <input
                id="ds-headline-input"
                v-model="headline"
                type="text"
                maxlength="24"
                class="mt-2 w-full border-[3px] border-[#0B0B0D] bg-white px-3.5 py-2.5 font-['Syne',sans-serif] text-lg font-extrabold text-[#0B0B0D] focus:bg-[#D8FF00] focus:outline-none"
              />
            </div>

            <!-- Tagline Input -->
            <div>
              <label for="ds-tagline-input" class="block font-mono text-xs font-extrabold tracking-wider uppercase">
                SUBTITLE // 副标编号
              </label>
              <input
                id="ds-tagline-input"
                v-model="tagline"
                type="text"
                maxlength="44"
                class="mt-2 w-full border-[3px] border-[#0B0B0D] bg-white px-3.5 py-2 font-mono text-xs font-bold text-[#0B0B0D] focus:bg-[#00F0A8] focus:outline-none"
              />
            </div>

            <!-- Color Presets -->
            <div>
              <span class="block font-mono text-xs font-extrabold tracking-wider uppercase">
                COLOR VOLTAGE // 高电压配色
              </span>
              <div class="mt-2 grid grid-cols-3 gap-2">
                <button
                  v-for="preset in presets"
                  :key="preset.name"
                  type="button"
                  class="cursor-pointer border-[2.5px] border-[#0B0B0D] px-2 py-2 font-mono text-[10px] font-extrabold transition-transform"
                  :class="
                    selectedPreset.name === preset.name
                      ? 'translate-x-[-2px] translate-y-[-2px] shadow-[4px_4px_0_#0B0B0D] ring-2 ring-[#0B0B0D]'
                      : 'opacity-85 hover:opacity-100'
                  "
                  :style="{ backgroundColor: preset.bg, color: preset.text }"
                  @click="selectedPreset = preset"
                >
                  {{ preset.name }}
                </button>
              </div>
            </div>

            <!-- Sliders -->
            <div class="grid gap-4 sm:grid-cols-3">
              <div>
                <label for="ds-shadow" class="flex justify-between font-mono text-[11px] font-extrabold">
                  <span>SHADOW</span>
                  <span>{{ shadowOffset }}px</span>
                </label>
                <input
                  id="ds-shadow"
                  v-model.number="shadowOffset"
                  type="range"
                  min="0"
                  max="20"
                  class="mt-1.5 w-full accent-[#FF3D00]"
                />
              </div>

              <div>
                <label for="ds-border" class="flex justify-between font-mono text-[11px] font-extrabold">
                  <span>BORDER</span>
                  <span>{{ borderWidth }}px</span>
                </label>
                <input
                  id="ds-border"
                  v-model.number="borderWidth"
                  type="range"
                  min="2"
                  max="8"
                  class="mt-1.5 w-full accent-[#1B4DFF]"
                />
              </div>

              <div>
                <label for="ds-tilt" class="flex justify-between font-mono text-[11px] font-extrabold">
                  <span>TILT</span>
                  <span>{{ tiltAngle }}°</span>
                </label>
                <input
                  id="ds-tilt"
                  v-model.number="tiltAngle"
                  type="range"
                  min="-8"
                  max="8"
                  class="mt-1.5 w-full accent-[#0B0B0D]"
                />
              </div>
            </div>

            <!-- Texture & Stamp Selector -->
            <div class="grid gap-4 sm:grid-cols-2">
              <div>
                <span class="block font-mono text-[11px] font-extrabold tracking-wider">TEXTURE // 纹理</span>
                <div class="mt-2 grid grid-cols-2 gap-1.5">
                  <button
                    v-for="p in (['NONE', 'GRID', 'HALFTONE', 'STRIPES'] as PatternKind[])"
                    :key="p"
                    type="button"
                    class="cursor-pointer border-2 border-[#0B0B0D] py-1.5 font-mono text-[10px] font-extrabold"
                    :class="pattern === p ? 'bg-[#0B0B0D] text-[#D8FF00]' : 'bg-white text-[#0B0B0D]'"
                    @click="pattern = p"
                  >
                    {{ p }}
                  </button>
                </div>
              </div>

              <div>
                <span class="block font-mono text-[11px] font-extrabold tracking-wider">STAMP // 印章</span>
                <div class="mt-2 grid grid-cols-2 gap-1.5">
                  <button
                    v-for="s in stamps"
                    :key="s"
                    type="button"
                    class="cursor-pointer border-2 border-[#0B0B0D] px-1.5 py-1.5 font-mono text-[10px] font-extrabold truncate"
                    :class="activeStamp === s ? 'bg-[#00F0A8] text-[#0B0B0D]' : 'bg-white text-[#0B0B0D]'"
                    @click="activeStamp = s"
                  >
                    {{ s }}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Right Live Interactive Poster Stage -->
        <div class="ds-reveal flex flex-col gap-5 lg:col-span-7" data-reveal="right">
          <div
            class="brutal-box-lg relative flex min-h-[380px] flex-1 items-center justify-center overflow-hidden bg-[#F5F2E8] bg-grid-paper p-8 sm:min-h-[440px] sm:p-12"
          >
            <!-- Decorative corner markers -->
            <span class="absolute top-3 left-3 font-mono text-[10px] font-extrabold text-[#0B0B0D]/60">
              LIVE PREVIEW // 1:1
            </span>
            <span class="absolute top-3 right-3 font-mono text-[10px] font-extrabold text-[#0B0B0D]/60">
              VUE REACTIVE ENGINE
            </span>

            <!-- Generated Brutalist Card -->
            <div
              class="relative w-full max-w-lg overflow-hidden p-7 transition-all duration-200 sm:p-10"
              :class="{ 'scale-95': shaking }"
              :style="previewStyle"
            >
              <!-- Optional Pattern Overlay -->
              <div
                v-if="pattern !== 'NONE'"
                class="pointer-events-none absolute inset-0 opacity-25"
                :class="{
                  'bg-grid-paper': pattern === 'GRID',
                  'bg-halftone': pattern === 'HALFTONE',
                  'bg-stripes': pattern === 'STRIPES',
                }"
                aria-hidden="true"
              />

              <div class="relative z-10">
                <div class="flex items-center justify-between gap-3">
                  <span
                    class="inline-block border-2 border-[#0B0B0D] px-3 py-1 font-mono text-xs font-extrabold tracking-widest"
                    :style="{
                      backgroundColor: selectedPreset.badgeBg,
                      color: selectedPreset.badgeText,
                    }"
                  >
                    {{ activeStamp }}
                  </span>
                  <span class="font-mono text-xs font-extrabold opacity-80">NO. 0042</span>
                </div>

                <div class="mt-6 break-words font-['Syne','Archivo_Black',sans-serif] text-4xl leading-[0.92] font-extrabold tracking-tight sm:text-6xl">
                  {{ headline || 'dorksense' }}
                </div>

                <div class="mt-5 border-t-[3px] border-current pt-4 font-mono text-xs font-extrabold tracking-wider sm:text-sm">
                  {{ tagline || 'RAW CODE × LOUD INTERFACES' }}
                </div>
              </div>
            </div>
          </div>

          <!-- Tailwind Snippet Bar -->
          <div class="brutal-box flex flex-col items-stretch justify-between gap-3 bg-[#0B0B0D] p-4 sm:flex-row sm:items-center">
            <code class="overflow-x-auto font-mono text-xs font-bold text-[#00F0A8]">
              {{ generatedTailwind }}
            </code>
            <button
              type="button"
              class="brutal-btn shrink-0 cursor-pointer bg-[#D8FF00] px-4 py-2 font-mono text-xs font-extrabold text-[#0B0B0D]"
              @click="copyClasses"
            >
              {{ copied ? '✓ COPIED!' : 'COPY TAILWIND' }}
            </button>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>
