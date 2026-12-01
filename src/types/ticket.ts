export type PaperStockId = 'acid' | 'mint' | 'vermilion' | 'magenta'

export interface PaperStock {
  id: PaperStockId
  name: string
  zhName: string
  bg: string
  ink: string
  accent: string
  accentText: string
  uvGlow: string
  paperCode: string
  gsm: string
}

export type StageId = 'concrete' | 'acid-tunnel' | 'noise-bunker' | 'all-access'

export interface FestivalStage {
  id: StageId
  code: string
  name: string
  zhName: string
  gate: string
  bpm: string
  timeSlot: string
  lineup: string[]
  badgeColor: string
}

export type StampTypeId = 'admitted' | 'vip' | 'bpm' | 'limited' | 'dorksense'

export interface StampDefinition {
  id: StampTypeId
  label: string
  zhLabel: string
  subtext: string
  inkColor: string
  uvColor: string
  shape: 'circle' | 'rect' | 'burst' | 'double' | 'star'
}

export interface PlacedStamp {
  uid: string
  typeId: StampTypeId
  /** Percentage 0..100 inside main ticket surface */
  x: number
  /** Percentage 0..100 inside main ticket surface */
  y: number
  rotation: number
  scale: number
  stampedAt: string
}

export interface TornStubRecord {
  id: string
  serial: string
  holder: string
  paperId: PaperStockId
  stageId: StageId
  stampCount: number
  tornAt: string
  verifyHash: string
}

export const PAPER_STOCKS: PaperStock[] = [
  {
    id: 'acid',
    name: 'ACID LIME',
    zhName: '荧光酸柠',
    bg: '#D8FF00',
    ink: '#0B0B0D',
    accent: '#FF3D00',
    accentText: '#F5F2E8',
    uvGlow: 'rgba(216, 255, 0, 0.85)',
    paperCode: 'FLUO-300A',
    gsm: '300G 荧光特种纸',
  },
  {
    id: 'mint',
    name: 'CYBER MINT',
    zhName: '荧光薄荷',
    bg: '#00F0A8',
    ink: '#0B0B0D',
    accent: '#0B0B0D',
    accentText: '#D8FF00',
    uvGlow: 'rgba(0, 240, 168, 0.85)',
    paperCode: 'FLUO-300M',
    gsm: '300G 荧光薄荷纸',
  },
  {
    id: 'vermilion',
    name: 'SIGNAL RED',
    zhName: '信号朱红',
    bg: '#FF3D00',
    ink: '#0B0B0D',
    accent: '#FFE100',
    accentText: '#0B0B0D',
    uvGlow: 'rgba(255, 61, 0, 0.85)',
    paperCode: 'FLUO-320V',
    gsm: '320G 荧光朱红纸',
  },
  {
    id: 'magenta',
    name: 'NEON PINK',
    zhName: '霓虹洋红',
    bg: '#FF3D8B',
    ink: '#0B0B0D',
    accent: '#D8FF00',
    accentText: '#0B0B0D',
    uvGlow: 'rgba(255, 61, 139, 0.85)',
    paperCode: 'FLUO-300P',
    gsm: '300G 荧光洋红纸',
  },
]

export const FESTIVAL_STAGES: FestivalStage[] = [
  {
    id: 'concrete',
    code: 'STG-01',
    name: 'SUB-CONCRETE',
    zhName: '地下防空洞 B2',
    gate: 'GATE B2',
    bpm: '138 BPM',
    timeSlot: '22:00 — 02:30',
    lineup: ['KINETIC 09', 'RAW VOLTAGE', 'NORA SUB'],
    badgeColor: '#D8FF00',
  },
  {
    id: 'acid-tunnel',
    code: 'STG-02',
    name: 'ACID TUNNEL',
    zhName: '酸液共振隧道',
    gate: 'GATE C4',
    bpm: '146 BPM',
    timeSlot: '23:30 — 04:00',
    lineup: ['TB-303 CULT', 'MODULAR GHOST', 'ZERO PHASE'],
    badgeColor: '#00F0A8',
  },
  {
    id: 'noise-bunker',
    code: 'STG-03',
    name: 'NOISE BUNKER',
    zhName: '工业噪音地堡',
    gate: 'GATE D1',
    bpm: '154 BPM',
    timeSlot: '01:00 — 06:00',
    lineup: ['IRON FEEDBACK', 'BRUTAL TAPE', 'STATIC MONK'],
    badgeColor: '#FF3D00',
  },
  {
    id: 'all-access',
    code: 'ALL-00',
    name: 'ALL-ACCESS PASS',
    zhName: '全区通宵通行',
    gate: 'VIP + B2/C4/D1',
    bpm: '135-160 BPM',
    timeSlot: '22:00 — 06:00',
    lineup: ['FULL 3-STAGE ACCESS', 'BACKSTAGE BAR', 'SOUNDCHECK'],
    badgeColor: '#FFE100',
  },
]

export const STAMP_DEFINITIONS: StampDefinition[] = [
  {
    id: 'admitted',
    label: 'ADMITTED',
    zhLabel: '已核验入场',
    subtext: 'GATE B2 · CHECKED',
    inkColor: '#FF3D00',
    uvColor: '#FF6B3D',
    shape: 'circle',
  },
  {
    id: 'vip',
    label: 'BACKSTAGE VIP',
    zhLabel: '后台通行章',
    subtext: 'ALL AREA ACCESS',
    inkColor: '#1B4DFF',
    uvColor: '#5C85FF',
    shape: 'rect',
  },
  {
    id: 'bpm',
    label: '142 BPM',
    zhLabel: '高频共振章',
    subtext: 'RAVE CERTIFIED',
    inkColor: '#0B0B0D',
    uvColor: '#D8FF00',
    shape: 'burst',
  },
  {
    id: 'limited',
    label: 'LTD #026',
    zhLabel: '限量编号章',
    subtext: 'FIRST PRESSING',
    inkColor: '#0B0B0D',
    uvColor: '#00F0A8',
    shape: 'double',
  },
  {
    id: 'dorksense',
    label: 'DORKSENSE ★',
    zhLabel: '实验室认证',
    subtext: 'UNDERGROUND LAB',
    inkColor: '#D4005A',
    uvColor: '#FF5CA8',
    shape: 'star',
  },
]
