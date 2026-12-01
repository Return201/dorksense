<script setup lang="ts">
import { computed, ref } from 'vue'
import { useSectionScrollProgress } from '@/composables/useScrollEffects'
import { FESTIVAL_STAGES, type FestivalStage, type PaperStock, type StageId } from '@/types/ticket'

defineProps<{
  paper: PaperStock
  stage: FestivalStage
  serial: string
  holder: string
  uvMode: boolean
  isTorn: boolean
  stampCount: number
}>()

const emit = defineEmits<{
  selectStage: [id: StageId]
  toggleUv: []
}>()

const heroSectionRef = ref<HTMLElement | null>(null)
const { progress } = useSectionScrollProgress(heroSectionRef)

/** Normalized -1..+1 around viewport center for crisp multi-depth parallax */
const depthDelta = computed(() => (progress.value - 0.35) * 2)

const backdropOffsetY = computed(() => Math.round(depthDelta.value * 48))
const tickerLeftX = computed(() => Math.round(depthDelta.value * -78))
const tickerRightX = computed(() => Math.round(depthDelta.value * 72))
const ticketFloatY = computed(() => Math.round(depthDelta.value * -32))
const ticketTiltDeg = computed(() => Number((depthDelta.value * 4.5 - 2.5).toFixed(2)))
/** As the user scrolls down the hero, the right stub subtly tugs outward to preview tearing */
const stubTeaseX = computed(() => Math.max(0, Math.round((progress.value - 0.28) * 34)))
const stubTeaseRotate = computed(() => Math.max(0, Number(((progress.value - 0.28) * 9).toFixed(2))))

function pickStageAndScroll(id: StageId) {
  emit('selectStage', id)
  const target = document.getElementById('ticket-desk')
  if (target) {
    target.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }
}
</script>

<template>
  <section
    id="ticket-hero"
    ref="heroSectionRef"
    class="relative overflow-hidden border-b-[3px] transition-colors duration-300"
    :class="
      uvMode
        ? 'border-[#D8FF00] bg-[#0B0B0D] text-[#F5F2E8]'
        : 'border-[#0B0B0D] bg-[#0B0B0D] text-[#F5F2E8]'
    "
  >
    <!-- Layer 0: Parallax Halftone + Giant Architectural Backdrop Type -->
    <div
      class="bg-halftone-light pointer-events-none absolute inset-0 opacity-45"
      aria-hidden="true"
    />
    <div
      class="pointer-events-none absolute inset-x-0 top-8 flex justify-center overflow-hidden select-none"
      aria-hidden="true"
      :style="{ transform: `translate3d(0, ${backdropOffsetY}px, 0)` }"
    >
      <div
        class="font-['Syne','Archivo_Black',sans-serif] text-[18vw] leading-[0.82] font-extrabold tracking-tighter whitespace-nowrap"
        :style="{
          color: uvMode ? 'rgba(216,255,0,0.11)' : 'rgba(245,242,232,0.06)',
        }"
      >
        SUB-BASS // 026
      </div>
    </div>

    <!-- Layer 1: Opposing Scroll-Scrubbed Fluorescent Ticker Strips -->
    <div
      class="pointer-events-none relative z-10 border-b-[3px] border-[#0B0B0D] bg-[#D8FF00] py-2 text-[#0B0B0D]"
      aria-hidden="true"
    >
      <div
        class="flex gap-8 font-mono text-xs font-extrabold tracking-widest whitespace-nowrap"
        :style="{ transform: `translate3d(${tickerLeftX}px, 0, 0)` }"
      >
        <span v-for="i in 6" :key="`t1-${i}`">
          ★ HYPER-TICKET ENGINE · 限量 500 张荧光纸票 · 可撕拉齿孔 · 可盖章油墨 · 滚动视差入场
        </span>
      </div>
    </div>

    <!-- Main Hero Grid -->
    <div class="relative z-20 mx-auto max-w-[1440px] px-4 pt-12 pb-16 sm:px-6 sm:pt-16 lg:px-10 lg:pt-20">
      <div class="grid items-center gap-10 lg:grid-cols-12">
        <!-- Left Copy Column -->
        <div class="lg:col-span-6">
          <div class="flex flex-wrap items-center gap-2.5">
            <span class="brutal-box-sm inline-block bg-[#00F0A8] px-3 py-1 font-mono text-xs font-extrabold tracking-widest text-[#0B0B0D]">
              EXP-03 // UNDERGROUND SOUND LAB
            </span>
            <span class="border-2 border-[#D8FF00] bg-[#0B0B0D] px-2.5 py-1 font-mono text-xs font-bold text-[#D8FF00]">
              EDITION {{ serial }}
            </span>
          </div>

          <h1 class="mt-6 font-['Syne','Archivo_Black','Noto_Sans_SC',sans-serif] text-5xl leading-[0.94] font-extrabold tracking-tight text-[#F5F2E8] sm:text-6xl xl:text-7xl">
            地下音乐节
            <span class="mt-2 block text-[#D8FF00]">撕票交互官网</span>
          </h1>

          <p class="mt-6 max-w-xl border-l-4 border-[#00F0A8] pl-4 text-base leading-relaxed font-medium text-[#F5F2E8]/90 sm:text-lg">
            把数字票务做成<strong class="font-extrabold text-[#D8FF00]">可撕拉、可盖章、带滚动视差</strong>的限量版荧光纸票体验。
            向下滚动感受多层视差入场，并在票务台亲手挑选荧光特种纸、加盖地下音乐节油墨章、沿锯齿线撕下你的专属存根。
          </p>

          <!-- Primary Actions -->
          <div class="mt-8 flex flex-wrap items-center gap-3.5">
            <a
              href="#ticket-desk"
              class="brutal-btn inline-flex items-center gap-2 bg-[#D8FF00] px-6 py-3.5 font-mono text-sm font-extrabold tracking-wider text-[#0B0B0D]"
            >
              <span>开始定制并撕票</span>
              <span aria-hidden="true">↓</span>
            </a>

            <button
              type="button"
              class="brutal-btn cursor-pointer px-5 py-3.5 font-mono text-sm font-extrabold tracking-wider"
              :class="
                uvMode
                  ? 'bg-[#00F0A8] text-[#0B0B0D]'
                  : 'bg-[#17171B] text-[#F5F2E8] hover:bg-[#FF3D00]'
              "
              @click="emit('toggleUv')"
            >
              {{ uvMode ? '✦ 关闭 UV 黑光显影' : '☾ 开启 UV 黑光验票' }}
            </button>
          </div>

          <!-- Hard Festival Specs -->
          <dl class="mt-9 grid max-w-lg grid-cols-3 gap-3 font-mono">
            <div class="border-2 border-[#F5F2E8]/25 bg-[#141418] p-3">
              <dt class="text-[10px] font-bold tracking-widest text-[#F5F2E8]/60">DATE // 场次</dt>
              <dd class="mt-1 text-sm font-extrabold text-[#D8FF00]">2026.12.19</dd>
            </div>
            <div class="border-2 border-[#F5F2E8]/25 bg-[#141418] p-3">
              <dt class="text-[10px] font-bold tracking-widest text-[#F5F2E8]/60">PAPER // 纸基</dt>
              <dd class="mt-1 text-sm font-extrabold text-[#00F0A8]">{{ paper.paperCode }}</dd>
            </div>
            <div class="border-2 border-[#F5F2E8]/25 bg-[#141418] p-3">
              <dt class="text-[10px] font-bold tracking-widest text-[#F5F2E8]/60">STATUS // 票态</dt>
              <dd class="mt-1 text-sm font-extrabold" :class="isTorn ? 'text-[#FF3D00]' : 'text-[#FFE100]'">
                {{ isTorn ? '已撕票核验' : `待撕 · ${stampCount}章` }}
              </dd>
            </div>
          </dl>
        </div>

        <!-- Layer 2: Right Parallax Specimen Ticket Preview -->
        <div class="lg:col-span-6">
          <div
            class="relative mx-auto max-w-xl transition-transform duration-100 will-change-transform"
            :style="{
              transform: `translate3d(0, ${ticketFloatY}px, 0) rotate(${ticketTiltDeg}deg)`,
            }"
          >
            <!-- Parallax depth shadow plate behind ticket -->
            <div
              class="pointer-events-none absolute -inset-3 border-[3px] border-[#00F0A8] bg-[#00F0A8]/10"
              aria-hidden="true"
              :style="{
                transform: `translate3d(${Math.round(depthDelta * 14)}px, ${Math.round(depthDelta * 18)}px, 0)`,
              }"
            />

            <!-- Live Synced Specimen Card (Main + Scroll-Tugging Stub) -->
            <div class="relative flex items-stretch">
              <!-- Specimen Main Body -->
              <div
                class="relative flex-1 border-[3px] border-[#0B0B0D] p-5 text-[#0B0B0D] shadow-[8px_8px_0_#00F0A8] transition-colors duration-300 sm:p-6"
                :style="{
                  backgroundColor: uvMode ? '#121216' : paper.bg,
                  color: uvMode ? paper.bg : paper.ink,
                  borderColor: uvMode ? paper.bg : '#0B0B0D',
                  boxShadow: uvMode ? `0 0 28px ${paper.uvGlow}` : '8px 8px 0 #00F0A8',
                }"
              >
                <div class="flex items-center justify-between border-b-2 border-current pb-2.5 font-mono text-[11px] font-extrabold">
                  <span>PARALLAX SPECIMEN // 视差预览票</span>
                  <span>{{ serial }}</span>
                </div>

                <div class="mt-4">
                  <div class="font-mono text-xs font-extrabold tracking-widest opacity-80">
                    {{ stage.code }} · {{ stage.gate }} · {{ stage.bpm }}
                  </div>
                  <div class="mt-1 font-['Syne',sans-serif] text-3xl leading-none font-extrabold tracking-tight sm:text-4xl">
                    {{ stage.name }}
                  </div>
                  <div class="mt-1.5 font-mono text-xs font-bold">
                    {{ stage.zhName }} · {{ stage.timeSlot }}
                  </div>
                </div>

                <!-- Holographic Foil Strip shifting with scroll -->
                <div
                  class="mt-5 flex items-center justify-between border-2 border-current px-3 py-2 font-mono text-[11px] font-extrabold"
                  :style="{
                    background: `linear-gradient(${105 + Math.round(progress * 90)}deg, rgba(216,255,0,0.35), rgba(0,240,168,0.45), rgba(255,61,139,0.35))`,
                  }"
                >
                  <span>HOLDER: {{ holder || 'DORK_026' }}</span>
                  <span>STAMPS: {{ stampCount }}</span>
                </div>

                <div class="mt-4 flex items-center justify-between font-mono text-[10px] font-bold opacity-85">
                  <span>SCROLL PARALLAX: {{ Math.round(progress * 100) }}%</span>
                  <span>{{ uvMode ? 'UV INK ACTIVE ✦' : paper.gsm }}</span>
                </div>
              </div>

              <!-- Scroll-Tugging Perforated Stub Teaser -->
              <div
                class="relative flex w-24 shrink-0 flex-col justify-between border-y-[3px] border-r-[3px] border-l-[3px] border-dashed p-3 transition-transform duration-100 sm:w-28"
                :style="{
                  backgroundColor: uvMode ? '#18181F' : paper.bg,
                  color: uvMode ? paper.bg : paper.ink,
                  borderColor: uvMode ? paper.bg : '#0B0B0D',
                  transform: isTorn
                    ? 'translate3d(20px, 10px, 0) rotate(12deg)'
                    : `translate3d(${stubTeaseX}px, ${Math.round(stubTeaseX * 0.3)}px, 0) rotate(${stubTeaseRotate}deg)`,
                  transformOrigin: 'top left',
                }"
              >
                <div class="font-mono text-[10px] font-extrabold tracking-widest">
                  {{ isTorn ? 'TORN ✓' : 'TEAR ✂' }}
                </div>
                <div class="my-2 flex flex-col gap-1" aria-hidden="true">
                  <span
                    v-for="bar in 9"
                    :key="bar"
                    class="block bg-current"
                    :style="{ height: bar % 3 === 0 ? '4px' : '2px', opacity: bar % 2 === 0 ? 0.9 : 0.45 }"
                  />
                </div>
                <div class="font-mono text-[10px] leading-tight font-extrabold">
                  <div>ADMIT ONE</div>
                  <div class="opacity-75">{{ stage.gate }}</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Parallax Staggered Stage Selector Cards -->
      <div class="mt-14">
        <div class="mb-4 flex flex-wrap items-center justify-between gap-2 font-mono text-xs font-extrabold">
          <span class="text-[#D8FF00]">SELECT FESTIVAL STAGE // 点击舞台直接绑定到你的荧光纸票</span>
          <span class="text-[#F5F2E8]/60">SCROLL DEPTH ACTIVE ↕</span>
        </div>

        <div class="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <button
            v-for="(item, idx) in FESTIVAL_STAGES"
            :key="item.id"
            type="button"
            class="brutal-card-hover group cursor-pointer border-[3px] p-4 text-left transition-colors"
            :class="
              stage.id === item.id
                ? 'border-[#D8FF00] bg-[#D8FF00] text-[#0B0B0D] shadow-[6px_6px_0_#00F0A8]'
                : 'border-[#F5F2E8]/35 bg-[#141418] text-[#F5F2E8] hover:border-[#00F0A8]'
            "
            :style="{
              transform: `translate3d(0, ${Math.round(depthDelta * (idx % 2 === 0 ? -10 : 12))}px, 0)`,
            }"
            @click="pickStageAndScroll(item.id)"
          >
            <div class="flex items-center justify-between font-mono text-[11px] font-extrabold">
              <span
                class="px-1.5 py-0.5"
                :style="{
                  backgroundColor: stage.id === item.id ? '#0B0B0D' : item.badgeColor,
                  color: stage.id === item.id ? '#D8FF00' : '#0B0B0D',
                }"
              >
                {{ item.code }}
              </span>
              <span>{{ item.bpm }}</span>
            </div>
            <div class="mt-3 font-['Syne',sans-serif] text-xl font-extrabold tracking-tight">
              {{ item.name }}
            </div>
            <div class="mt-0.5 font-mono text-xs font-bold opacity-80">
              {{ item.zhName }} · {{ item.gate }}
            </div>
            <div class="mt-3 flex flex-wrap gap-1.5">
              <span
                v-for="act in item.lineup"
                :key="act"
                class="border border-current/40 px-1.5 py-0.5 font-mono text-[10px] font-bold"
              >
                {{ act }}
              </span>
            </div>
          </button>
        </div>
      </div>
    </div>

    <!-- Bottom Counter-Parallax Ribbon -->
    <div
      class="pointer-events-none relative z-10 border-t-[3px] border-[#0B0B0D] bg-[#00F0A8] py-2 text-[#0B0B0D]"
      aria-hidden="true"
    >
      <div
        class="flex gap-8 font-mono text-xs font-extrabold tracking-widest whitespace-nowrap"
        :style="{ transform: `translate3d(${tickerRightX}px, 0, 0)` }"
      >
        <span v-for="i in 6" :key="`t2-${i}`">
          ▼ SCROLL DOWN TO STAMP &amp; TEAR · 拖拽齿孔撕拉入场 · 点击票面任意位置盖下油墨印章 · UV 黑光防伪显影
        </span>
      </div>
    </div>
  </section>
</template>
