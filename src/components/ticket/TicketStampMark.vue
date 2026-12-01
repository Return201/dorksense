<script setup lang="ts">
import { computed } from 'vue'
import { STAMP_DEFINITIONS, type StampTypeId } from '@/types/ticket'

const props = defineProps<{
  typeId: StampTypeId
  uvMode: boolean
  compact?: boolean
}>()

const def = computed(
  () => STAMP_DEFINITIONS.find((item) => item.id === props.typeId) ?? STAMP_DEFINITIONS[0]!,
)

const activeColor = computed(() => (props.uvMode ? def.value.uvColor : def.value.inkColor))
</script>

<template>
  <div
    class="select-none"
    :class="compact ? 'h-12 w-20' : 'h-24 w-28 sm:h-28 sm:w-32'"
    :style="{
      color: activeColor,
      filter: uvMode ? `drop-shadow(0 0 8px ${activeColor})` : 'none',
    }"
  >
    <!-- Circle Official Gate Stamp -->
    <svg
      v-if="def.shape === 'circle'"
      viewBox="0 0 140 140"
      class="h-full w-full overflow-visible"
      aria-hidden="true"
    >
      <circle cx="70" cy="70" r="60" fill="none" stroke="currentColor" stroke-width="5" stroke-dasharray="18 3 40 2" />
      <circle cx="70" cy="70" r="49" fill="none" stroke="currentColor" stroke-width="2.5" />
      <rect x="14" y="51" width="112" height="38" fill="none" stroke="currentColor" stroke-width="4" />
      <text
        x="70"
        y="74"
        text-anchor="middle"
        fill="currentColor"
        font-family="JetBrains Mono, monospace"
        font-size="18"
        font-weight="900"
        letter-spacing="1.5"
      >
        {{ def.label }}
      </text>
      <text
        x="70"
        y="37"
        text-anchor="middle"
        fill="currentColor"
        font-family="JetBrains Mono, monospace"
        font-size="9.5"
        font-weight="800"
      >
        ★ SUB-BASS 026 ★
      </text>
      <text
        x="70"
        y="108"
        text-anchor="middle"
        fill="currentColor"
        font-family="JetBrains Mono, monospace"
        font-size="9"
        font-weight="800"
      >
        {{ def.subtext }}
      </text>
    </svg>

    <!-- Rectangular Backstage VIP Stamp -->
    <svg
      v-else-if="def.shape === 'rect'"
      viewBox="0 0 160 96"
      class="h-full w-full overflow-visible"
      aria-hidden="true"
    >
      <rect x="5" y="6" width="150" height="84" fill="none" stroke="currentColor" stroke-width="5.5" stroke-dasharray="30 3 65 2" />
      <rect x="13" y="14" width="134" height="68" fill="none" stroke="currentColor" stroke-width="2.2" />
      <text
        x="80"
        y="48"
        text-anchor="middle"
        fill="currentColor"
        font-family="JetBrains Mono, monospace"
        font-size="16"
        font-weight="900"
        letter-spacing="1"
      >
        {{ def.label }}
      </text>
      <line x1="24" y1="58" x2="136" y2="58" stroke="currentColor" stroke-width="2.5" />
      <text
        x="80"
        y="73"
        text-anchor="middle"
        fill="currentColor"
        font-family="JetBrains Mono, monospace"
        font-size="10"
        font-weight="800"
        letter-spacing="1.6"
      >
        {{ def.subtext }}
      </text>
    </svg>

    <!-- Sawtooth Rave Burst Stamp -->
    <svg
      v-else-if="def.shape === 'burst'"
      viewBox="0 0 140 140"
      class="h-full w-full overflow-visible"
      aria-hidden="true"
    >
      <polygon
        points="70,6 84,22 106,15 110,37 132,44 123,65 137,82 119,95 123,117 101,118 92,137 70,126 48,137 39,118 17,117 21,95 3,82 17,65 8,44 30,37 34,15 56,22"
        fill="none"
        stroke="currentColor"
        stroke-width="4.5"
      />
      <circle cx="70" cy="70" r="42" fill="none" stroke="currentColor" stroke-width="2" stroke-dasharray="5 3" />
      <text
        x="70"
        y="68"
        text-anchor="middle"
        fill="currentColor"
        font-family="Syne, sans-serif"
        font-size="22"
        font-weight="900"
      >
        142
      </text>
      <text
        x="70"
        y="86"
        text-anchor="middle"
        fill="currentColor"
        font-family="JetBrains Mono, monospace"
        font-size="11"
        font-weight="900"
      >
        BPM // OK
      </text>
    </svg>

    <!-- Double Border Limited Press Stamp -->
    <svg
      v-else-if="def.shape === 'double'"
      viewBox="0 0 160 100"
      class="h-full w-full overflow-visible"
      aria-hidden="true"
    >
      <rect x="6" y="8" width="148" height="84" rx="14" fill="none" stroke="currentColor" stroke-width="5" />
      <rect x="14" y="16" width="132" height="68" rx="9" fill="none" stroke="currentColor" stroke-width="2" stroke-dasharray="8 3" />
      <text
        x="80"
        y="48"
        text-anchor="middle"
        fill="currentColor"
        font-family="JetBrains Mono, monospace"
        font-size="18"
        font-weight="900"
        letter-spacing="1.5"
      >
        {{ def.label }}
      </text>
      <text
        x="80"
        y="70"
        text-anchor="middle"
        fill="currentColor"
        font-family="JetBrains Mono, monospace"
        font-size="10"
        font-weight="800"
        letter-spacing="2"
      >
        {{ def.subtext }}
      </text>
    </svg>

    <!-- Star Lab Certified Stamp -->
    <svg
      v-else
      viewBox="0 0 150 110"
      class="h-full w-full overflow-visible"
      aria-hidden="true"
    >
      <rect x="6" y="10" width="138" height="90" fill="none" stroke="currentColor" stroke-width="4.5" />
      <path d="M6 34 H144 M6 76 H144" stroke="currentColor" stroke-width="2.5" />
      <text
        x="75"
        y="27"
        text-anchor="middle"
        fill="currentColor"
        font-family="JetBrains Mono, monospace"
        font-size="10"
        font-weight="900"
        letter-spacing="2"
      >
        ★ CERTIFIED ★
      </text>
      <text
        x="75"
        y="62"
        text-anchor="middle"
        fill="currentColor"
        font-family="Syne, sans-serif"
        font-size="18"
        font-weight="900"
      >
        DORKSENSE
      </text>
      <text
        x="75"
        y="92"
        text-anchor="middle"
        fill="currentColor"
        font-family="JetBrains Mono, monospace"
        font-size="9.5"
        font-weight="800"
      >
        {{ def.subtext }}
      </text>
    </svg>
  </div>
</template>
