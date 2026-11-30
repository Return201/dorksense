<script setup lang="ts">
import { useCircuitStudio } from '@/composables/useCircuitStudio'
import CircuitBlueprintModal from '@/components/circuit/CircuitBlueprintModal.vue'
import CircuitBomTable from '@/components/circuit/CircuitBomTable.vue'
import CircuitCanvas from '@/components/circuit/CircuitCanvas.vue'
import CircuitInspector from '@/components/circuit/CircuitInspector.vue'
import CircuitPartsBin from '@/components/circuit/CircuitPartsBin.vue'
import CircuitToolbar from '@/components/circuit/CircuitToolbar.vue'

defineOptions({ name: 'CircuitLabView' })

const {
  nodes,
  wires,
  activePresetId,
  selectedNodeId,
  selectedWireId,
  selectedNode,
  selectedWire,
  powerOn,
  snapToGrid,
  exportCopied,
  previewOpen,
  circuitEnergized,
  telemetry,
  selectNode,
  selectWire,
  loadPreset,
  clearBoard,
  addComponent,
  moveNode,
  updateNode,
  toggleSwitch,
  rotateNode,
  duplicateNode,
  deleteNode,
  connectPins,
  updateWireColor,
  deleteWire,
  exportNetlist,
} = useCircuitStudio()
</script>

<template>
  <!-- Desktop (xl+): Locked full-viewport shell so Parts Bin & Inspector never exceed remaining height while Center scrolls -->
  <div class="flex min-h-screen flex-col bg-[#F5F2E8] bg-grid-paper text-[#0B0B0D] xl:h-dvh xl:overflow-hidden">
    <CircuitToolbar
      :active-preset-id="activePresetId"
      :power-on="powerOn"
      :snap-to-grid="snapToGrid"
      :export-copied="exportCopied"
      @toggle-power="powerOn = !powerOn"
      @toggle-snap="snapToGrid = !snapToGrid"
      @open-preview="previewOpen = true"
      @export-netlist="exportNetlist"
      @clear-board="clearBoard"
      @load-preset="loadPreset"
    />

    <main class="mx-auto flex w-full max-w-[1680px] flex-1 flex-col px-4 py-4 sm:px-6 xl:min-h-0 xl:overflow-hidden">
      <div class="grid flex-1 gap-5 xl:min-h-0 xl:grid-cols-12">
        <!-- Left: Fixed Remaining-Height Parts Bin (scrolls internally) -->
        <div class="xl:col-span-3 xl:h-full xl:min-h-0">
          <CircuitPartsBin @add-component="addComponent" />
        </div>

        <!-- Center: Independently Scrollable Workspace (Pannable Canvas + BOM Table) -->
        <section
          class="flex flex-col gap-5 xl:col-span-6 xl:h-full xl:min-h-0 xl:overflow-y-auto xl:pr-1.5"
          aria-label="电路图交互画布与清单"
        >
          <CircuitCanvas
            :nodes="nodes"
            :wires="wires"
            :selected-node-id="selectedNodeId"
            :selected-wire-id="selectedWireId"
            :power-on="powerOn"
            :circuit-energized="circuitEnergized"
            :snap-to-grid="snapToGrid"
            @select-node="selectNode"
            @select-wire="selectWire"
            @move-node="moveNode"
            @connect-pins="connectPins"
            @toggle-switch="toggleSwitch"
            @rotate-node="rotateNode"
            @delete-node="deleteNode"
            @open-preview="previewOpen = true"
          />

          <CircuitBomTable
            :nodes="nodes"
            :wire-count="wires.length"
            :selected-node-id="selectedNodeId"
            :circuit-energized="circuitEnergized"
            @select-node="selectNode"
          />
        </section>

        <!-- Right: Fixed Remaining-Height Inspector + Pinned Oscilloscope -->
        <div class="xl:col-span-3 xl:h-full xl:min-h-0">
          <CircuitInspector
            :selected-node="selectedNode"
            :selected-wire="selectedWire"
            :nodes="nodes"
            :wires="wires"
            :power-on="powerOn"
            :circuit-energized="circuitEnergized"
            :telemetry="telemetry"
            @update-node="updateNode"
            @rotate-node="rotateNode"
            @duplicate-node="duplicateNode"
            @delete-node="deleteNode"
            @update-wire-color="updateWireColor"
            @delete-wire="deleteWire"
          />
        </div>
      </div>
    </main>

    <!-- Schematic Blueprint Preview Modal -->
    <CircuitBlueprintModal
      :open="previewOpen"
      :nodes="nodes"
      :wires="wires"
      :circuit-energized="circuitEnergized"
      :telemetry="telemetry"
      @close="previewOpen = false"
    />
  </div>
</template>
