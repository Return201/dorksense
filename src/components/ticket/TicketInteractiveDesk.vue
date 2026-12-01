<script setup lang="ts">
import TearableTicket from '@/components/ticket/TearableTicket.vue'
import TicketStampMark from '@/components/ticket/TicketStampMark.vue'
import {
  FESTIVAL_STAGES,
  PAPER_STOCKS,
  STAMP_DEFINITIONS,
  type FestivalStage,
  type PaperStock,
  type PaperStockId,
  type PlacedStamp,
  type StageId,
  type StampDefinition,
  type StampTypeId,
} from '@/types/ticket'

defineProps<{
  paper: PaperStock
  stage: FestivalStage
  holder: string
  serial: string
  uvMode: boolean
  activeStamp: StampDefinition
  placedStamps: PlacedStamp[]
  selectedStampUid: string | null
  selectedStamp: PlacedStamp | null
  tearProgress: number
  isTorn: boolean
  tornAt: string | null
  verifyHash: string
  lastFeedback: string
  canAddStamp: boolean
  maxStamps: number
}>()

defineEmits<{
  'update:holder': [value: string]
  selectPaper: [id: PaperStockId]
  selectStage: [id: StageId]
  rerollSerial: []
  selectStamp: [id: StampTypeId]
  stampAt: [xPercent: number, yPercent: number]
  selectPlacedStamp: [uid: string | null]
  rotatePlacedStamp: [uid: string, deltaDeg: number]
  setPlacedStampRotation: [uid: string, angleDeg: number]
  removePlacedStamp: [uid: string]
  quickStamp: []
  undoStamp: []
  clearStamps: []
  updateTear: [progress: number]
  releaseTear: []
  completeTear: []
  printFresh: []
  openPoster: []
  toggleUv: []
}>()
</script>

<template>
  <section
    id="ticket-desk"
    class="border-b-[3px] py-14 transition-colors duration-300 sm:py-20"
    :class="
      uvMode
        ? 'border-[#D8FF00] bg-[#0B0B0D] text-[#F5F2E8]'
        : 'bg-grid-paper border-[#0B0B0D] bg-[#F5F2E8] text-[#0B0B0D]'
    "
  >
    <div class="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10">
      <!-- Section Header -->
      <div class="mb-8 flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
        <div>
          <span
            class="brutal-box-sm inline-block px-3 py-1 font-mono text-xs font-extrabold tracking-widest"
            :class="uvMode ? 'bg-[#D8FF00] text-[#0B0B0D]' : 'bg-[#FF3D00] text-[#F5F2E8]'"
          >
            02 // INTERACTIVE TICKET BENCH · 限量荧光纸票台
          </span>
          <h2 class="mt-4 font-['Syne','Archivo_Black','Noto_Sans_SC',sans-serif] text-3xl leading-[0.95] font-extrabold tracking-tight sm:text-5xl">
            选纸 · 盖章 · 沿齿孔撕票
          </h2>
        </div>

        <div class="flex flex-wrap gap-2.5">
          <button
            type="button"
            class="brutal-btn cursor-pointer bg-[#FFE100] px-4 py-2 font-mono text-xs font-extrabold text-[#0B0B0D]"
            @click="$emit('printFresh')"
          >
            ↻ 重新打印新票
          </button>
          <button
            type="button"
            class="brutal-btn cursor-pointer bg-[#1B4DFF] px-4 py-2 font-mono text-xs font-extrabold text-[#F5F2E8]"
            @click="$emit('openPoster')"
          >
            ⊞ 生成票根海报 ↗
          </button>
        </div>
      </div>

      <!-- Control Deck: Paper Stock + Holder/Stage + Rubber Stamp Ink Box -->
      <div class="grid gap-5 lg:grid-cols-12">
        <!-- Left Panel: Paper Stock & Ticket Info -->
        <div
          class="border-[3px] p-5 lg:col-span-5"
          :class="
            uvMode
              ? 'border-[#D8FF00] bg-[#141418] text-[#F5F2E8]'
              : 'brutal-box bg-[#EDE8D5] text-[#0B0B0D]'
          "
        >
          <div class="flex items-center justify-between border-b-2 border-current/25 pb-2.5">
            <span class="font-mono text-xs font-extrabold tracking-widest">
              A // 限量荧光纸材与票面信息
            </span>
            <button
              type="button"
              class="cursor-pointer border-2 border-current px-2 py-0.5 font-mono text-[10px] font-extrabold hover:bg-[#D8FF00] hover:text-[#0B0B0D]"
              @click="$emit('rerollSerial')"
            >
              摇号 {{ serial }}
            </button>
          </div>

          <!-- 4 Fluorescent Paper Stocks -->
          <div class="mt-4">
            <div class="font-mono text-[11px] font-extrabold tracking-wider opacity-80">
              FLUORESCENT STOCK // 选择 300G 荧光特种纸
            </div>
            <div class="mt-2 grid grid-cols-2 gap-2.5 sm:grid-cols-4 lg:grid-cols-2">
              <button
                v-for="stock in PAPER_STOCKS"
                :key="stock.id"
                type="button"
                class="brutal-btn flex cursor-pointer items-center justify-between px-3 py-2 text-left font-mono text-xs font-extrabold text-[#0B0B0D]"
                :style="{ backgroundColor: stock.bg }"
                :class="paper.id === stock.id ? 'ring-3 ring-[#0B0B0D] ring-offset-2' : 'opacity-85 hover:opacity-100'"
                :aria-pressed="paper.id === stock.id"
                @click="$emit('selectPaper', stock.id)"
              >
                <div>
                  <div class="leading-tight">{{ stock.zhName }}</div>
                  <div class="text-[10px] opacity-75">{{ stock.name }}</div>
                </div>
                <span v-if="paper.id === stock.id" aria-hidden="true">✓</span>
              </button>
            </div>
          </div>

          <!-- Holder Name + Stage Selector -->
          <div class="mt-5 grid gap-3 sm:grid-cols-2">
            <div>
              <label for="ticket-holder-input" class="block font-mono text-[11px] font-extrabold tracking-wider opacity-80">
                HOLDER // 持票人代号
              </label>
              <input
                id="ticket-holder-input"
                type="text"
                maxlength="18"
                :value="holder"
                placeholder="输入你的代号"
                class="mt-1.5 w-full border-[3px] border-[#0B0B0D] bg-[#F5F2E8] px-3 py-2 font-mono text-sm font-extrabold text-[#0B0B0D] uppercase"
                @input="$emit('update:holder', ($event.target as HTMLInputElement).value)"
              />
            </div>

            <div>
              <label for="ticket-stage-select" class="block font-mono text-[11px] font-extrabold tracking-wider opacity-80">
                STAGE // 演出舞台
              </label>
              <select
                id="ticket-stage-select"
                :value="stage.id"
                class="mt-1.5 w-full cursor-pointer border-[3px] border-[#0B0B0D] bg-[#F5F2E8] px-3 py-2 font-mono text-sm font-extrabold text-[#0B0B0D]"
                @change="$emit('selectStage', ($event.target as HTMLSelectElement).value as StageId)"
              >
                <option v-for="item in FESTIVAL_STAGES" :key="item.id" :value="item.id">
                  {{ item.code }} · {{ item.zhName }}
                </option>
              </select>
            </div>
          </div>
        </div>

        <!-- Right Panel: Rubber Stamp Ink Tray -->
        <div
          class="border-[3px] p-5 lg:col-span-7"
          :class="
            uvMode
              ? 'border-[#00F0A8] bg-[#141418] text-[#F5F2E8]'
              : 'brutal-box bg-[#F5F2E8] text-[#0B0B0D]'
          "
        >
          <div class="flex flex-wrap items-center justify-between gap-2 border-b-2 border-current/25 pb-2.5">
            <span class="font-mono text-xs font-extrabold tracking-widest">
              B // 橡皮印章台（选中印章后点击下方票面任意位置盖章）
            </span>
            <span class="border-2 border-current px-2 py-0.5 font-mono text-[11px] font-extrabold tabular-nums">
              STAMPS {{ placedStamps.length }} / {{ maxStamps }}
            </span>
          </div>

          <!-- 5 Stamp Selectors -->
          <div class="mt-4 grid grid-cols-2 gap-2.5 sm:grid-cols-5">
            <button
              v-for="stamp in STAMP_DEFINITIONS"
              :key="stamp.id"
              type="button"
              class="brutal-btn flex cursor-pointer flex-col items-center justify-between gap-1.5 p-2.5 text-center"
              :class="
                activeStamp.id === stamp.id
                  ? 'bg-[#D8FF00] text-[#0B0B0D]'
                  : uvMode
                    ? 'bg-[#1D1D24] text-[#F5F2E8] hover:bg-[#282832]'
                    : 'bg-[#EDE8D5] text-[#0B0B0D] hover:bg-[#FFE100]'
              "
              :aria-pressed="activeStamp.id === stamp.id"
              @click="$emit('selectStamp', stamp.id)"
            >
              <TicketStampMark :type-id="stamp.id" :uv-mode="uvMode && activeStamp.id !== stamp.id" compact />
              <span class="font-mono text-[11px] leading-tight font-extrabold">
                {{ stamp.zhLabel }}
              </span>
            </button>
          </div>

          <!-- Stamp Action Controls -->
          <div class="mt-4 flex flex-wrap items-center justify-between gap-2.5 border-t-2 border-current/20 pt-3.5">
            <div class="flex flex-wrap gap-2">
              <button
                data-quick-stamp
                type="button"
                :disabled="!canAddStamp"
                class="brutal-btn cursor-pointer bg-[#00F0A8] px-4 py-2 font-mono text-xs font-extrabold text-[#0B0B0D] disabled:cursor-not-allowed disabled:opacity-45"
                @click="$emit('quickStamp')"
              >
                ✦ 盖下「{{ activeStamp.zhLabel }}」
              </button>

              <button
                type="button"
                :disabled="placedStamps.length === 0"
                class="brutal-btn cursor-pointer bg-[#F5F2E8] px-3 py-2 font-mono text-xs font-extrabold text-[#0B0B0D] disabled:cursor-not-allowed disabled:opacity-45"
                @click="$emit('undoStamp')"
              >
                ↶ 撤销
              </button>

              <button
                type="button"
                :disabled="placedStamps.length === 0"
                class="brutal-btn cursor-pointer bg-[#F5F2E8] px-3 py-2 font-mono text-xs font-extrabold text-[#FF3D00] disabled:cursor-not-allowed disabled:opacity-45"
                @click="$emit('clearStamps')"
              >
                ✕ 清空印章
              </button>
            </div>

            <button
              type="button"
              class="brutal-btn cursor-pointer px-3 py-2 font-mono text-xs font-extrabold"
              :class="uvMode ? 'bg-[#D8FF00] text-[#0B0B0D]' : 'bg-[#0B0B0D] text-[#D8FF00]'"
              @click="$emit('toggleUv')"
            >
              {{ uvMode ? '✦ 切回自然光' : '☾ UV 黑光灯显影' }}
            </button>
          </div>

          <!-- Selected Placed Stamp Precision Editor -->
          <div
            v-if="selectedStamp"
            data-selected-stamp-panel
            class="mt-3.5 flex flex-wrap items-center justify-between gap-3 border-2 border-[#0B0B0D] bg-[#D8FF00] px-3 py-2 font-mono text-xs font-extrabold text-[#0B0B0D]"
          >
            <div class="flex flex-1 flex-wrap items-center gap-2">
              <span>已选中印章角度:</span>
              <input
                data-stamp-angle-slider
                type="range"
                min="-180"
                max="180"
                step="1"
                :value="selectedStamp.rotation"
                aria-label="调整选中印章旋转角度"
                class="w-28 cursor-pointer accent-[#0B0B0D] sm:w-36"
                @input="
                  $emit(
                    'setPlacedStampRotation',
                    selectedStamp.uid,
                    Number(($event.target as HTMLInputElement).value),
                  )
                "
              />
              <span class="w-11 text-right tabular-nums">{{ selectedStamp.rotation }}°</span>
            </div>

            <div class="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                class="cursor-pointer border-2 border-[#0B0B0D] bg-[#F5F2E8] px-2 py-0.5 text-[11px] font-extrabold hover:bg-[#FFE100]"
                @click="$emit('rotatePlacedStamp', selectedStamp.uid, -15)"
              >
                ↺ -15°
              </button>
              <button
                type="button"
                class="cursor-pointer border-2 border-[#0B0B0D] bg-[#F5F2E8] px-2 py-0.5 text-[11px] font-extrabold hover:bg-[#FFE100]"
                @click="$emit('setPlacedStampRotation', selectedStamp.uid, 0)"
              >
                0°
              </button>
              <button
                type="button"
                class="cursor-pointer border-2 border-[#0B0B0D] bg-[#F5F2E8] px-2 py-0.5 text-[11px] font-extrabold hover:bg-[#FFE100]"
                @click="$emit('rotatePlacedStamp', selectedStamp.uid, 15)"
              >
                ↻ +15°
              </button>
              <button
                type="button"
                class="cursor-pointer border-2 border-[#0B0B0D] bg-[#FF3D00] px-2 py-0.5 text-[11px] font-extrabold text-[#F5F2E8]"
                @click="$emit('removePlacedStamp', selectedStamp.uid)"
              >
                ✕ 删除此章
              </button>
            </div>
          </div>
        </div>
      </div>

      <!-- Centerpiece: Tactile Tearable & Stampable Ticket Stage -->
      <div
        class="mt-7 border-[3px] p-4 transition-colors duration-300 sm:p-8"
        :class="
          uvMode
            ? 'border-[#D8FF00] bg-[#070709] shadow-[8px_8px_0_#00F0A8]'
            : 'brutal-box-lg bg-[#EDE8D5]'
        "
      >
        <TearableTicket
          :paper="paper"
          :stage="stage"
          :holder="holder"
          :serial="serial"
          :uv-mode="uvMode"
          :active-stamp="activeStamp"
          :placed-stamps="placedStamps"
          :selected-stamp-uid="selectedStampUid"
          :tear-progress="tearProgress"
          :is-torn="isTorn"
          :torn-at="tornAt"
          :verify-hash="verifyHash"
          :can-add-stamp="canAddStamp"
          @stamp-at="(x, y) => $emit('stampAt', x, y)"
          @select-placed-stamp="(uid) => $emit('selectPlacedStamp', uid)"
          @rotate-placed-stamp="(uid, delta) => $emit('rotatePlacedStamp', uid, delta)"
          @set-placed-stamp-rotation="(uid, angle) => $emit('setPlacedStampRotation', uid, angle)"
          @remove-placed-stamp="(uid) => $emit('removePlacedStamp', uid)"
          @update-tear="(p) => $emit('updateTear', p)"
          @release-tear="$emit('releaseTear')"
          @complete-tear="$emit('completeTear')"
        />

        <!-- Live Terminal Feedback Strip -->
        <div
          class="mx-auto mt-4 flex max-w-4xl flex-wrap items-center justify-between gap-2 border-2 border-[#0B0B0D] bg-[#D8FF00] px-4 py-2 font-mono text-xs font-extrabold text-[#0B0B0D]"
          role="status"
          aria-live="polite"
        >
          <span>LOG // {{ lastFeedback }}</span>
          <span class="opacity-75">{{ paper.paperCode }} · {{ stage.code }}</span>
        </div>
      </div>
    </div>
  </section>
</template>
