<script setup lang="ts">
import type { CircuitNode } from '@/types/circuit'

defineProps<{
  node: CircuitNode
  energized?: boolean
}>()
</script>

<template>
  <svg viewBox="0 0 116 54" class="h-full w-full overflow-visible" aria-hidden="true">
    <!-- DC SOURCE -->
    <template v-if="node.kind === 'source'">
      <line x1="2" y1="27" x2="36" y2="27" stroke="#0B0B0D" stroke-width="3.2" />
      <line x1="80" y1="27" x2="114" y2="27" stroke="#0B0B0D" stroke-width="3.2" />
      <circle cx="58" cy="27" r="21" fill="#D8FF00" stroke="#0B0B0D" stroke-width="3.2" />
      <line x1="46" y1="27" x2="54" y2="27" stroke="#0B0B0D" stroke-width="3" />
      <line x1="62" y1="27" x2="72" y2="27" stroke="#0B0B0D" stroke-width="3" />
      <line x1="67" y1="22" x2="67" y2="32" stroke="#0B0B0D" stroke-width="3" />
    </template>

    <!-- TOGGLE SWITCH -->
    <template v-else-if="node.kind === 'switch'">
      <line x1="2" y1="28" x2="34" y2="28" stroke="#0B0B0D" stroke-width="3.2" />
      <line x1="82" y1="28" x2="114" y2="28" stroke="#0B0B0D" stroke-width="3.2" />
      <circle cx="36" cy="28" r="5" fill="#FFE100" stroke="#0B0B0D" stroke-width="3" />
      <circle cx="80" cy="28" r="5" fill="#FFE100" stroke="#0B0B0D" stroke-width="3" />
      <line
        x1="40"
        y1="26"
        :x2="node.closed ? 76 : 74"
        :y2="node.closed ? 26 : 10"
        :stroke="node.closed ? '#00F0A8' : '#FF3D00'"
        stroke-width="4.5"
        stroke-linecap="square"
      />
      <line
        x1="40"
        y1="26"
        :x2="node.closed ? 76 : 74"
        :y2="node.closed ? 26 : 10"
        stroke="#0B0B0D"
        stroke-width="1.8"
      />
    </template>

    <!-- RESISTOR -->
    <template v-else-if="node.kind === 'resistor'">
      <line x1="2" y1="27" x2="26" y2="27" stroke="#0B0B0D" stroke-width="3.2" />
      <line x1="90" y1="27" x2="114" y2="27" stroke="#0B0B0D" stroke-width="3.2" />
      <rect x="26" y="13" width="64" height="28" fill="#F5F2E8" stroke="#0B0B0D" stroke-width="3.2" />
      <rect x="36" y="15" width="7" height="24" fill="#FF3D00" />
      <rect x="50" y="15" width="7" height="24" fill="#1B4DFF" />
      <rect x="64" y="15" width="7" height="24" fill="#FFE100" />
      <rect x="77" y="15" width="5" height="24" fill="#0B0B0D" />
    </template>

    <!-- CAPACITOR -->
    <template v-else-if="node.kind === 'capacitor'">
      <line x1="2" y1="27" x2="48" y2="27" stroke="#0B0B0D" stroke-width="3.2" />
      <line x1="68" y1="27" x2="114" y2="27" stroke="#0B0B0D" stroke-width="3.2" />
      <rect x="44" y="7" width="8" height="40" fill="#1B4DFF" stroke="#0B0B0D" stroke-width="3" />
      <rect x="64" y="7" width="8" height="40" fill="#00F0A8" stroke="#0B0B0D" stroke-width="3" />
    </template>

    <!-- SIGNAL LED -->
    <template v-else-if="node.kind === 'led'">
      <line x1="2" y1="28" x2="36" y2="28" stroke="#0B0B0D" stroke-width="3.2" />
      <line x1="80" y1="28" x2="114" y2="28" stroke="#0B0B0D" stroke-width="3.2" />
      <!-- Glow rays when energized -->
      <g v-if="energized" :stroke="node.ledColor || '#FF3D00'" stroke-width="3" stroke-linecap="square">
        <line x1="58" y1="2" x2="58" y2="9" />
        <line x1="76" y1="6" x2="83" y2="1" />
        <line x1="40" y1="6" x2="33" y2="1" />
      </g>
      <polygon
        points="38,12 74,28 38,44"
        :fill="energized ? node.ledColor || '#FF3D00' : '#EDE8D5'"
        stroke="#0B0B0D"
        stroke-width="3.2"
      />
      <line x1="76" y1="12" x2="76" y2="44" stroke="#0B0B0D" stroke-width="4" />
    </template>

    <!-- POTENTIOMETER -->
    <template v-else-if="node.kind === 'potentiometer'">
      <line x1="2" y1="30" x2="24" y2="30" stroke="#0B0B0D" stroke-width="3.2" />
      <line x1="92" y1="30" x2="114" y2="30" stroke="#0B0B0D" stroke-width="3.2" />
      <rect x="24" y="18" width="68" height="24" fill="#FF3D8B" stroke="#0B0B0D" stroke-width="3.2" />
      <line
        :x1="28 + ((node.wiper ?? 50) / 100) * 60"
        y1="2"
        :x2="28 + ((node.wiper ?? 50) / 100) * 60"
        y2="18"
        stroke="#0B0B0D"
        stroke-width="3.2"
      />
      <polygon
        :points="`${28 + ((node.wiper ?? 50) / 100) * 60},18 ${22 + ((node.wiper ?? 50) / 100) * 60},10 ${34 + ((node.wiper ?? 50) / 100) * 60},10`"
        fill="#D8FF00"
        stroke="#0B0B0D"
        stroke-width="2"
      />
    </template>

    <!-- AND GATE -->
    <template v-else-if="node.kind === 'and_gate'">
      <line x1="2" y1="16" x2="32" y2="16" stroke="#0B0B0D" stroke-width="3.2" />
      <line x1="2" y1="38" x2="32" y2="38" stroke="#0B0B0D" stroke-width="3.2" />
      <line x1="86" y1="27" x2="114" y2="27" stroke="#0B0B0D" stroke-width="3.2" />
      <path
        d="M32 7 H58 A20 20 0 0 1 58 47 H32 Z"
        :fill="energized ? '#00F0A8' : '#EDE8D5'"
        stroke="#0B0B0D"
        stroke-width="3.2"
      />
      <text x="41" y="32" fill="#0B0B0D" font-family="monospace" font-size="13" font-weight="900">&amp;</text>
    </template>

    <!-- OSCILLATOR -->
    <template v-else-if="node.kind === 'oscillator'">
      <line x1="2" y1="27" x2="26" y2="27" stroke="#0B0B0D" stroke-width="3.2" />
      <line x1="90" y1="27" x2="114" y2="27" stroke="#0B0B0D" stroke-width="3.2" />
      <rect x="26" y="7" width="64" height="40" fill="#0B0B0D" stroke="#0B0B0D" stroke-width="3" />
      <polyline
        points="33,34 42,34 42,18 54,18 54,34 66,34 66,18 78,18 78,34 84,34"
        fill="none"
        :stroke="energized ? '#D8FF00' : '#8A8A8E'"
        stroke-width="3"
      />
    </template>

    <!-- GROUND -->
    <template v-else>
      <line x1="58" y1="2" x2="58" y2="22" stroke="#0B0B0D" stroke-width="3.5" />
      <line x1="28" y1="22" x2="88" y2="22" stroke="#0B0B0D" stroke-width="4" />
      <line x1="38" y1="32" x2="78" y2="32" stroke="#0B0B0D" stroke-width="4" />
      <line x1="48" y1="42" x2="68" y2="42" stroke="#0B0B0D" stroke-width="4" />
    </template>
  </svg>
</template>
