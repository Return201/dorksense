import { computed, onMounted, onUnmounted, ref } from 'vue'
import {
  CIRCUIT_PRESETS,
  getCatalogItem,
  type CircuitNode,
  type CircuitPreset,
  type CircuitWire,
  type ComponentKind,
} from '@/types/circuit'

function clonePreset(preset: CircuitPreset) {
  return {
    nodes: preset.nodes.map((n) => ({ ...n })),
    wires: preset.wires.map((w) => ({ ...w })),
  }
}

export function useCircuitStudio() {
  const initial = clonePreset(CIRCUIT_PRESETS[0]!)
  const nodes = ref<CircuitNode[]>(initial.nodes)
  const wires = ref<CircuitWire[]>(initial.wires)
  const activePresetId = ref<string>(CIRCUIT_PRESETS[0]!.id)

  const selectedNodeId = ref<string | null>(initial.nodes[0]?.id ?? null)
  const selectedWireId = ref<string | null>(null)
  const powerOn = ref(true)
  const snapToGrid = ref(true)
  const exportCopied = ref(false)
  const previewOpen = ref(false)

  let nextIdCounter = 100

  const selectedNode = computed(
    () => nodes.value.find((n) => n.id === selectedNodeId.value) ?? null,
  )

  const selectedWire = computed(
    () => wires.value.find((w) => w.id === selectedWireId.value) ?? null,
  )

  const circuitEnergized = computed(() => {
    if (!powerOn.value) return false
    const hasSource = nodes.value.some((n) => n.kind === 'source')
    if (!hasSource || wires.value.length === 0) return false
    const switches = nodes.value.filter((n) => n.kind === 'switch')
    if (switches.some((sw) => !sw.closed)) return false
    return true
  })

  const telemetry = computed(() => {
    const source = nodes.value.find((n) => n.kind === 'source')
    const pot = nodes.value.find((n) => n.kind === 'potentiometer')
    const baseVoltage = source?.voltage ?? 5
    const effectiveVoltage = pot ? baseVoltage * ((pot.wiper ?? 100) / 100) : baseVoltage

    const totalResistance = nodes.value.reduce((acc, n) => {
      if (n.kind === 'resistor') return acc + (n.resistance ?? 330)
      if (n.kind === 'potentiometer') return acc + (n.resistance ?? 1000) * ((n.wiper ?? 50) / 100)
      return acc
    }, 0)

    const safeResistance = Math.max(100, totalResistance || 330)
    const currentMa = (effectiveVoltage / safeResistance) * 1000
    const powerMw = effectiveVoltage * currentMa
    const osc = nodes.value.find((n) => n.kind === 'oscillator')

    return {
      voltage: effectiveVoltage,
      currentMa,
      powerMw,
      frequencyHz: osc?.frequency ?? 50,
    }
  })

  function selectNode(id: string | null) {
    selectedNodeId.value = id
    if (id !== null) selectedWireId.value = null
  }

  function selectWire(id: string | null) {
    selectedWireId.value = id
    if (id !== null) selectedNodeId.value = null
  }

  function loadPreset(preset: CircuitPreset) {
    const copy = clonePreset(preset)
    nodes.value = copy.nodes
    wires.value = copy.wires
    activePresetId.value = preset.id
    selectedNodeId.value = copy.nodes[0]?.id ?? null
    selectedWireId.value = null
  }

  function clearBoard() {
    nodes.value = []
    wires.value = []
    activePresetId.value = ''
    selectedNodeId.value = null
    selectedWireId.value = null
  }

  function addComponent(kind: ComponentKind) {
    const item = getCatalogItem(kind)
    const existingCount = nodes.value.filter((n) => n.kind === kind).length
    nextIdCounter += 1
    const id = `n-${kind}-${nextIdCounter}`
    const offset = (nodes.value.length % 6) * 36

    const created: CircuitNode = {
      id,
      kind,
      designator: `${item.prefix}${existingCount + 1}`,
      label: item.name,
      x: 100 + offset,
      y: 100 + offset,
      rotation: 0,
      ...item.defaultParams,
    }
    nodes.value.push(created)
    selectNode(id)
  }

  function moveNode(payload: { id: string; x: number; y: number }) {
    const node = nodes.value.find((n) => n.id === payload.id)
    if (!node) return
    node.x = payload.x
    node.y = payload.y
  }

  function updateNode(payload: { id: string; patch: Partial<CircuitNode> }) {
    const node = nodes.value.find((n) => n.id === payload.id)
    if (!node) return
    Object.assign(node, payload.patch)
  }

  function toggleSwitch(id: string) {
    const node = nodes.value.find((n) => n.id === id)
    if (!node || node.kind !== 'switch') return
    node.closed = !node.closed
  }

  function rotateNode(id: string) {
    const node = nodes.value.find((n) => n.id === id)
    if (!node) return
    const nextRotations: Record<CircuitNode['rotation'], CircuitNode['rotation']> = {
      0: 90,
      90: 180,
      180: 270,
      270: 0,
    }
    node.rotation = nextRotations[node.rotation]
  }

  function duplicateNode(id: string) {
    const source = nodes.value.find((n) => n.id === id)
    if (!source) return
    const item = getCatalogItem(source.kind)
    const existingCount = nodes.value.filter((n) => n.kind === source.kind).length
    nextIdCounter += 1
    const copy: CircuitNode = {
      ...source,
      id: `n-${source.kind}-${nextIdCounter}`,
      designator: `${item.prefix}${existingCount + 1}`,
      x: source.x + 40,
      y: source.y + 40,
    }
    nodes.value.push(copy)
    selectNode(copy.id)
  }

  function deleteNode(id: string) {
    nodes.value = nodes.value.filter((n) => n.id !== id)
    wires.value = wires.value.filter((w) => w.fromNodeId !== id && w.toNodeId !== id)
    if (selectedNodeId.value === id) selectedNodeId.value = null
  }

  function connectPins(payload: {
    fromNodeId: string
    fromPinId: string
    toNodeId: string
    toPinId: string
  }) {
    const duplicate = wires.value.some(
      (w) =>
        (w.fromNodeId === payload.fromNodeId &&
          w.fromPinId === payload.fromPinId &&
          w.toNodeId === payload.toNodeId &&
          w.toPinId === payload.toPinId) ||
        (w.fromNodeId === payload.toNodeId &&
          w.fromPinId === payload.toPinId &&
          w.toNodeId === payload.fromNodeId &&
          w.toPinId === payload.fromPinId),
    )
    if (duplicate) return

    nextIdCounter += 1
    const wire: CircuitWire = {
      id: `w-${nextIdCounter}`,
      ...payload,
      color: '#0B0B0D',
    }
    wires.value.push(wire)
    selectWire(wire.id)
  }

  function updateWireColor(payload: { id: string; color: CircuitWire['color'] }) {
    const wire = wires.value.find((w) => w.id === payload.id)
    if (wire) wire.color = payload.color
  }

  function deleteWire(id: string) {
    wires.value = wires.value.filter((w) => w.id !== id)
    if (selectedWireId.value === id) selectedWireId.value = null
  }

  async function exportNetlist() {
    const payload = JSON.stringify(
      {
        studio: 'dorksense-circuit-lab',
        powerOn: powerOn.value,
        energized: circuitEnergized.value,
        telemetry: telemetry.value,
        nodes: nodes.value,
        wires: wires.value,
      },
      null,
      2,
    )
    try {
      await navigator.clipboard.writeText(payload)
    } catch {
      // Ignore clipboard rejection in restricted environments
    }
    exportCopied.value = true
    setTimeout(() => {
      exportCopied.value = false
    }, 1800)
  }

  function onKeyDown(e: KeyboardEvent) {
    if (e.key === 'Escape' && previewOpen.value) {
      previewOpen.value = false
      return
    }
    if (previewOpen.value) return

    const tag = (e.target as HTMLElement | null)?.tagName
    if (tag === 'INPUT' || tag === 'TEXTAREA') return

    if ((e.key === 'Delete' || e.key === 'Backspace') && selectedNodeId.value) {
      e.preventDefault()
      deleteNode(selectedNodeId.value)
    } else if ((e.key === 'Delete' || e.key === 'Backspace') && selectedWireId.value) {
      e.preventDefault()
      deleteWire(selectedWireId.value)
    } else if ((e.key === 'r' || e.key === 'R') && selectedNodeId.value) {
      e.preventDefault()
      rotateNode(selectedNodeId.value)
    }
  }

  onMounted(() => window.addEventListener('keydown', onKeyDown))
  onUnmounted(() => window.removeEventListener('keydown', onKeyDown))

  return {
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
  }
}
