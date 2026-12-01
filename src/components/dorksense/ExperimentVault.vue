<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref } from 'vue'
import { RouterLink } from 'vue-router'

type Category = 'ALL' | 'INTERACTION' | 'BRANDING' | 'SYSTEMS' | 'AUDIO/TOYS'

interface Experiment {
  id: string
  code: string
  title: string
  zhTitle: string
  category: Exclude<Category, 'ALL'>
  year: string
  cardBg: string
  cardText: string
  accentBg: string
  summary: string
  challenge: string
  deliverables: string[]
  metrics: { label: string; value: string }[]
  swatches: string[]
  artType: 'synth' | 'mono' | 'ticket' | 'type'
  route?: string
  routeLabel?: string
  routeIcon?: string
}

const categories: { key: Category; label: string }[] = [
  { key: 'ALL', label: 'ALL [04]' },
  { key: 'INTERACTION', label: 'INTERACTION' },
  { key: 'BRANDING', label: 'BRANDING' },
  { key: 'SYSTEMS', label: 'SYSTEMS' },
  { key: 'AUDIO/TOYS', label: 'AUDIO / TOYS' },
]

const activeCategory = ref<Category>('ALL')
const selectedWork = ref<Experiment | null>(null)

const works: Experiment[] = [
  {
    id: 'w1',
    code: 'EXP-01',
    title: 'KINETIC SYNTH 09',
    zhTitle: '浏览器音乐合成器玩具',
    category: 'AUDIO/TOYS',
    year: '2026',
    cardBg: 'bg-[#F5F2E8]',
    cardText: 'text-[#0B0B0D]',
    accentBg: 'bg-[#D8FF00]',
    summary:
      '将硬核模块化合成器面板搬进浏览器：每个旋钮、推子与触发垫都具备粗野主义弹簧反馈与实时波形可视化。',
    challenge:
      '用纯前端矢量图形与零延迟状态管理替代沉重贴图，在移动端触屏与桌面键鼠上保持同样爽脆的操作手感。',
    deliverables: ['Web Audio 合成引擎', '新粗野交互控件库', '60fps 矢量示波器'],
    metrics: [
      { label: 'AUDIO LATENCY', value: '< 8ms' },
      { label: 'BUNDLE SIZE', value: '38 KB' },
      { label: 'AVG SESSION', value: '6m 42s' },
    ],
    swatches: ['#D8FF00', '#0B0B0D', '#FF3D00', '#F5F2E8'],
    artType: 'synth',
    route: '/synth',
    routeLabel: '浏览器音乐合成器玩具',
    routeIcon: '🎛',
  },
  {
    id: 'w2',
    code: 'EXP-02',
    title: 'MONO_OS DESIGN KIT',
    zhTitle: '反模板企业级组件系统',
    category: 'SYSTEMS',
    year: '2026',
    cardBg: 'bg-[#1B4DFF]',
    cardText: 'text-[#F5F2E8]',
    accentBg: 'bg-[#FFE100]',
    summary:
      '为独立开发工具与极客硬件品牌打造的高对比度 UI 架构，包含 48 个带硬阴影与无障碍焦点环的 Vue 3 组件。',
    challenge: '兼顾新粗野主义的视觉叛逆感与复杂数据密集型工具的 WCAG AAA 级可读性标准。',
    deliverables: ['48+ Vue 3 组件', 'Tailwind v4 Token 体系', '完整键盘无障碍规范'],
    metrics: [
      { label: 'CONTRAST RATIO', value: '14.2:1' },
      { label: 'COMPONENTS', value: '48 SFC' },
      { label: 'A11Y SCORE', value: '100/100' },
    ],
    swatches: ['#1B4DFF', '#FFE100', '#0B0B0D', '#00F0A8'],
    artType: 'mono',
    route: '/mono-os',
    routeLabel: '反模板企业级组件系统',
    routeIcon: '⊞',
  },
  {
    id: 'w3',
    code: 'EXP-03',
    title: 'HYPER-TICKET ENGINE',
    zhTitle: '地下音乐节撕票交互官网',
    category: 'INTERACTION',
    year: '2025',
    cardBg: 'bg-[#00F0A8]',
    cardText: 'text-[#0B0B0D]',
    accentBg: 'bg-[#FF3D00]',
    summary:
      '把数字票务做成可撕拉、可盖章、带滚动视差的限量版荧光纸票体验，首发 48 小时内刷屏设计社区。',
    challenge: '在低端移动设备上依然实现丝滑的滚动分镜、票面微交互与瞬时海报分享生成。',
    deliverables: ['滚动同步视觉叙事', '可撕拉票据物理动效', '实时海报卡片导出'],
    metrics: [
      { label: 'CONVERSION', value: '+64%' },
      { label: 'SOCIAL SHARES', value: '18.4K' },
      { label: 'LCP SPEED', value: '0.7s' },
    ],
    swatches: ['#00F0A8', '#FF3D00', '#0B0B0D', '#F5F2E8'],
    artType: 'ticket',
    route: '/ticket',
    routeLabel: '地下音乐节撕票',
    routeIcon: '✂',
  },
  {
    id: 'w4',
    code: 'EXP-04',
    title: 'NOISE TYPE FOUNDRY',
    zhTitle: '可变字体动态海报商店',
    category: 'BRANDING',
    year: '2026',
    cardBg: 'bg-[#FF3D8B]',
    cardText: 'text-[#0B0B0D]',
    accentBg: 'bg-[#F5F2E8]',
    summary:
      '打破字库网站枯燥的字符表，用整屏撞色海报、可实时拉伸字重的试打台与粗犷网格重新定义字体选购。',
    challenge: '让访客在 3 秒内直接上手试打大标题并预览不同撞色背景下的印刷张力。',
    deliverables: ['品牌视觉识别系统', '实时可变字重试打台', '高转化粗野结账流'],
    metrics: [
      { label: 'TESTER USAGE', value: '91%' },
      { label: 'SALES LIFT', value: '2.8×' },
      { label: 'LIGHTHOUSE', value: '99/100' },
    ],
    swatches: ['#FF3D8B', '#D8FF00', '#0B0B0D', '#F5F2E8'],
    artType: 'type',
    route: '/foundry',
    routeLabel: '可变字体动态海报商店',
    routeIcon: 'Aa',
  },
]

const filteredWorks = computed(() =>
  activeCategory.value === 'ALL' ? works : works.filter((w) => w.category === activeCategory.value),
)

function onKeyDown(e: KeyboardEvent) {
  if (e.key === 'Escape' && selectedWork.value) {
    selectedWork.value = null
  }
}

onMounted(() => window.addEventListener('keydown', onKeyDown))
onUnmounted(() => window.removeEventListener('keydown', onKeyDown))
</script>

<template>
  <section
    id="vault"
    class="border-b-[3px] border-[#0B0B0D] bg-[#F5F2E8] bg-grid-paper py-16 sm:py-24"
  >
    <div class="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10">
      <!-- Header + Filter Pills -->
      <div class="ds-reveal mb-10 flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
        <div>
          <span
            class="brutal-box-sm inline-block bg-[#FF3D00] px-3 py-1 font-mono text-xs font-extrabold tracking-widest text-[#F5F2E8]"
          >
            02 // THE EXPERIMENT VAULT
          </span>
          <h2
            class="mt-4 font-['Syne','Archivo_Black',sans-serif] text-4xl leading-[0.95] font-extrabold tracking-tight text-[#0B0B0D] sm:text-6xl"
          >
            SELECTED LAB WORKS
          </h2>
        </div>

        <div class="flex flex-wrap gap-2.5" role="group" aria-label="按类别筛选实验作品">
          <button
            v-for="cat in categories"
            :key="cat.key"
            type="button"
            class="brutal-btn cursor-pointer px-3.5 py-2 font-mono text-xs font-extrabold tracking-wider"
            :class="
              activeCategory === cat.key
                ? 'bg-[#0B0B0D] text-[#D8FF00]'
                : 'bg-[#F5F2E8] text-[#0B0B0D] hover:bg-[#FFE100]'
            "
            @click="activeCategory = cat.key"
          >
            {{ cat.label }}
          </button>
        </div>
      </div>

      <!-- Cards Grid -->
      <div class="ds-reveal">
        <TransitionGroup name="vault-card" tag="div" class="grid gap-7 md:grid-cols-2">
          <article
            v-for="work in filteredWorks"
            :key="work.id"
            class="brutal-box-lg brutal-card-hover group flex flex-col overflow-hidden"
            :class="[work.cardBg, work.cardText]"
          >
            <!-- Top Meta Strip -->
            <div
              class="flex items-center justify-between border-b-[3px] border-[#0B0B0D] bg-[#0B0B0D] px-4 py-2 font-mono text-xs font-bold text-[#F5F2E8]"
            >
              <span class="text-[#D8FF00]">{{ work.code }} // {{ work.category }}</span>
              <span>{{ work.year }}</span>
            </div>

            <!-- Custom Generative Neo-Brutalist Artwork Thumbnail -->
            <component
              :is="work.route ? RouterLink : 'div'"
              :to="work.route"
              class="relative block h-56 overflow-hidden border-b-[3px] border-[#0B0B0D] bg-[#0B0B0D] p-5 sm:h-64"
              :aria-label="work.route ? `进入${work.routeLabel}独立交互页面` : undefined"
            >
              <!-- Art 1: Synth -->
              <svg
                v-if="work.artType === 'synth'"
                viewBox="0 0 420 200"
                class="h-full w-full"
                aria-hidden="true"
              >
                <rect
                  x="4"
                  y="4"
                  width="412"
                  height="192"
                  fill="#D8FF00"
                  stroke="#0B0B0D"
                  stroke-width="5"
                />
                <g stroke="#0B0B0D" stroke-width="4">
                  <circle cx="84" cy="76" r="34" fill="#F5F2E8" />
                  <line x1="84" y1="76" x2="105" y2="52" stroke="#FF3D00" stroke-width="6" />
                  <circle cx="176" cy="76" r="34" fill="#00F0A8" />
                  <line x1="176" y1="76" x2="152" y2="58" stroke="#0B0B0D" stroke-width="6" />
                  <rect x="240" y="34" width="148" height="84" fill="#0B0B0D" />
                  <polyline
                    points="252,82 272,48 294,104 316,52 338,98 360,58 378,78"
                    fill="none"
                    stroke="#D8FF00"
                    stroke-width="4"
                  />
                  <rect x="34" y="138" width="54" height="34" fill="#FF3D00" />
                  <rect x="102" y="138" width="54" height="34" fill="#1B4DFF" />
                  <rect x="170" y="138" width="54" height="34" fill="#F5F2E8" />
                  <rect x="238" y="138" width="150" height="34" fill="#FFE100" />
                </g>
              </svg>

              <!-- Art 2: Mono OS -->
              <svg
                v-else-if="work.artType === 'mono'"
                viewBox="0 0 420 200"
                class="h-full w-full"
                aria-hidden="true"
              >
                <rect
                  x="4"
                  y="4"
                  width="412"
                  height="192"
                  fill="#FFE100"
                  stroke="#0B0B0D"
                  stroke-width="5"
                />
                <rect
                  x="24"
                  y="24"
                  width="230"
                  height="152"
                  fill="#F5F2E8"
                  stroke="#0B0B0D"
                  stroke-width="4"
                />
                <rect x="24" y="24" width="230" height="30" fill="#0B0B0D" />
                <rect
                  x="42"
                  y="72"
                  width="194"
                  height="24"
                  fill="#00F0A8"
                  stroke="#0B0B0D"
                  stroke-width="3"
                />
                <rect
                  x="42"
                  y="108"
                  width="110"
                  height="48"
                  fill="#FF3D00"
                  stroke="#0B0B0D"
                  stroke-width="3"
                />
                <rect
                  x="164"
                  y="108"
                  width="72"
                  height="48"
                  fill="#1B4DFF"
                  stroke="#0B0B0D"
                  stroke-width="3"
                />
                <circle cx="336" cy="100" r="56" fill="#0B0B0D" />
                <circle cx="336" cy="100" r="32" fill="#D8FF00" stroke="#0B0B0D" stroke-width="4" />
                <rect x="328" y="92" width="16" height="16" fill="#0B0B0D" />
              </svg>

              <!-- Art 3: Hyper Ticket -->
              <svg
                v-else-if="work.artType === 'ticket'"
                viewBox="0 0 420 200"
                class="h-full w-full"
                aria-hidden="true"
              >
                <rect
                  x="4"
                  y="4"
                  width="412"
                  height="192"
                  fill="#FF3D00"
                  stroke="#0B0B0D"
                  stroke-width="5"
                />
                <g transform="rotate(-4 210 100)">
                  <rect
                    x="36"
                    y="34"
                    width="348"
                    height="132"
                    fill="#F5F2E8"
                    stroke="#0B0B0D"
                    stroke-width="5"
                  />
                  <line
                    x1="274"
                    y1="34"
                    x2="274"
                    y2="166"
                    stroke="#0B0B0D"
                    stroke-width="4"
                    stroke-dasharray="10 8"
                  />
                  <rect x="58" y="54" width="190" height="34" fill="#0B0B0D" />
                  <text
                    x="72"
                    y="78"
                    fill="#D8FF00"
                    font-family="monospace"
                    font-size="20"
                    font-weight="bold"
                  >
                    ADMIT ONE ★
                  </text>
                  <rect
                    x="58"
                    y="104"
                    width="116"
                    height="42"
                    fill="#00F0A8"
                    stroke="#0B0B0D"
                    stroke-width="3"
                  />
                  <rect
                    x="294"
                    y="54"
                    width="68"
                    height="92"
                    fill="#FFE100"
                    stroke="#0B0B0D"
                    stroke-width="3"
                  />
                </g>
              </svg>

              <!-- Art 4: Noise Type -->
              <svg v-else viewBox="0 0 420 200" class="h-full w-full" aria-hidden="true">
                <rect
                  x="4"
                  y="4"
                  width="412"
                  height="192"
                  fill="#0B0B0D"
                  stroke="#F5F2E8"
                  stroke-width="4"
                />
                <text
                  x="24"
                  y="124"
                  fill="#D8FF00"
                  font-family="Syne, sans-serif"
                  font-size="112"
                  font-weight="900"
                >
                  Aa
                </text>
                <rect
                  x="218"
                  y="26"
                  width="176"
                  height="62"
                  fill="#FF3D8B"
                  stroke="#F5F2E8"
                  stroke-width="4"
                />
                <text
                  x="234"
                  y="66"
                  fill="#0B0B0D"
                  font-family="monospace"
                  font-size="26"
                  font-weight="900"
                >
                  WGHT 900
                </text>
                <rect
                  x="218"
                  y="106"
                  width="176"
                  height="62"
                  fill="#00F0A8"
                  stroke="#F5F2E8"
                  stroke-width="4"
                />
                <text
                  x="234"
                  y="146"
                  fill="#0B0B0D"
                  font-family="monospace"
                  font-size="24"
                  font-weight="900"
                >
                  SLANT -12
                </text>
              </svg>

              <!-- Hover Stamp Overlay -->
              <span
                class="brutal-box-sm absolute right-4 bottom-4 bg-[#D8FF00] px-2.5 py-1 font-mono text-[11px] font-extrabold text-[#0B0B0D] transition-transform duration-200 group-hover:-rotate-3 group-hover:scale-105"
              >
                {{ work.route ? `进入${work.routeLabel} ↗` : 'INSPECT CASE ↗' }}
              </span>
            </component>

            <!-- Content Body -->
            <div class="flex flex-1 flex-col justify-between p-6">
              <div>
                <h3
                  class="font-['Syne',sans-serif] text-2xl font-extrabold tracking-tight sm:text-3xl"
                >
                  {{ work.title }}
                </h3>
                <p class="mt-1 font-mono text-xs font-bold opacity-80">
                  {{ work.zhTitle }}
                </p>
                <p class="mt-4 text-sm leading-relaxed font-medium opacity-95 sm:text-base">
                  {{ work.summary }}
                </p>
              </div>

              <div
                class="mt-6 flex flex-wrap items-center justify-between gap-4 border-t-2 border-current/25 pt-4"
              >
                <div class="flex items-center gap-1.5" aria-label="项目色彩方案">
                  <span
                    v-for="hex in work.swatches"
                    :key="hex"
                    class="h-5 w-5 border-2 border-[#0B0B0D]"
                    :style="{ backgroundColor: hex }"
                    :title="hex"
                  />
                </div>

                <div class="flex flex-wrap items-center gap-2.5">
                  <RouterLink
                    v-if="work.route"
                    :to="work.route"
                    class="brutal-btn inline-flex items-center gap-1.5 bg-[#0B0B0D] px-4 py-2 font-mono text-xs font-extrabold tracking-wider text-[#D8FF00]"
                  >
                    <span>{{ work.routeIcon ?? '↗' }} {{ work.routeLabel }} ↗</span>
                  </RouterLink>

                  <button
                    type="button"
                    class="brutal-btn cursor-pointer px-4 py-2 font-mono text-xs font-extrabold tracking-wider text-[#0B0B0D]"
                    :class="work.accentBg"
                    @click="selectedWork = work"
                  >
                    打开实验档案 →
                  </button>
                </div>
              </div>
            </div>
          </article>
        </TransitionGroup>
      </div>
    </div>

    <!-- Neo-Brutalist Case Study Modal -->
    <Teleport to="body">
      <div
        v-if="selectedWork"
        class="fixed inset-0 z-[100] flex items-center justify-center bg-[#0B0B0D]/75 p-4 backdrop-blur-xs"
        role="dialog"
        aria-modal="true"
        :aria-label="selectedWork.title"
        @click.self="selectedWork = null"
      >
        <div
          class="brutal-box-lg max-h-[90vh] w-full max-w-2xl overflow-y-auto bg-[#F5F2E8] text-[#0B0B0D]"
        >
          <div
            class="flex items-center justify-between border-b-[3px] border-[#0B0B0D] bg-[#D8FF00] px-5 py-3"
          >
            <span class="font-mono text-xs font-extrabold tracking-widest">
              CASE FILE // {{ selectedWork.code }} — {{ selectedWork.category }}
            </span>
            <button
              type="button"
              class="brutal-btn cursor-pointer bg-[#FF3D00] px-3 py-1 font-mono text-xs font-extrabold text-[#F5F2E8]"
              @click="selectedWork = null"
            >
              CLOSE [ESC]
            </button>
          </div>

          <div class="p-6 sm:p-8">
            <h3 class="font-['Syne',sans-serif] text-3xl font-extrabold tracking-tight sm:text-4xl">
              {{ selectedWork.title }}
            </h3>
            <p class="mt-1 font-mono text-sm font-bold text-[#1B4DFF]">
              {{ selectedWork.zhTitle }} · {{ selectedWork.year }}
            </p>

            <p class="mt-5 text-base leading-relaxed font-semibold">
              {{ selectedWork.summary }}
            </p>

            <div class="mt-5 border-[3px] border-[#0B0B0D] bg-[#EDE8D5] p-4">
              <div class="font-mono text-xs font-extrabold tracking-wider text-[#FF3D00]">
                TECHNICAL CHALLENGE // 技术突破点
              </div>
              <p class="mt-2 text-sm leading-relaxed font-medium">
                {{ selectedWork.challenge }}
              </p>
            </div>

            <!-- Metrics row -->
            <div class="mt-6 grid grid-cols-3 gap-3">
              <div
                v-for="m in selectedWork.metrics"
                :key="m.label"
                class="brutal-box-sm bg-[#0B0B0D] p-3 text-center text-[#F5F2E8]"
              >
                <div
                  class="font-['Syne',sans-serif] text-xl font-extrabold text-[#D8FF00] sm:text-2xl"
                >
                  {{ m.value }}
                </div>
                <div class="mt-1 font-mono text-[10px] font-bold tracking-wider opacity-80">
                  {{ m.label }}
                </div>
              </div>
            </div>

            <!-- Deliverables -->
            <div class="mt-6">
              <div class="font-mono text-xs font-extrabold tracking-wider uppercase">
                DELIVERABLES // 交付模块
              </div>
              <div class="mt-2.5 flex flex-wrap gap-2">
                <span
                  v-for="d in selectedWork.deliverables"
                  :key="d"
                  class="border-2 border-[#0B0B0D] bg-[#00F0A8] px-3 py-1 font-mono text-xs font-extrabold"
                >
                  ✓ {{ d }}
                </span>
              </div>
            </div>

            <!-- Live Experience Entry (when standalone interactive route exists) -->
            <div v-if="selectedWork.route" class="mt-7 border-t-[3px] border-[#0B0B0D] pt-5">
              <RouterLink
                :to="selectedWork.route"
                class="brutal-btn inline-flex items-center gap-2 bg-[#0B0B0D] px-5 py-3 font-mono text-xs font-extrabold tracking-wider text-[#D8FF00]"
                @click="selectedWork = null"
              >
                <span
                  >{{ selectedWork.routeIcon ?? '↗' }} 进入「{{
                    selectedWork.routeLabel
                  }}」独立交互页面 ↗</span
                >
              </RouterLink>
            </div>
          </div>
        </div>
      </div>
    </Teleport>
  </section>
</template>

<style scoped>
.vault-card-enter-active {
  transition:
    opacity 240ms cubic-bezier(0.22, 1, 0.36, 1),
    transform 240ms cubic-bezier(0.22, 1, 0.36, 1);
}

.vault-card-leave-active {
  transition:
    opacity 150ms ease,
    transform 150ms ease;
}

.vault-card-enter-from,
.vault-card-leave-to {
  opacity: 0;
  transform: translateY(14px) scale(0.97);
}

.vault-card-move {
  transition: transform 240ms cubic-bezier(0.22, 1, 0.36, 1);
}

@media (prefers-reduced-motion: reduce) {
  .vault-card-enter-active,
  .vault-card-leave-active,
  .vault-card-move {
    transition: none;
  }
}
</style>
