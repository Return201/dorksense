<script setup lang="ts">
import { computed, ref } from 'vue'
import { useSectionScrollProgress } from '@/composables/useScrollEffects'
import { FESTIVAL_STAGES, PAPER_STOCKS, type TornStubRecord } from '@/types/ticket'

defineProps<{
  uvMode: boolean
  stubArchive: TornStubRecord[]
}>()

const emit = defineEmits<{
  printFresh: []
  openPoster: []
}>()

const craftSectionRef = ref<HTMLElement | null>(null)
const { progress } = useSectionScrollProgress(craftSectionRef)

const delta = computed(() => (progress.value - 0.5) * 2)
const bandAX = computed(() => Math.round(delta.value * -64))
const bandBX = computed(() => Math.round(delta.value * 58))

const craftLayers = [
  {
    step: 'LAYER 01',
    title: '300G 荧光特种纸基',
    en: 'FLUORESCENT CARDSTOCK',
    desc: '四款高饱和工业荧光纸材配半调网点肌理，在自然光与 UV 黑光下呈现截然不同的视觉对比度。',
    bg: '#D8FF00',
  },
  {
    step: 'LAYER 02',
    title: '激光模切锯齿齿孔',
    en: 'LASER PERFORATION SEAM',
    desc: '拖拽沿齿孔线向下撕拉，超过 76% 阈值自动干脆断裂并伴随分段纸张撕裂声效，未满阈值弹性回弹。',
    bg: '#00F0A8',
  },
  {
    step: 'LAYER 03',
    title: '手工橡皮章油墨叠印',
    en: 'TACTILE RUBBER STAMPING',
    desc: '五枚地下音乐节专属橡皮印章，支持在票面任意位置精准落墨、随机微倾角与撤销重盖。',
    bg: '#FF3D8B',
  },
  {
    step: 'LAYER 04',
    title: 'UV 黑光防伪暗纹',
    en: 'ULTRAVIOLET SECURITY INK',
    desc: '一键切换黑光验票模式，隐藏在票面底部的荧光矩阵与核验哈希立即显影，还原线下检票仪式感。',
    bg: '#FFE100',
  },
]

function getPaperColor(paperId: TornStubRecord['paperId']): string {
  return PAPER_STOCKS.find((p) => p.id === paperId)?.bg ?? '#D8FF00'
}

function getStageLabel(stageId: TornStubRecord['stageId']): string {
  const found = FESTIVAL_STAGES.find((s) => s.id === stageId)
  return found ? `${found.name} · ${found.gate}` : 'SUB-CONCRETE'
}
</script>

<template>
  <section
    id="ticket-craft"
    ref="craftSectionRef"
    class="overflow-hidden border-b-[3px] py-16 transition-colors duration-300 sm:py-24"
    :class="
      uvMode
        ? 'border-[#D8FF00] bg-[#111116] text-[#F5F2E8]'
        : 'bg-grid-paper border-[#0B0B0D] bg-[#EDE8D5] text-[#0B0B0D]'
    "
  >
    <!-- Scroll-Parallax Opposing Typography Bands -->
    <div
      class="pointer-events-none mb-12 space-y-2 border-y-[3px] py-4 select-none"
      :class="uvMode ? 'border-[#F5F2E8]/20' : 'border-[#0B0B0D] bg-[#0B0B0D]'"
      aria-hidden="true"
    >
      <div
        class="font-['Syne',sans-serif] text-3xl font-extrabold tracking-tight whitespace-nowrap text-[#D8FF00]/90 sm:text-5xl"
        :style="{ transform: `translate3d(${bandAX}px, 0, 0)` }"
      >
        TEAR · STAMP · PARALLAX · FLUORESCENT PAPER · TEAR · STAMP · PARALLAX · FLUORESCENT PAPER
      </div>
      <div
        class="font-mono text-sm font-extrabold tracking-widest whitespace-nowrap text-[#00F0A8]"
        :style="{ transform: `translate3d(${bandBX}px, 0, 0)` }"
      >
        地下音乐节限量纸票工艺拆解 // 300G FLUORESCENT STOCK // LASER PERFORATION // UV VERIFICATION MATRIX
      </div>
    </div>

    <div class="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10">
      <!-- 4 Craftsmanship Parallax Cards -->
      <div class="mb-14">
        <div class="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <span class="brutal-box-sm inline-block bg-[#00F0A8] px-3 py-1 font-mono text-xs font-extrabold tracking-widest text-[#0B0B0D]">
              03 // PAPER CRAFT &amp; PARALLAX BREAKDOWN
            </span>
            <h2 class="mt-4 font-['Syne','Archivo_Black','Noto_Sans_SC',sans-serif] text-3xl leading-[0.95] font-extrabold tracking-tight sm:text-5xl">
              四层物理纸票工艺拆解
            </h2>
          </div>
          <span
            class="font-mono text-xs font-bold"
            :class="uvMode ? 'text-[#D8FF00]' : 'border-2 border-[#0B0B0D] bg-[#0B0B0D] px-2.5 py-1 text-[#D8FF00]'"
          >
            PARALLAX DEPTH: {{ Math.round(progress * 100) }}%
          </span>
        </div>

        <div class="grid gap-5 md:grid-cols-2 lg:grid-cols-4">
          <article
            v-for="(layer, idx) in craftLayers"
            :key="layer.step"
            class="border-[3px] border-[#0B0B0D] p-5 text-[#0B0B0D] transition-transform duration-100"
            :class="uvMode ? 'shadow-[6px_6px_0_#F5F2E8]' : 'shadow-[6px_6px_0_#0B0B0D]'"
            :style="{
              backgroundColor: layer.bg,
              transform: `translate3d(0, ${Math.round(delta * (idx % 2 === 0 ? -14 : 14))}px, 0)`,
            }"
          >
            <div class="flex items-center justify-between border-b-2 border-[#0B0B0D] pb-2 font-mono text-xs font-extrabold">
              <span>{{ layer.step }}</span>
              <span>0{{ idx + 1 }}</span>
            </div>
            <h3 class="mt-4 font-['Syne','Noto_Sans_SC',sans-serif] text-2xl font-extrabold tracking-tight">
              {{ layer.title }}
            </h3>
            <div class="mt-1 font-mono text-[11px] font-extrabold opacity-75">
              {{ layer.en }}
            </div>
            <p class="mt-3 text-sm leading-relaxed font-semibold">
              {{ layer.desc }}
            </p>
          </article>
        </div>
      </div>

      <!-- Torn Stub Vault (Collected Detached Stubs) -->
      <div
        class="border-[3px] p-6 transition-colors duration-300 sm:p-8"
        :class="
          uvMode
            ? 'border-[#D8FF00] bg-[#141418] text-[#F5F2E8]'
            : 'brutal-box-lg bg-[#F5F2E8] text-[#0B0B0D]'
        "
      >
        <div
          class="flex flex-wrap items-center justify-between gap-4 border-b-2 pb-4"
          :class="uvMode ? 'border-[#F5F2E8]/20' : 'border-[#0B0B0D]/25'"
        >
          <div>
            <div
              class="font-mono text-xs font-extrabold tracking-widest"
              :class="uvMode ? 'text-[#D8FF00]' : 'text-[#FF3D00]'"
            >
              STUB VAULT // 已撕票荧光存根票夹
            </div>
            <h3 class="mt-1 font-['Syne','Noto_Sans_SC',sans-serif] text-2xl font-extrabold sm:text-3xl">
              本次入场存根记录 ({{ stubArchive.length }})
            </h3>
          </div>

          <div class="flex flex-wrap gap-2.5">
            <button
              type="button"
              class="brutal-btn cursor-pointer bg-[#D8FF00] px-4 py-2 font-mono text-xs font-extrabold text-[#0B0B0D]"
              @click="emit('printFresh')"
            >
              + 再撕一张新票
            </button>
            <button
              type="button"
              class="brutal-btn cursor-pointer bg-[#FF3D00] px-4 py-2 font-mono text-xs font-extrabold text-[#F5F2E8]"
              @click="emit('openPoster')"
            >
              导出当前票根海报 ↗
            </button>
          </div>
        </div>

        <div
          v-if="stubArchive.length === 0"
          class="mt-6 border-2 border-dashed p-8 text-center font-mono text-sm"
          :class="uvMode ? 'border-[#F5F2E8]/35 text-[#F5F2E8]/75' : 'border-[#0B0B0D]/45 text-[#0B0B0D]/75'"
        >
          还没有已撕离的存根 — 回到上方「荧光纸票台」沿齿孔撕下副券，即可将限量存根收入票夹！
        </div>

        <div v-else class="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <div
            v-for="record in stubArchive"
            :key="record.id"
            class="border-[3px] border-[#0B0B0D] p-4 text-[#0B0B0D]"
            :class="uvMode ? 'shadow-[5px_5px_0_#F5F2E8]' : 'shadow-[5px_5px_0_#0B0B0D]'"
            :style="{ backgroundColor: getPaperColor(record.paperId) }"
          >
            <div class="flex items-center justify-between border-b-2 border-[#0B0B0D] pb-2 font-mono text-xs font-extrabold">
              <span>STUB {{ record.serial }}</span>
              <span class="bg-[#0B0B0D] px-1.5 py-0.5 text-[10px] text-[#D8FF00]">
                VERIFIED
              </span>
            </div>
            <div class="mt-3 font-['Syne',sans-serif] text-xl font-extrabold">
              {{ record.holder }}
            </div>
            <div class="mt-1 font-mono text-xs font-bold">
              {{ getStageLabel(record.stageId) }}
            </div>
            <div class="mt-3 flex items-center justify-between border-t border-[#0B0B0D]/35 pt-2 font-mono text-[10px] font-extrabold">
              <span>{{ record.stampCount }} 枚印章 · {{ record.tornAt }}</span>
              <span>{{ record.verifyHash }}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>
