<script setup lang="ts">
import { reactive } from 'vue'
import {
  FOUNDRY_FONTS,
  LICENSE_TIERS,
  type FoundryFontId,
  type LicenseTierId,
} from '@/types/foundry'

const props = defineProps<{
  activeFontId: FoundryFontId
  activeLicenseId: LicenseTierId
  isInCart: (id: FoundryFontId) => boolean
  calculatePrice: (id: FoundryFontId, tier: LicenseTierId) => number
}>()

const emit = defineEmits<{
  'update:activeLicenseId': [tier: LicenseTierId]
  selectFontForStage: [id: FoundryFontId]
  addToCart: [id: FoundryFontId]
  removeFromCart: [id: FoundryFontId]
  addBundle: []
}>()

// Independent mini-preview weight per shelf card so visitors can stretch each font directly on the shelf
const cardWeights = reactive<Record<FoundryFontId, number>>({
  'noise-syne': 800,
  'brutal-archivo': 900,
  'mono-grid': 700,
  'kinetic-grotesk': 700,
})

const bundleTotal = () => {
  const sum = FOUNDRY_FONTS.reduce(
    (acc, f) => acc + props.calculatePrice(f.id, props.activeLicenseId),
    0,
  )
  return Math.round(sum * 0.8)
}
</script>

<template>
  <section id="foundry-catalog" class="mx-auto max-w-[1440px] px-4 py-12 sm:px-6 lg:px-10">
    <!-- Section Header + License Tier Switcher -->
    <div class="mb-7 flex flex-col justify-between gap-5 lg:flex-row lg:items-end">
      <div>
        <span class="brutal-box-sm inline-block bg-[#FF3D8B] px-3 py-1 font-mono text-xs font-extrabold tracking-widest text-[#0B0B0D]">
          02 // VARIABLE FOUNDRY CATALOG
        </span>
        <h2 class="mt-3 font-['Syne','Archivo_Black',sans-serif] text-3xl leading-[0.95] font-extrabold tracking-tight text-[#0B0B0D] sm:text-5xl">
          字库零售货架 · 即买即用
        </h2>
      </div>

      <!-- License Tier Selector -->
      <div class="flex flex-wrap items-center gap-2" role="group" aria-label="选择商业授权级别">
        <button
          v-for="tier in LICENSE_TIERS"
          :key="tier.id"
          type="button"
          :data-license-tier="tier.id"
          class="brutal-btn cursor-pointer px-3.5 py-2 text-left font-mono"
          :class="
            activeLicenseId === tier.id
              ? 'bg-[#0B0B0D] text-[#D8FF00]'
              : 'bg-[#F5F2E8] text-[#0B0B0D] hover:bg-[#FFE100]'
          "
          :aria-pressed="activeLicenseId === tier.id"
          @click="emit('update:activeLicenseId', tier.id)"
        >
          <div class="text-xs font-extrabold">{{ tier.name }} · {{ tier.zhName }}</div>
          <div class="text-[10px] opacity-75">{{ tier.seats }} / {{ tier.webViews }}</div>
        </button>
      </div>
    </div>

    <!-- Full Foundry Bundle Promo Strip -->
    <div class="brutal-box mb-7 flex flex-col items-start justify-between gap-4 bg-[#0B0B0D] p-5 text-[#F5F2E8] sm:flex-row sm:items-center">
      <div>
        <div class="flex flex-wrap items-center gap-2">
          <span class="bg-[#D8FF00] px-2 py-0.5 font-mono text-[10px] font-extrabold text-[#0B0B0D]">
            BUNDLE -20%
          </span>
          <span class="font-mono text-xs font-extrabold text-[#00F0A8]">
            任选 3 款及以上自动享 8 折 · 含 WOFF2 / OTF / VARIABLE TTF
          </span>
        </div>
        <p class="mt-1.5 font-['Syne',sans-serif] text-xl font-extrabold sm:text-2xl">
          ALL-ACCESS FULL FOUNDRY PACK — 全套 4 款可变字体打包
        </p>
      </div>

      <button
        type="button"
        data-add-bundle
        class="brutal-btn shrink-0 cursor-pointer bg-[#D8FF00] px-5 py-3 font-mono text-xs font-extrabold tracking-wider text-[#0B0B0D] tabular-nums"
        @click="emit('addBundle')"
      >
        一键打包全套 ¥{{ bundleTotal() }} →
      </button>
    </div>

    <!-- 4 Font Specimen Cards -->
    <div class="grid gap-6 md:grid-cols-2">
      <article
        v-for="font in FOUNDRY_FONTS"
        :key="font.id"
        :data-catalog-font="font.id"
        class="brutal-box-lg brutal-card-hover flex flex-col justify-between overflow-hidden"
        :style="{ backgroundColor: font.cardBg, color: font.cardText }"
      >
        <!-- Top Meta Bar -->
        <div class="flex items-center justify-between border-b-[3px] border-[#0B0B0D] bg-[#0B0B0D] px-4 py-2 font-mono text-[11px] font-extrabold text-[#F5F2E8]">
          <span class="text-[#D8FF00]">{{ font.code }} // {{ font.classification }}</span>
          <span>{{ font.glyphCount }} GLYPHS</span>
        </div>

        <!-- Specimen Body -->
        <div class="flex flex-1 flex-col justify-between p-5 sm:p-6">
          <div>
            <div class="flex flex-wrap items-baseline justify-between gap-2">
              <h3 class="font-['Syne',sans-serif] text-2xl font-extrabold tracking-tight">
                {{ font.name }}
              </h3>
              <span class="font-mono text-xs font-extrabold opacity-85">{{ font.zhName }}</span>
            </div>

            <!-- Interactive Live Weight Preview Line -->
            <div
              class="mt-4 overflow-hidden border-[3px] border-[#0B0B0D] bg-[#F5F2E8] px-4 py-5 text-[#0B0B0D]"
            >
              <div
                class="truncate text-3xl leading-none tracking-tight sm:text-4xl"
                :style="{
                  fontFamily: font.fontFamily,
                  fontWeight: cardWeights[font.id],
                  fontVariationSettings: `'wght' ${cardWeights[font.id]}`,
                }"
              >
                {{ font.sampleText }}
              </div>
              <div class="mt-3 flex items-center gap-3 font-mono text-[10px] font-extrabold">
                <label :for="`shelf-wght-${font.id}`" class="shrink-0">试拉字重</label>
                <input
                  :id="`shelf-wght-${font.id}`"
                  v-model.number="cardWeights[font.id]"
                  type="range"
                  :min="font.minWeight"
                  :max="font.maxWeight"
                  step="10"
                  class="w-full cursor-pointer accent-[#0B0B0D]"
                />
                <span class="min-w-[36px] text-right tabular-nums">{{ cardWeights[font.id] }}</span>
              </div>
            </div>

            <p class="mt-4 text-sm leading-relaxed font-semibold opacity-95">
              {{ font.description }}
            </p>

            <div class="mt-3 flex flex-wrap gap-1.5">
              <span
                v-for="tag in font.tags"
                :key="tag"
                class="border-2 border-[#0B0B0D] bg-[#F5F2E8] px-2 py-0.5 font-mono text-[10px] font-extrabold text-[#0B0B0D]"
              >
                {{ tag }}
              </span>
            </div>
          </div>

          <!-- Card Footer Pricing & Actions -->
          <div class="mt-6 flex flex-wrap items-center justify-between gap-3 border-t-2 border-current/25 pt-4">
            <div>
              <div class="font-mono text-[10px] font-bold opacity-80">{{ font.axesLabel }}</div>
              <div class="mt-0.5 font-['Syne',sans-serif] text-2xl font-extrabold tabular-nums">
                ¥{{ calculatePrice(font.id, activeLicenseId) }}
              </div>
            </div>

            <div class="flex flex-wrap items-center gap-2">
              <a
                href="#foundry-stage"
                class="brutal-btn inline-block bg-[#F5F2E8] px-3 py-2 font-mono text-xs font-extrabold text-[#0B0B0D]"
                @click="emit('selectFontForStage', font.id)"
              >
                {{ activeFontId === font.id ? '● 试打中' : '载入试打台 ↑' }}
              </a>

              <button
                type="button"
                :data-cart-toggle="font.id"
                class="brutal-btn cursor-pointer px-4 py-2 font-mono text-xs font-extrabold"
                :class="
                  isInCart(font.id)
                    ? 'bg-[#00F0A8] text-[#0B0B0D]'
                    : 'bg-[#0B0B0D] text-[#D8FF00]'
                "
                @click="isInCart(font.id) ? emit('removeFromCart', font.id) : emit('addToCart', font.id)"
              >
                {{ isInCart(font.id) ? '✓ 已加入 (移除)' : '+ 加入字库袋' }}
              </button>
            </div>
          </div>
        </div>
      </article>
    </div>
  </section>
</template>
