<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref } from 'vue'
import { STAMP_DEFINITIONS, type FestivalStage, type PaperStock, type PlacedStamp } from '@/types/ticket'

const props = defineProps<{
  open: boolean
  paper: PaperStock
  stage: FestivalStage
  holder: string
  serial: string
  uvMode: boolean
  placedStamps: PlacedStamp[]
  isTorn: boolean
  tornAt: string | null
  verifyHash: string
}>()

const emit = defineEmits<{
  close: []
}>()

const exportedNotice = ref(false)

function getStampDef(id: PlacedStamp['typeId']) {
  return STAMP_DEFINITIONS.find((s) => s.id === id) ?? STAMP_DEFINITIONS[0]!
}

const posterSvgMarkup = computed(() => {
  const bg = props.uvMode ? '#0B0B0D' : '#F5F2E8'
  const cardBg = props.uvMode ? '#14141A' : props.paper.bg
  const cardInk = props.uvMode ? props.paper.bg : '#0B0B0D'
  const frameStroke = props.uvMode ? props.paper.bg : '#0B0B0D'
  const holderSafe = (props.holder.trim() || 'DORK_026').replace(/[<>&"]/g, '')
  const stubShift = props.isTorn ? 'translate(26, 14) rotate(8 640 260)' : ''

  const stampNodes = props.placedStamps
    .map((s) => {
      const def = getStampDef(s.typeId)
      const color = props.uvMode ? def.uvColor : def.inkColor
      const cx = Math.round(46 + (s.x / 100) * 496)
      const cy = Math.round(102 + (s.y / 100) * 312)
      return `
        <g transform="translate(${cx}, ${cy}) rotate(${s.rotation})">
          <rect x="-56" y="-26" width="112" height="52" rx="6" fill="none" stroke="${color}" stroke-width="4" stroke-dasharray="16 3" />
          <text x="0" y="5" text-anchor="middle" fill="${color}" font-family="monospace" font-size="14" font-weight="900">${def.label}</text>
        </g>`
    })
    .join('')

  return `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 820 520" width="820" height="520">
  <rect width="820" height="520" fill="${bg}" />
  <rect x="16" y="16" width="788" height="488" fill="none" stroke="${frameStroke}" stroke-width="5" />
  <text x="46" y="64" fill="${props.uvMode ? '#D8FF00' : '#0B0B0D'}" font-family="monospace" font-size="16" font-weight="900">DORKSENSE // 地下音乐节限量荧光票根海报</text>
  <text x="774" y="64" text-anchor="end" fill="${props.uvMode ? '#00F0A8' : '#FF3D00'}" font-family="monospace" font-size="16" font-weight="900">${props.serial}</text>

  <!-- Main Ticket Body -->
  <g>
    <rect x="46" y="102" width="496" height="312" fill="${cardBg}" stroke="${frameStroke}" stroke-width="5" />
    <text x="72" y="144" fill="${cardInk}" font-family="monospace" font-size="14" font-weight="900">SUB-BASS 026 · ${props.paper.paperCode} · ${props.stage.gate}</text>
    <line x1="72" y1="158" x2="516" y2="158" stroke="${cardInk}" stroke-width="3" />
    <text x="72" y="218" fill="${cardInk}" font-family="sans-serif" font-size="42" font-weight="900">${props.stage.name}</text>
    <text x="72" y="252" fill="${cardInk}" font-family="monospace" font-size="16" font-weight="800">${props.stage.zhName} · ${props.stage.bpm} · ${props.stage.timeSlot}</text>
    <text x="72" y="346" fill="${cardInk}" font-family="monospace" font-size="12" font-weight="800">HOLDER</text>
    <text x="72" y="380" fill="${cardInk}" font-family="sans-serif" font-size="28" font-weight="900">${holderSafe}</text>
    <text x="516" y="380" text-anchor="end" fill="${cardInk}" font-family="monospace" font-size="14" font-weight="900">${props.verifyHash}</text>
    ${stampNodes}
  </g>

  <!-- Detachable Stub -->
  <g transform="${stubShift}">
    <rect x="556" y="102" width="194" height="312" fill="${cardBg}" stroke="${frameStroke}" stroke-width="5" stroke-dasharray="${props.isTorn ? '0' : '10 6'}" />
    <text x="576" y="144" fill="${cardInk}" font-family="monospace" font-size="13" font-weight="900">STUB // ${props.isTorn ? 'TORN ✓' : 'INTACT'}</text>
    <text x="576" y="204" fill="${cardInk}" font-family="sans-serif" font-size="26" font-weight="900">ADMIT ONE</text>
    <text x="576" y="236" fill="${cardInk}" font-family="monospace" font-size="14" font-weight="800">${props.stage.gate}</text>
    <text x="576" y="366" fill="${cardInk}" font-family="monospace" font-size="12" font-weight="800">${props.serial}</text>
    <text x="576" y="388" fill="${cardInk}" font-family="monospace" font-size="11" font-weight="800">${props.tornAt ? `CHECKED ${props.tornAt}` : 'READY TO TEAR'}</text>
  </g>

  <text x="46" y="476" fill="${props.uvMode ? '#F5F2E8' : '#0B0B0D'}" font-family="monospace" font-size="13" font-weight="800">HYPER-TICKET ENGINE · ${props.placedStamps.length} STAMPS · ${props.uvMode ? 'UV BLACKLIGHT EDITION' : 'DAYLIGHT FLUORESCENT EDITION'}</text>
</svg>`.trim()
})

function downloadSvgPoster() {
  const blob = new Blob([posterSvgMarkup.value], { type: 'image/svg+xml;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = `sub-bass-026-ticket-${props.verifyHash.toLowerCase()}.svg`
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  URL.revokeObjectURL(url)
  exportedNotice.value = true
  window.setTimeout(() => {
    exportedNotice.value = false
  }, 2400)
}

function onKeyDown(e: KeyboardEvent) {
  if (e.key === 'Escape' && props.open) {
    emit('close')
  }
}

onMounted(() => window.addEventListener('keydown', onKeyDown))
onUnmounted(() => window.removeEventListener('keydown', onKeyDown))
</script>

<template>
  <Teleport to="body">
    <div
      v-if="open"
      class="fixed inset-0 z-[120] flex items-center justify-center bg-[#0B0B0D]/80 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label="限量荧光票根海报预览"
      @click.self="emit('close')"
    >
      <div class="brutal-box-lg max-h-[92vh] w-full max-w-4xl overflow-y-auto bg-[#F5F2E8] text-[#0B0B0D]">
        <!-- Modal Header -->
        <div class="flex flex-wrap items-center justify-between gap-2 border-b-[3px] border-[#0B0B0D] bg-[#D8FF00] px-5 py-3">
          <span class="font-mono text-xs font-extrabold tracking-widest">
            FLUORESCENT POSTER PREVIEW // 实时荧光票根海报导出
          </span>
          <button
            type="button"
            class="brutal-btn cursor-pointer bg-[#FF3D00] px-3 py-1 font-mono text-xs font-extrabold text-[#F5F2E8]"
            @click="emit('close')"
          >
            关闭 [ESC]
          </button>
        </div>

        <!-- SVG Poster Stage -->
        <div class="p-5 sm:p-7">
          <div
            class="overflow-hidden border-[3px] border-[#0B0B0D] bg-[#0B0B0D]"
            v-html="posterSvgMarkup"
          />

          <div class="mt-5 flex flex-wrap items-center justify-between gap-3">
            <div class="font-mono text-xs font-bold">
              包含当前荧光纸材 ({{ paper.zhName }})、{{ placedStamps.length }} 枚印章、{{ isTorn ? '已撕离存根状态' : '完整未撕票状态' }}。
            </div>
            <button
              type="button"
              class="brutal-btn cursor-pointer bg-[#00F0A8] px-5 py-2.5 font-mono text-xs font-extrabold text-[#0B0B0D]"
              @click="downloadSvgPoster"
            >
              {{ exportedNotice ? '✓ 已下载 SVG 海报' : '↓ 下载矢量票根海报 (.SVG)' }}
            </button>
          </div>
        </div>
      </div>
    </div>
  </Teleport>
</template>
