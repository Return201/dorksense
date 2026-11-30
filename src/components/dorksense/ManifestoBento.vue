<script setup lang="ts">
import { ref } from 'vue'

interface Pillar {
  id: string
  index: string
  tag: string
  title: string
  zhTitle: string
  summary: string
  spec: string
  bg: string
  text: string
  accent: string
  span: string
  reveal: 'up' | 'left' | 'right' | 'pop'
  delay: string
}

const pillars: Pillar[] = [
  {
    id: 'p1',
    index: '01',
    tag: 'ANTI-TEMPLATE',
    title: 'ZERO POLITE INTERFACES',
    zhTitle: '拒绝礼貌而无聊的界面',
    summary:
      '去掉多余的毛玻璃与模糊阴影，用 3px 纯黑钢线、绝对对比度和实体偏移阴影建立瞬间可辨识的视觉重量。',
    spec: 'BORDER: 3PX SOLID #0B0B0D // SHADOW: HARD OFFSET 6-10PX // BLUR: 0PX',
    bg: 'bg-[#D8FF00]',
    text: 'text-[#0B0B0D]',
    accent: 'bg-[#0B0B0D] text-[#D8FF00]',
    span: 'lg:col-span-7',
    reveal: 'left',
    delay: '0ms',
  },
  {
    id: 'p2',
    index: '02',
    tag: 'KINETIC MOTION',
    title: 'SPRINGY SCROLL PHYSICS',
    zhTitle: '丝滑且带冲击力的滚动动效',
    summary:
      '基于 rAF 与 IntersectionObserver 打造的 60fps 滚动视差与弹性入场，让每一次滚轮触发都有实体机械按压感。',
    spec: 'ENGINE: RAF SCRUB + IO STAGGER // REDUCED-MOTION: FULL SUPPORT',
    bg: 'bg-[#1B4DFF]',
    text: 'text-[#F5F2E8]',
    accent: 'bg-[#FFE100] text-[#0B0B0D]',
    span: 'lg:col-span-5',
    reveal: 'right',
    delay: '120ms',
  },
  {
    id: 'p3',
    index: '03',
    tag: 'CHROMATIC VOLTAGE',
    title: 'HIGH-VOLTAGE PALETTE',
    zhTitle: '高电压实验撞色体系',
    summary:
      '酸性柠檬绿、信号朱红、电光钴蓝与暖骨纸底色形成海报级丝网印刷张力，彻底告别灰蒙蒙的通用 SaaS 皮肤。',
    spec: 'TOKENS: #D8FF00 · #FF3D00 · #1B4DFF · #00F0A8 · #F5F2E8',
    bg: 'bg-[#FF3D00]',
    text: 'text-[#F5F2E8]',
    accent: 'bg-[#F5F2E8] text-[#0B0B0D]',
    span: 'lg:col-span-5',
    reveal: 'up',
    delay: '180ms',
  },
  {
    id: 'p4',
    index: '04',
    tag: 'PLAYABLE CODE',
    title: 'INTERACTIVE TOY ENGINEERING',
    zhTitle: '把网页做成可玩性拉满的玩具',
    summary:
      '每个模块都内置 Vue 3 响应式状态：可拖拽贴纸、实时海报生成器、滤镜实验库与带回执单的委托终端。',
    spec: 'STACK: VUE 3.5 + TYPESCRIPT + TAILWIND CSS V4 // MODULAR SFC',
    bg: 'bg-[#F5F2E8]',
    text: 'text-[#0B0B0D]',
    accent: 'bg-[#00F0A8] text-[#0B0B0D]',
    span: 'lg:col-span-7',
    reveal: 'pop',
    delay: '240ms',
  },
]

const expandedId = ref<string | null>('p1')

function toggleSpec(id: string) {
  expandedId.value = expandedId.value === id ? null : id
}
</script>

<template>
  <section id="manifesto" class="border-b-[3px] border-[#0B0B0D] bg-[#EDE8D5] py-16 sm:py-24">
    <div class="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10">
      <!-- Section Header -->
      <div class="ds-reveal mb-12 flex flex-col justify-between gap-6 border-b-[3px] border-[#0B0B0D] pb-8 md:flex-row md:items-end">
        <div>
          <span class="brutal-box-sm inline-block bg-[#0B0B0D] px-3 py-1 font-mono text-xs font-extrabold tracking-widest text-[#D8FF00]">
            01 // THE DORKSENSE MANIFESTO
          </span>
          <h2 class="mt-4 font-['Syne','Archivo_Black',sans-serif] text-4xl leading-[0.95] font-extrabold tracking-tight text-[#0B0B0D] sm:text-6xl">
            LOUD BY DESIGN.<br />
            <span class="bg-[#00F0A8] px-2">ENGINEERED</span> TO STICK.
          </h2>
        </div>
        <p class="max-w-md font-mono text-xs leading-relaxed font-semibold text-[#0B0B0D]/80 sm:text-sm">
          我们相信最打动人的数字体验往往诞生于“略显偏执的极客实验”。点击任意宣言模块展开底层技术参数。
        </p>
      </div>

      <!-- Asymmetric Brutalist Bento Grid -->
      <div class="grid gap-6 lg:grid-cols-12">
        <article
          v-for="pillar in pillars"
          :key="pillar.id"
          class="ds-reveal brutal-box brutal-card-hover flex flex-col justify-between p-6 sm:p-8"
          :class="[pillar.bg, pillar.text, pillar.span]"
          :data-reveal="pillar.reveal"
          :style="{ '--reveal-delay': pillar.delay }"
        >
          <div>
            <div class="flex items-start justify-between gap-4">
              <span
                class="border-2 border-[#0B0B0D] px-2.5 py-1 font-mono text-xs font-extrabold tracking-widest"
                :class="pillar.accent"
              >
                {{ pillar.index }} // {{ pillar.tag }}
              </span>

              <!-- Custom geometric emblem per pillar -->
              <svg width="42" height="42" viewBox="0 0 42 42" fill="none" aria-hidden="true" class="shrink-0">
                <template v-if="pillar.index === '01'">
                  <rect x="3" y="3" width="36" height="36" stroke="currentColor" stroke-width="3" />
                  <path d="M3 3L39 39M39 3L3 39" stroke="currentColor" stroke-width="3" />
                </template>
                <template v-else-if="pillar.index === '02'">
                  <circle cx="21" cy="21" r="17" stroke="currentColor" stroke-width="3" />
                  <circle cx="21" cy="21" r="7" fill="currentColor" />
                  <path d="M21 4V11M21 31V38M4 21H11M31 21H38" stroke="currentColor" stroke-width="3" />
                </template>
                <template v-else-if="pillar.index === '03'">
                  <polygon points="21,4 38,36 4,36" stroke="currentColor" stroke-width="3" fill="none" />
                  <circle cx="21" cy="25" r="5" fill="currentColor" />
                </template>
                <template v-else>
                  <rect x="4" y="4" width="15" height="15" fill="currentColor" />
                  <rect x="23" y="4" width="15" height="15" stroke="currentColor" stroke-width="3" />
                  <rect x="4" y="23" width="15" height="15" stroke="currentColor" stroke-width="3" />
                  <rect x="23" y="23" width="15" height="15" fill="#FF3D00" stroke="#0B0B0D" stroke-width="3" />
                </template>
              </svg>
            </div>

            <h3 class="mt-6 font-['Syne',sans-serif] text-2xl leading-tight font-extrabold tracking-tight sm:text-3xl">
              {{ pillar.title }}
            </h3>
            <p class="mt-1 font-mono text-sm font-bold opacity-85">
              {{ pillar.zhTitle }}
            </p>
            <p class="mt-4 text-sm leading-relaxed font-medium opacity-95 sm:text-base">
              {{ pillar.summary }}
            </p>
          </div>

          <div class="mt-6 pt-4 border-t-2 border-current/25">
            <button
              type="button"
              class="flex w-full cursor-pointer items-center justify-between font-mono text-xs font-extrabold tracking-wider"
              :aria-expanded="expandedId === pillar.id"
              @click="toggleSpec(pillar.id)"
            >
              <span>{{ expandedId === pillar.id ? 'HIDE SPEC [-]' : 'INSPECT SPEC [+]' }}</span>
              <span>↗</span>
            </button>

            <div
              v-if="expandedId === pillar.id"
              class="mt-3 border-2 border-[#0B0B0D] bg-[#0B0B0D] p-3 font-mono text-[11px] leading-relaxed font-bold text-[#D8FF00]"
            >
              &gt; {{ pillar.spec }}
            </div>
          </div>
        </article>
      </div>
    </div>
  </section>
</template>
