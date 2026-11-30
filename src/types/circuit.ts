export type ComponentKind =
  | 'source'
  | 'switch'
  | 'resistor'
  | 'capacitor'
  | 'led'
  | 'potentiometer'
  | 'and_gate'
  | 'oscillator'
  | 'ground'

export type ComponentCategory = 'POWER' | 'PASSIVE' | 'ACTIVE' | 'LOGIC'

export interface PinDef {
  id: string
  label: string
  /** Normalized offset from node top-left in px (within 132x84 node box) */
  x: number
  y: number
  direction: 'in' | 'out' | 'bi'
}

export interface CircuitNode {
  id: string
  kind: ComponentKind
  designator: string
  label: string
  x: number
  y: number
  rotation: 0 | 90 | 180 | 270
  /** Component-specific editable parameters */
  voltage?: number
  resistance?: number
  capacitance?: number
  frequency?: number
  wiper?: number
  closed?: boolean
  ledColor?: string
}

export interface CircuitWire {
  id: string
  fromNodeId: string
  fromPinId: string
  toNodeId: string
  toPinId: string
  color: '#0B0B0D' | '#FF3D00' | '#1B4DFF' | '#00F0A8'
}

export interface ComponentCatalogItem {
  kind: ComponentKind
  name: string
  zhName: string
  prefix: string
  category: ComponentCategory
  accentBg: string
  accentText: string
  description: string
  defaultParams: Partial<CircuitNode>
}

export interface CircuitPreset {
  id: string
  code: string
  name: string
  zhName: string
  nodes: CircuitNode[]
  wires: CircuitWire[]
}

export const NODE_WIDTH = 136
export const NODE_HEIGHT = 86

export function buildOrthogonalWirePath(x1: number, y1: number, x2: number, y2: number): string {
  const midX = Math.round((x1 + x2) / 2)
  return `M ${x1} ${y1} L ${midX} ${y1} L ${midX} ${y2} L ${x2} ${y2}`
}

export function formatNodeMetric(node: CircuitNode, circuitEnergized: boolean): string {
  switch (node.kind) {
    case 'source':
      return `${node.voltage ?? 5}V DC`
    case 'switch':
      return node.closed ? 'CLOSED' : 'OPEN'
    case 'resistor':
      return (node.resistance ?? 330) >= 1000
        ? `${((node.resistance ?? 330) / 1000).toFixed(1)}kΩ`
        : `${node.resistance ?? 330}Ω`
    case 'capacitor':
      return `${node.capacitance ?? 100}μF`
    case 'led':
      return circuitEnergized ? 'LIT ★' : 'OFF'
    case 'potentiometer':
      return `${node.wiper ?? 50}%`
    case 'and_gate':
      return circuitEnergized ? 'HIGH 1' : 'LOW 0'
    case 'oscillator':
      return `${node.frequency ?? 680}Hz`
    case 'ground':
      return '0.0V'
  }
}

export const COMPONENT_CATALOG: ComponentCatalogItem[] = [
  {
    kind: 'source',
    name: 'DC SOURCE',
    zhName: '直流电源',
    prefix: 'V',
    category: 'POWER',
    accentBg: '#D8FF00',
    accentText: '#0B0B0D',
    description: '稳定直流激励电压源（3.3V–12V）',
    defaultParams: { voltage: 5 },
  },
  {
    kind: 'switch',
    name: 'TOGGLE SW',
    zhName: '拨动开关',
    prefix: 'SW',
    category: 'PASSIVE',
    accentBg: '#FFE100',
    accentText: '#0B0B0D',
    description: '点击实时通断主回路',
    defaultParams: { closed: true },
  },
  {
    kind: 'resistor',
    name: 'RESISTOR',
    zhName: '限流电阻',
    prefix: 'R',
    category: 'PASSIVE',
    accentBg: '#F5F2E8',
    accentText: '#0B0B0D',
    description: '调节阻值实时改变回路电流',
    defaultParams: { resistance: 330 },
  },
  {
    kind: 'capacitor',
    name: 'CAPACITOR',
    zhName: '滤波电容',
    prefix: 'C',
    category: 'PASSIVE',
    accentBg: '#1B4DFF',
    accentText: '#F5F2E8',
    description: '储能与高频滤波电容元件',
    defaultParams: { capacitance: 100 },
  },
  {
    kind: 'led',
    name: 'SIGNAL LED',
    zhName: '发光二极管',
    prefix: 'D',
    category: 'ACTIVE',
    accentBg: '#FF3D00',
    accentText: '#F5F2E8',
    description: '通电导通后触发高电压发光态',
    defaultParams: { ledColor: '#FF3D00' },
  },
  {
    kind: 'potentiometer',
    name: 'POTENTIOMETER',
    zhName: '可调电位器',
    prefix: 'RV',
    category: 'PASSIVE',
    accentBg: '#FF3D8B',
    accentText: '#0B0B0D',
    description: '0–100% 分压抽头调节器',
    defaultParams: { wiper: 72, resistance: 1000 },
  },
  {
    kind: 'and_gate',
    name: 'AND GATE',
    zhName: '逻辑与门',
    prefix: 'U',
    category: 'LOGIC',
    accentBg: '#00F0A8',
    accentText: '#0B0B0D',
    description: '双输入 CMOS 逻辑与门单元',
    defaultParams: {},
  },
  {
    kind: 'oscillator',
    name: 'OSCILLATOR',
    zhName: '方波振荡器',
    prefix: 'OSC',
    category: 'ACTIVE',
    accentBg: '#FF3D00',
    accentText: '#F5F2E8',
    description: '驱动示波器与脉冲信号的时钟源',
    defaultParams: { frequency: 680 },
  },
  {
    kind: 'ground',
    name: 'GND REF',
    zhName: '参考接地',
    prefix: 'GND',
    category: 'POWER',
    accentBg: '#0B0B0D',
    accentText: '#D8FF00',
    description: '0V 公共回流基准节点',
    defaultParams: {},
  },
]

export function getCatalogItem(kind: ComponentKind): ComponentCatalogItem {
  return COMPONENT_CATALOG.find((item) => item.kind === kind) ?? COMPONENT_CATALOG[0]!
}

export function getNodePins(kind: ComponentKind): PinDef[] {
  if (kind === 'and_gate') {
    return [
      { id: 'in_a', label: 'A', x: 0, y: 26, direction: 'in' },
      { id: 'in_b', label: 'B', x: 0, y: 60, direction: 'in' },
      { id: 'out', label: 'Y', x: NODE_WIDTH, y: NODE_HEIGHT / 2, direction: 'out' },
    ]
  }
  if (kind === 'ground') {
    return [{ id: 'in', label: 'GND', x: NODE_WIDTH / 2, y: 0, direction: 'in' }]
  }
  if (kind === 'source') {
    return [
      { id: 'neg', label: '-', x: 0, y: NODE_HEIGHT / 2, direction: 'in' },
      { id: 'pos', label: '+', x: NODE_WIDTH, y: NODE_HEIGHT / 2, direction: 'out' },
    ]
  }
  if (kind === 'potentiometer') {
    return [
      { id: 'in', label: 'IN', x: 0, y: NODE_HEIGHT / 2, direction: 'in' },
      { id: 'out', label: 'OUT', x: NODE_WIDTH, y: NODE_HEIGHT / 2, direction: 'out' },
      { id: 'wiper', label: 'W', x: NODE_WIDTH / 2, y: 0, direction: 'out' },
    ]
  }
  return [
    { id: 'in', label: 'IN', x: 0, y: NODE_HEIGHT / 2, direction: 'in' },
    { id: 'out', label: 'OUT', x: NODE_WIDTH, y: NODE_HEIGHT / 2, direction: 'out' },
  ]
}

export function getAbsolutePinPos(node: CircuitNode, pinId: string): { x: number; y: number } {
  const pins = getNodePins(node.kind)
  const pin = pins.find((p) => p.id === pinId) ?? pins[0] ?? { x: NODE_WIDTH / 2, y: NODE_HEIGHT / 2 }
  const cx = NODE_WIDTH / 2
  const cy = NODE_HEIGHT / 2
  const dx = pin.x - cx
  const dy = pin.y - cy
  const rad = (node.rotation * Math.PI) / 180
  const cos = Math.round(Math.cos(rad))
  const sin = Math.round(Math.sin(rad))
  const rx = dx * cos - dy * sin + cx
  const ry = dx * sin + dy * cos + cy
  return {
    x: node.x + rx,
    y: node.y + ry,
  }
}

export const CIRCUIT_PRESETS: CircuitPreset[] = [
  {
    id: 'led-driver',
    code: '01',
    name: 'LED DRIVER',
    zhName: '经典限流指示回路',
    nodes: [
      {
        id: 'n-src',
        kind: 'source',
        designator: 'V1',
        label: '5V RAIL',
        x: 60,
        y: 120,
        rotation: 0,
        voltage: 5,
      },
      {
        id: 'n-sw',
        kind: 'switch',
        designator: 'SW1',
        label: 'MAIN KEY',
        x: 260,
        y: 120,
        rotation: 0,
        closed: true,
      },
      {
        id: 'n-res',
        kind: 'resistor',
        designator: 'R1',
        label: 'LIMITER',
        x: 460,
        y: 120,
        rotation: 0,
        resistance: 330,
      },
      {
        id: 'n-led',
        kind: 'led',
        designator: 'D1',
        label: 'STATUS LED',
        x: 660,
        y: 120,
        rotation: 0,
        ledColor: '#FF3D00',
      },
      {
        id: 'n-osc',
        kind: 'oscillator',
        designator: 'OSC1',
        label: 'CLK PROBE',
        x: 260,
        y: 300,
        rotation: 0,
        frequency: 680,
      },
      {
        id: 'n-gnd',
        kind: 'ground',
        designator: 'GND1',
        label: 'CHASSIS',
        x: 660,
        y: 300,
        rotation: 0,
      },
    ],
    wires: [
      { id: 'w1', fromNodeId: 'n-src', fromPinId: 'pos', toNodeId: 'n-sw', toPinId: 'in', color: '#FF3D00' },
      { id: 'w2', fromNodeId: 'n-sw', fromPinId: 'out', toNodeId: 'n-res', toPinId: 'in', color: '#0B0B0D' },
      { id: 'w3', fromNodeId: 'n-res', fromPinId: 'out', toNodeId: 'n-led', toPinId: 'in', color: '#0B0B0D' },
      { id: 'w4', fromNodeId: 'n-led', fromPinId: 'out', toNodeId: 'n-gnd', toPinId: 'in', color: '#1B4DFF' },
      { id: 'w5', fromNodeId: 'n-sw', fromPinId: 'out', toNodeId: 'n-osc', toPinId: 'in', color: '#00F0A8' },
    ],
  },
  {
    id: 'logic-gate',
    code: '02',
    name: 'LOGIC MATRIX',
    zhName: '双开关与门逻辑阵',
    nodes: [
      {
        id: 'lg-v1',
        kind: 'source',
        designator: 'V1',
        label: 'LOGIC 5V',
        x: 40,
        y: 180,
        rotation: 0,
        voltage: 5,
      },
      {
        id: 'lg-sw1',
        kind: 'switch',
        designator: 'SW1',
        label: 'INPUT A',
        x: 240,
        y: 80,
        rotation: 0,
        closed: true,
      },
      {
        id: 'lg-sw2',
        kind: 'switch',
        designator: 'SW2',
        label: 'INPUT B',
        x: 240,
        y: 280,
        rotation: 0,
        closed: true,
      },
      {
        id: 'lg-u1',
        kind: 'and_gate',
        designator: 'U1',
        label: '74HC08 AND',
        x: 460,
        y: 180,
        rotation: 0,
      },
      {
        id: 'lg-led',
        kind: 'led',
        designator: 'D1',
        label: 'OUT HIGH',
        x: 680,
        y: 180,
        rotation: 0,
        ledColor: '#00F0A8',
      },
    ],
    wires: [
      { id: 'lw1', fromNodeId: 'lg-v1', fromPinId: 'pos', toNodeId: 'lg-sw1', toPinId: 'in', color: '#FF3D00' },
      { id: 'lw2', fromNodeId: 'lg-v1', fromPinId: 'pos', toNodeId: 'lg-sw2', toPinId: 'in', color: '#FF3D00' },
      { id: 'lw3', fromNodeId: 'lg-sw1', fromPinId: 'out', toNodeId: 'lg-u1', toPinId: 'in_a', color: '#1B4DFF' },
      { id: 'lw4', fromNodeId: 'lg-sw2', fromPinId: 'out', toNodeId: 'lg-u1', toPinId: 'in_b', color: '#1B4DFF' },
      { id: 'lw5', fromNodeId: 'lg-u1', fromPinId: 'out', toNodeId: 'lg-led', toPinId: 'in', color: '#00F0A8' },
    ],
  },
  {
    id: 'rc-filter',
    code: '03',
    name: 'RC FILTER',
    zhName: '调压滤波振荡电路',
    nodes: [
      {
        id: 'rc-v1',
        kind: 'source',
        designator: 'V1',
        label: '9V SUPPLY',
        x: 40,
        y: 140,
        rotation: 0,
        voltage: 9,
      },
      {
        id: 'rc-pot',
        kind: 'potentiometer',
        designator: 'RV1',
        label: 'GAIN POT',
        x: 240,
        y: 140,
        rotation: 0,
        wiper: 75,
        resistance: 1000,
      },
      {
        id: 'rc-cap',
        kind: 'capacitor',
        designator: 'C1',
        label: 'LOWPASS',
        x: 460,
        y: 140,
        rotation: 0,
        capacitance: 220,
      },
      {
        id: 'rc-osc',
        kind: 'oscillator',
        designator: 'OSC1',
        label: 'SYNTH OUT',
        x: 660,
        y: 140,
        rotation: 0,
        frequency: 1120,
      },
      {
        id: 'rc-gnd',
        kind: 'ground',
        designator: 'GND1',
        label: '0V REF',
        x: 460,
        y: 320,
        rotation: 0,
      },
    ],
    wires: [
      { id: 'rw1', fromNodeId: 'rc-v1', fromPinId: 'pos', toNodeId: 'rc-pot', toPinId: 'in', color: '#FF3D00' },
      { id: 'rw2', fromNodeId: 'rc-pot', fromPinId: 'out', toNodeId: 'rc-cap', toPinId: 'in', color: '#0B0B0D' },
      { id: 'rw3', fromNodeId: 'rc-cap', fromPinId: 'out', toNodeId: 'rc-osc', toPinId: 'in', color: '#1B4DFF' },
      { id: 'rw4', fromNodeId: 'rc-cap', fromPinId: 'out', toNodeId: 'rc-gnd', toPinId: 'in', color: '#0B0B0D' },
    ],
  },
]
