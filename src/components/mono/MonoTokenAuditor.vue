<script setup lang="ts">
import { onUnmounted, ref } from 'vue'
import { AUDIT_SWATCHES, type MonoThemeSpec } from '@/types/monoOs'

const props = defineProps<{
  currentTheme: MonoThemeSpec
  borderWidth: number
  shadowDepth: number
  auditFg: string
  auditBg: string
  auditRatio: number
  auditGrade: 'AAA' | 'AA' | 'AA-LARGE' | 'FAIL'
  tailwindTokenCss: string
}>()

const emit = defineEmits<{
  'update:auditFg': [hex: string]
  'update:auditBg': [hex: string]
  swapAuditColors: []
}>()

const copied = ref(false)
let copyTimer: ReturnType<typeof setTimeout> | null = null

async function copyTokens() {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(props.tailwindTokenCss)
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

onUnmounted(() => {
  if (copyTimer) clearTimeout(copyTimer)
})
</script>

<template>
  <section id="mono-tokens" class="mx-auto max-w-[1440px] px-4 py-4 sm:px-6 lg:px-10">
    <div class="grid gap-6 lg:grid-cols-12">
      <!-- Left 6 cols: Live WCAG AAA Contrast Auditor -->
      <div
        class="flex flex-col justify-between p-5 lg:col-span-6"
        :style="{
          backgroundColor: currentTheme.surfaceAlt,
          color: currentTheme.ink,
          border: `${borderWidth}px solid ${currentTheme.ink}`,
          boxShadow: `${shadowDepth}px ${shadowDepth}px 0 0 ${currentTheme.ink}`,
        }"
      >
        <div>
          <div class="flex flex-wrap items-center justify-between gap-2 border-b-2 pb-3" :style="{ borderColor: currentTheme.ink }">
            <div>
              <div class="font-mono text-[10px] font-extrabold tracking-widest opacity-70">
                03A // WCAG 2.1 CONTRAST AUDITOR
              </div>
              <h2 class="font-['Syne',sans-serif] text-2xl font-extrabold">实时对比度 AAA 审计器</h2>
            </div>

            <button
              type="button"
              data-swap-contrast
              class="cursor-pointer border-2 px-2.5 py-1 font-mono text-[11px] font-extrabold"
              :style="{
                borderColor: currentTheme.ink,
                backgroundColor: currentTheme.surface,
                color: currentTheme.ink,
              }"
              @click="emit('swapAuditColors')"
            >
              ⇄ 反转前景/背景
            </button>
          </div>

          <!-- Live Preview Card with Real Ratio -->
          <div
            data-wcag-preview
            class="mt-4 border-[3px] border-[#0B0B0D] p-5 transition-colors"
            :style="{ backgroundColor: auditBg, color: auditFg }"
          >
            <div class="flex flex-wrap items-center justify-between gap-2">
              <span class="font-mono text-xs font-extrabold tracking-widest">
                FG {{ auditFg }} / BG {{ auditBg }}
              </span>
              <span
                data-wcag-grade
                class="border-2 border-[#0B0B0D] px-2.5 py-0.5 font-mono text-xs font-extrabold"
                :class="
                  auditGrade === 'AAA'
                    ? 'bg-[#00F0A8] text-[#0B0B0D]'
                    : auditGrade === 'AA'
                      ? 'bg-[#FFE100] text-[#0B0B0D]'
                      : 'bg-[#FF3D00] text-[#F5F2E8]'
                "
              >
                {{ auditRatio.toFixed(2) }}:1 · {{ auditGrade }}
              </span>
            </div>

            <div class="mt-3 font-['Syne',sans-serif] text-2xl font-extrabold tracking-tight">
              高对比度可读性实时校验 Aa 09
            </div>
            <p class="mt-1.5 font-mono text-xs leading-relaxed font-bold opacity-95">
              WCAG 2.1 标准：普通正文 ≥ 4.5:1 (AA)，≥ 7.0:1 (AAA)。MONO_OS 默认组合严格满足 AAA 级清晰度。
            </p>
          </div>

          <!-- Swatch Pickers -->
          <div class="mt-4 grid gap-4 sm:grid-cols-2">
            <div>
              <div class="mb-1.5 font-mono text-[10px] font-extrabold tracking-wider">
                FOREGROUND // 文字前景色
              </div>
              <div class="flex flex-wrap gap-1.5">
                <button
                  v-for="sw in AUDIT_SWATCHES"
                  :key="`fg-${sw.hex}`"
                  type="button"
                  :data-audit-fg="sw.hex"
                  :title="`前景 ${sw.name} (${sw.hex})`"
                  class="h-8 w-8 cursor-pointer border-[2.5px] border-[#0B0B0D] transition-transform"
                  :class="auditFg === sw.hex ? '-translate-y-0.5 ring-2 ring-[#FF3D00] ring-offset-2' : ''"
                  :style="{ backgroundColor: sw.hex }"
                  @click="emit('update:auditFg', sw.hex)"
                />
              </div>
            </div>

            <div>
              <div class="mb-1.5 font-mono text-[10px] font-extrabold tracking-wider">
                BACKGROUND // 画布背景色
              </div>
              <div class="flex flex-wrap gap-1.5">
                <button
                  v-for="sw in AUDIT_SWATCHES"
                  :key="`bg-${sw.hex}`"
                  type="button"
                  :data-audit-bg="sw.hex"
                  :title="`背景 ${sw.name} (${sw.hex})`"
                  class="h-8 w-8 cursor-pointer border-[2.5px] border-[#0B0B0D] transition-transform"
                  :class="auditBg === sw.hex ? '-translate-y-0.5 ring-2 ring-[#1B4DFF] ring-offset-2' : ''"
                  :style="{ backgroundColor: sw.hex }"
                  @click="emit('update:auditBg', sw.hex)"
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Right 6 cols: Tailwind v4 @theme Live Token Exporter -->
      <div
        class="flex flex-col justify-between p-5 lg:col-span-6"
        :style="{
          backgroundColor: '#0B0B0D',
          color: '#F5F2E8',
          border: `${borderWidth}px solid ${currentTheme.ink}`,
          boxShadow: `${shadowDepth}px ${shadowDepth}px 0 0 ${currentTheme.ink}`,
        }"
      >
        <div>
          <div class="flex flex-wrap items-center justify-between gap-2 border-b-2 border-[#FFE100] pb-3">
            <div>
              <div class="font-mono text-[10px] font-extrabold tracking-widest text-[#00F0A8]">
                03B // TAILWIND v4 @theme TOKENS
              </div>
              <h2 class="font-['Syne',sans-serif] text-2xl font-extrabold text-[#F5F2E8]">
                实时语义 Token 导出
              </h2>
            </div>

            <button
              type="button"
              data-copy-tokens
              class="brutal-btn cursor-pointer px-3.5 py-1.5 font-mono text-xs font-extrabold"
              :class="copied ? 'bg-[#00F0A8] text-[#0B0B0D]' : 'bg-[#FFE100] text-[#0B0B0D]'"
              @click="copyTokens"
            >
              {{ copied ? '✓ 已复制 @theme CSS' : '复制 Tailwind Token' }}
            </button>
          </div>

          <pre
            data-token-css-output
            class="mt-4 overflow-x-auto border-2 border-[#F5F2E8]/25 bg-[#141418] p-4 font-mono text-xs leading-relaxed text-[#D8FF00]"
          >{{ tailwindTokenCss }}</pre>
        </div>

        <div class="mt-4 flex flex-wrap items-center justify-between gap-2 font-mono text-[11px] font-bold text-[#F5F2E8]/75">
          <span>零运行时 CSS-in-JS 开销 · 原生 Tailwind v4 变量驱动</span>
          <span class="text-[#00F0A8]">3-LAYER ARCHITECTURE</span>
        </div>
      </div>
    </div>
  </section>
</template>
