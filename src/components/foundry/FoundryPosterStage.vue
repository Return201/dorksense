<script setup lang="ts">
import { computed } from 'vue'
import {
  FOUNDRY_FONTS,
  KINETIC_MODES,
  POSTER_SPECIMENS,
  POSTER_THEMES,
  type FoundryFont,
  type FoundryFontId,
  type KineticMode,
  type PosterTheme,
  type PosterThemeId,
  type TextAlignMode,
} from '@/types/foundry'

const props = defineProps<{
  currentFont: FoundryFont
  currentTheme: PosterTheme
  kineticMode: KineticMode
  showPrintGrid: boolean
  showHalftone: boolean
  uppercase: boolean
  textAlign: TextAlignMode
  posterText: string
  posterSubtext: string
  weight: number
  width: number
  slant: number
  fontSize: number
  tracking: number
  leading: number
  effectiveWeight: number
  effectiveWidth: number
  effectiveSlant: number
  activePrice: number
  inCart: boolean
  exportNotice: string
}>()

const emit = defineEmits<{
  selectFont: [id: FoundryFontId]
  'update:themeId': [id: PosterThemeId]
  'update:kineticMode': [mode: KineticMode]
  'update:posterText': [val: string]
  'update:posterSubtext': [val: string]
  'update:weight': [val: number]
  'update:width': [val: number]
  'update:slant': [val: number]
  'update:fontSize': [val: number]
  'update:tracking': [val: number]
  'update:leading': [val: number]
  'update:textAlign': [val: TextAlignMode]
  toggleUppercase: []
  toggleHalftone: []
  toggleGrid: []
  applySpecimen: [index: number]
  resetAxes: []
  addActiveToCart: []
  openCart: []
  exportSvg: []
}>()

const headlineStyle = computed(() => {
  const stretchRatio = Number((props.effectiveWidth / 100).toFixed(3))
  return {
    fontFamily: props.currentFont.fontFamily,
    fontWeight: props.effectiveWeight,
    fontVariationSettings: `'wght' ${props.effectiveWeight}, 'wdth' ${props.effectiveWidth}, 'slnt' ${props.effectiveSlant}`,
    fontSize: `${props.fontSize}px`,
    letterSpacing: `${props.tracking}em`,
    lineHeight: props.leading,
    textAlign: props.textAlign,
    textTransform: props.uppercase ? ('uppercase' as const) : ('none' as const),
    color: props.currentTheme.fg,
    transform: `skewX(${props.effectiveSlant}deg) scaleX(${stretchRatio})`,
    transformOrigin:
      props.textAlign === 'center'
        ? 'center center'
        : props.textAlign === 'right'
          ? 'right center'
          : 'left center',
  }
})

const alignOptions: { id: TextAlignMode; label: string }[] = [
  { id: 'left', label: '左对齐' },
  { id: 'center', label: '居中' },
  { id: 'right', label: '右对齐' },
]
</script>

<template>
  <section id="foundry-stage" class="mx-auto max-w-[1440px] px-4 pt-6 sm:px-6 sm:pt-8 lg:px-10">
    <!-- Top Quick Switcher Strip (Font + Clash Swatches + Specimens) -->
    <div class="brutal-box mb-5 flex flex-col gap-3 bg-[#F5F2E8] p-4 lg:flex-row lg:items-center lg:justify-between">
      <!-- Font Family Selector -->
      <div class="flex flex-wrap items-center gap-1.5" role="group" aria-label="切换可变字体">
        <span class="mr-1 font-mono text-[10px] font-extrabold tracking-widest text-[#0B0B0D]/65">
          TYPEFACE:
        </span>
        <button
          v-for="f in FOUNDRY_FONTS"
          :key="f.id"
          type="button"
          :data-select-font="f.id"
          class="cursor-pointer border-2 border-[#0B0B0D] px-2.5 py-1 font-mono text-[11px] font-extrabold transition-colors"
          :class="
            currentFont.id === f.id
              ? 'bg-[#0B0B0D] text-[#D8FF00]'
              : 'bg-[#EDE8D5] text-[#0B0B0D] hover:bg-[#FF3D8B]'
          "
          :aria-pressed="currentFont.id === f.id"
          @click="emit('selectFont', f.id)"
        >
          {{ f.code }} · {{ f.name }}
        </button>
      </div>

      <!-- Clash Color Swatches -->
      <div class="flex flex-wrap items-center gap-2" role="group" aria-label="切换撞色海报背景">
        <span class="font-mono text-[10px] font-extrabold tracking-widest text-[#0B0B0D]/65">
          CLASH:
        </span>
        <button
          v-for="theme in POSTER_THEMES"
          :key="theme.id"
          type="button"
          :data-poster-theme="theme.id"
          :title="`${theme.name} (${theme.zhName})`"
          class="inline-flex cursor-pointer items-center gap-1.5 border-2 border-[#0B0B0D] px-2 py-1 font-mono text-[10px] font-extrabold transition-transform"
          :class="
            currentTheme.id === theme.id
              ? '-translate-y-0.5 shadow-[3px_3px_0_#0B0B0D]'
              : 'opacity-80 hover:opacity-100'
          "
          :style="{ backgroundColor: theme.bg, color: theme.fg }"
          :aria-pressed="currentTheme.id === theme.id"
          @click="emit('update:themeId', theme.id)"
        >
          <span
            class="inline-block h-2.5 w-2.5 border border-current"
            :style="{ backgroundColor: theme.accent }"
          />
          <span>{{ theme.zhName }}</span>
        </button>
      </div>
    </div>

    <!-- Main 12-Col Split: Giant Clash Poster (8 cols) + Variable Axes Dock (4 cols) -->
    <div class="grid gap-6 lg:grid-cols-12">
      <!-- Left 8 cols: Full-Impact Clash Poster Live Type Tester -->
      <div class="lg:col-span-8">
        <div
          data-poster-canvas
          class="brutal-box-lg relative flex min-h-[470px] flex-col justify-between overflow-hidden transition-colors duration-200 sm:min-h-[540px]"
          :style="{ backgroundColor: currentTheme.bg, color: currentTheme.fg }"
        >
          <!-- Optional Swiss Print Grid -->
          <div
            v-if="showPrintGrid"
            class="pointer-events-none absolute inset-0"
            :style="{
              backgroundImage: `linear-gradient(to right, ${currentTheme.gridColor} 1px, transparent 1px), linear-gradient(to bottom, ${currentTheme.gridColor} 1px, transparent 1px)`,
              backgroundSize: '44px 44px',
            }"
            aria-hidden="true"
          />

          <!-- Optional Halftone Screen Texture -->
          <div
            v-if="showHalftone"
            class="pointer-events-none absolute inset-0 bg-halftone opacity-55"
            aria-hidden="true"
          />

          <!-- Top Print Crop Strip -->
          <div
            class="relative z-10 flex flex-wrap items-center justify-between gap-2 border-b-[3px] px-4 py-3 font-mono text-[11px] font-extrabold sm:px-6"
            :style="{ borderColor: currentTheme.fg }"
          >
            <div class="flex flex-wrap items-center gap-2">
              <span
                class="border-2 border-[#0B0B0D] px-2 py-0.5"
                :style="{ backgroundColor: currentTheme.badgeBg, color: currentTheme.badgeText }"
              >
                {{ currentFont.code }} // {{ currentFont.name }}
              </span>
              <span class="opacity-85">{{ currentFont.zhName }}</span>
            </div>

            <!-- Live Fixed-Width Axis Telemetry -->
            <div class="flex flex-wrap items-center gap-2 tabular-nums">
              <span
                class="inline-block min-w-[82px] border-2 border-[#0B0B0D] px-2 py-0.5 text-center text-[10px]"
                :style="{ backgroundColor: currentTheme.accent, color: currentTheme.accentText }"
              >
                WGHT {{ effectiveWeight }}
              </span>
              <span
                class="inline-block min-w-[84px] border-2 border-[#0B0B0D] px-2 py-0.5 text-center text-[10px]"
                :style="{ backgroundColor: currentTheme.badgeBg, color: currentTheme.badgeText }"
              >
                WDTH {{ Math.round(effectiveWidth) }}%
              </span>
              <span
                class="inline-block min-w-[78px] border-2 border-[#0B0B0D] px-2 py-0.5 text-center text-[10px]"
                :style="{ backgroundColor: '#F5F2E8', color: '#0B0B0D' }"
              >
                SLNT {{ effectiveSlant }}°
              </span>
            </div>
          </div>

          <!-- Center Live Editable Giant Poster Headline -->
          <div class="relative z-10 flex flex-1 flex-col justify-center overflow-hidden px-5 py-6 sm:px-8">
            <label for="foundry-poster-input" class="sr-only">
              直接点击输入海报大标题进行 3 秒可变字体试打
            </label>
            <textarea
              id="foundry-poster-input"
              data-poster-textarea
              :value="posterText"
              rows="2"
              spellcheck="false"
              placeholder="点击这里直接试打大标题..."
              class="w-full resize-none overflow-hidden bg-transparent outline-none placeholder:opacity-45"
              :style="headlineStyle"
              @input="emit('update:posterText', ($event.target as HTMLTextAreaElement).value)"
            />

            <!-- Quick Specimen Slogan Chips -->
            <div class="mt-5 flex flex-wrap items-center gap-1.5">
              <span class="font-mono text-[10px] font-extrabold tracking-wider opacity-75">
                快捷文案:
              </span>
              <button
                v-for="(spec, idx) in POSTER_SPECIMENS"
                :key="spec.label"
                type="button"
                :data-specimen-btn="idx"
                class="cursor-pointer border-2 border-[#0B0B0D] px-2 py-0.5 font-mono text-[10px] font-extrabold transition-transform hover:-translate-y-0.5"
                :style="{ backgroundColor: currentTheme.accent, color: currentTheme.accentText }"
                @click="emit('applySpecimen', idx)"
              >
                {{ spec.label }}
              </button>
            </div>
          </div>

          <!-- Bottom Poster Edition Strip & Direct Actions -->
          <div
            class="relative z-10 flex flex-wrap items-center justify-between gap-3 border-t-[3px] px-4 py-3 sm:px-6"
            :style="{
              borderColor: currentTheme.fg,
              backgroundColor: currentTheme.accent,
              color: currentTheme.accentText,
            }"
          >
            <input
              :value="posterSubtext"
              type="text"
              aria-label="海报底部标语"
              class="min-w-[200px] flex-1 bg-transparent font-mono text-xs font-extrabold tracking-wider outline-none"
              @input="emit('update:posterSubtext', ($event.target as HTMLInputElement).value)"
            />

            <div class="flex flex-wrap items-center gap-2">
              <button
                type="button"
                data-export-poster-svg
                class="brutal-btn cursor-pointer bg-[#F5F2E8] px-3 py-1.5 font-mono text-[11px] font-extrabold text-[#0B0B0D]"
                @click="emit('exportSvg')"
              >
                {{ exportNotice || '导出 SVG 海报 ↓' }}
              </button>

              <button
                type="button"
                data-poster-buy-active
                class="brutal-btn cursor-pointer bg-[#0B0B0D] px-3.5 py-1.5 font-mono text-[11px] font-extrabold text-[#D8FF00]"
                @click="inCart ? emit('openCart') : emit('addActiveToCart')"
              >
                {{ inCart ? '✓ 已在字库袋 · 去结账 →' : `+ 选购此字体 ¥${activePrice}` }}
              </button>
            </div>
          </div>
        </div>
      </div>

      <!-- Right 4 cols: Variable Font Axis Control Dock -->
      <aside
        class="brutal-box flex flex-col justify-between gap-4 bg-[#F5F2E8] p-4 sm:p-5 lg:col-span-4"
        aria-label="实时可变字体轴控制台"
      >
        <div>
          <div class="flex items-center justify-between border-b-[3px] border-[#0B0B0D] pb-3">
            <div>
              <div class="font-mono text-[10px] font-extrabold tracking-widest text-[#FF3D8B]">
                VARIABLE AXES // 实时拉伸试打台
              </div>
              <h2 class="font-['Syne',sans-serif] text-xl font-extrabold text-[#0B0B0D]">
                字重与印刷张力控制
              </h2>
            </div>
            <button
              type="button"
              data-reset-axes
              class="cursor-pointer border-2 border-[#0B0B0D] bg-[#EDE8D5] px-2.5 py-1 font-mono text-[10px] font-extrabold hover:bg-[#D8FF00]"
              @click="emit('resetAxes')"
            >
              复位
            </button>
          </div>

          <!-- Kinetic Motion Modes -->
          <div class="mt-4">
            <div class="mb-1.5 font-mono text-[10px] font-extrabold tracking-wider text-[#0B0B0D]/70">
              KINETIC MOTION // 动态海报驱动
            </div>
            <div class="grid grid-cols-2 gap-1.5 sm:grid-cols-4 lg:grid-cols-2" role="group" aria-label="动态海报动画模式">
              <button
                v-for="mode in KINETIC_MODES"
                :key="mode.id"
                type="button"
                :data-kinetic-mode="mode.id"
                class="cursor-pointer border-2 border-[#0B0B0D] px-2 py-1.5 font-mono text-[11px] font-extrabold transition-colors"
                :class="
                  kineticMode === mode.id
                    ? 'bg-[#FF3D8B] text-[#0B0B0D] shadow-[2px_2px_0_#0B0B0D]'
                    : 'bg-[#EDE8D5] text-[#0B0B0D] hover:bg-[#D8FF00]'
                "
                :aria-pressed="kineticMode === mode.id"
                @click="emit('update:kineticMode', mode.id)"
              >
                {{ mode.label }} · {{ mode.zhLabel }}
              </button>
            </div>
          </div>

          <!-- 6 Variable Axes Sliders -->
          <div class="mt-4 space-y-3">
            <!-- Weight -->
            <div>
              <div class="mb-1 flex items-center justify-between font-mono text-xs font-extrabold">
                <label for="axis-weight">WGHT // 字重</label>
                <span class="min-w-[52px] border border-[#0B0B0D] bg-[#0B0B0D] px-1.5 py-0.5 text-right text-[11px] text-[#D8FF00] tabular-nums">
                  {{ effectiveWeight }}
                </span>
              </div>
              <input
                id="axis-weight"
                data-axis-weight
                type="range"
                :min="currentFont.minWeight"
                :max="currentFont.maxWeight"
                step="10"
                :value="weight"
                class="w-full cursor-pointer accent-[#FF3D8B]"
                @input="emit('update:weight', Number(($event.target as HTMLInputElement).value))"
              />
            </div>

            <!-- Width -->
            <div>
              <div class="mb-1 flex items-center justify-between font-mono text-xs font-extrabold">
                <label for="axis-width">WDTH // 字宽拉伸</label>
                <span class="min-w-[52px] border border-[#0B0B0D] bg-[#0B0B0D] px-1.5 py-0.5 text-right text-[11px] text-[#00F0A8] tabular-nums">
                  {{ Math.round(effectiveWidth) }}%
                </span>
              </div>
              <input
                id="axis-width"
                data-axis-width
                type="range"
                :min="currentFont.minWidth"
                :max="currentFont.maxWidth"
                step="1"
                :value="width"
                class="w-full cursor-pointer accent-[#0B0B0D]"
                @input="emit('update:width', Number(($event.target as HTMLInputElement).value))"
              />
            </div>

            <!-- Slant -->
            <div>
              <div class="mb-1 flex items-center justify-between font-mono text-xs font-extrabold">
                <label for="axis-slant">SLNT // 斜切角度</label>
                <span class="min-w-[52px] border border-[#0B0B0D] bg-[#0B0B0D] px-1.5 py-0.5 text-right text-[11px] text-[#FFE100] tabular-nums">
                  {{ effectiveSlant }}°
                </span>
              </div>
              <input
                id="axis-slant"
                data-axis-slant
                type="range"
                min="-14"
                max="0"
                step="1"
                :value="slant"
                class="w-full cursor-pointer accent-[#1B4DFF]"
                @input="emit('update:slant', Number(($event.target as HTMLInputElement).value))"
              />
            </div>

            <!-- Font Size -->
            <div>
              <div class="mb-1 flex items-center justify-between font-mono text-xs font-extrabold">
                <label for="axis-size">SIZE // 海报字号</label>
                <span class="min-w-[52px] border border-[#0B0B0D] bg-[#EDE8D5] px-1.5 py-0.5 text-right text-[11px] tabular-nums">
                  {{ fontSize }}px
                </span>
              </div>
              <input
                id="axis-size"
                data-axis-size
                type="range"
                min="44"
                max="148"
                step="2"
                :value="fontSize"
                class="w-full cursor-pointer accent-[#0B0B0D]"
                @input="emit('update:fontSize', Number(($event.target as HTMLInputElement).value))"
              />
            </div>

            <!-- Tracking + Leading Row -->
            <div class="grid grid-cols-2 gap-3">
              <div>
                <div class="mb-1 flex items-center justify-between font-mono text-[11px] font-extrabold">
                  <label for="axis-tracking">TRACK</label>
                  <span class="tabular-nums">{{ tracking.toFixed(2) }}em</span>
                </div>
                <input
                  id="axis-tracking"
                  type="range"
                  min="-0.08"
                  max="0.22"
                  step="0.01"
                  :value="tracking"
                  class="w-full cursor-pointer accent-[#0B0B0D]"
                  @input="emit('update:tracking', Number(($event.target as HTMLInputElement).value))"
                />
              </div>

              <div>
                <div class="mb-1 flex items-center justify-between font-mono text-[11px] font-extrabold">
                  <label for="axis-leading">LEAD</label>
                  <span class="tabular-nums">{{ leading.toFixed(2) }}</span>
                </div>
                <input
                  id="axis-leading"
                  type="range"
                  min="0.82"
                  max="1.35"
                  step="0.02"
                  :value="leading"
                  class="w-full cursor-pointer accent-[#0B0B0D]"
                  @input="emit('update:leading', Number(($event.target as HTMLInputElement).value))"
                />
              </div>
            </div>
          </div>
        </div>

        <!-- Typography Flags & Alignment -->
        <div class="border-t-[3px] border-[#0B0B0D] pt-3">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <div class="flex items-center gap-1" role="group" aria-label="对齐方式">
              <button
                v-for="opt in alignOptions"
                :key="opt.id"
                type="button"
                class="cursor-pointer border-2 border-[#0B0B0D] px-2 py-1 font-mono text-[10px] font-extrabold"
                :class="
                  textAlign === opt.id ? 'bg-[#0B0B0D] text-[#D8FF00]' : 'bg-[#EDE8D5] text-[#0B0B0D]'
                "
                @click="emit('update:textAlign', opt.id)"
              >
                {{ opt.label }}
              </button>
            </div>

            <div class="flex items-center gap-1.5">
              <button
                type="button"
                class="cursor-pointer border-2 border-[#0B0B0D] px-2 py-1 font-mono text-[10px] font-extrabold"
                :class="uppercase ? 'bg-[#D8FF00] text-[#0B0B0D]' : 'bg-[#EDE8D5] text-[#0B0B0D]'"
                :aria-pressed="uppercase"
                @click="emit('toggleUppercase')"
              >
                AA 大写
              </button>
              <button
                type="button"
                class="cursor-pointer border-2 border-[#0B0B0D] px-2 py-1 font-mono text-[10px] font-extrabold"
                :class="showHalftone ? 'bg-[#00F0A8] text-[#0B0B0D]' : 'bg-[#EDE8D5] text-[#0B0B0D]'"
                :aria-pressed="showHalftone"
                @click="emit('toggleHalftone')"
              >
                印刷网点
              </button>
            </div>
          </div>
        </div>
      </aside>
    </div>
  </section>
</template>
