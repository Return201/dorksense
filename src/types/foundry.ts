export type FoundryFontId = 'noise-syne' | 'brutal-archivo' | 'mono-grid' | 'kinetic-grotesk'

export type PosterThemeId =
  | 'hotpink-acid'
  | 'ink-acid'
  | 'paper-vermilion'
  | 'cobalt-gold'
  | 'mint-ink'

export type KineticMode = 'static' | 'breathe' | 'wave' | 'stretch'

export type LicenseTierId = 'indie' | 'studio' | 'enterprise'

export type TextAlignMode = 'left' | 'center' | 'right'

export interface FoundryFont {
  id: FoundryFontId
  code: string
  name: string
  zhName: string
  classification: string
  fontFamily: string
  axesLabel: string
  glyphCount: number
  minWeight: number
  maxWeight: number
  minWidth: number
  maxWidth: number
  defaultWeight: number
  defaultWidth: number
  defaultSlant: number
  basePrice: number
  cardBg: string
  cardText: string
  accentBg: string
  sampleText: string
  description: string
  tags: string[]
}

export interface PosterTheme {
  id: PosterThemeId
  name: string
  zhName: string
  bg: string
  fg: string
  accent: string
  accentText: string
  badgeBg: string
  badgeText: string
  gridColor: string
}

export interface LicenseTier {
  id: LicenseTierId
  name: string
  zhName: string
  multiplier: number
  seats: string
  webViews: string
  summary: string
}

export interface CartFontItem {
  fontId: FoundryFontId
  licenseId: LicenseTierId
}

export interface OrderReceipt {
  orderId: string
  licenseKey: string
  buyerName: string
  buyerEmail: string
  companyName: string
  issuedAt: string
  totalPaid: number
  discountSaved: number
  items: {
    fontName: string
    zhName: string
    licenseName: string
    price: number
  }[]
}

export const FOUNDRY_FONTS: FoundryFont[] = [
  {
    id: 'noise-syne',
    code: 'NTF-01',
    name: 'NOISE SYNE VF',
    zhName: '噪点超宽实验标题体',
    classification: 'DISPLAY VARIABLE',
    fontFamily: "'Syne', 'Noto Sans SC', sans-serif",
    axesLabel: 'WGHT 400–800 · WDTH 75–130 · SLNT -14–0',
    glyphCount: 642,
    minWeight: 400,
    maxWeight: 800,
    minWidth: 75,
    maxWidth: 130,
    defaultWeight: 800,
    defaultWidth: 105,
    defaultSlant: -4,
    basePrice: 380,
    cardBg: '#FF3D8B',
    cardText: '#0B0B0D',
    accentBg: '#D8FF00',
    sampleText: 'RAW NOISE 026',
    description: '宽扁几何张力与非对称字怀，为整屏撞色海报与音乐节视觉而生。',
    tags: ['海报大标题', '宽体视觉', '可变字重'],
  },
  {
    id: 'brutal-archivo',
    code: 'NTF-02',
    name: 'BRUTAL ARCHIVO VF',
    zhName: '工业可变宽幅无衬线',
    classification: '2-AXIS GROTESK',
    fontFamily: "'Archivo', 'Noto Sans SC', sans-serif",
    axesLabel: 'WGHT 100–900 · WDTH 62.5–125 · SLNT -14–0',
    glyphCount: 918,
    minWeight: 100,
    maxWeight: 900,
    minWidth: 62.5,
    maxWidth: 125,
    defaultWeight: 900,
    defaultWidth: 112,
    defaultSlant: -8,
    basePrice: 460,
    cardBg: '#D8FF00',
    cardText: '#0B0B0D',
    accentBg: '#0B0B0D',
    sampleText: 'HEAVY PRESS 900',
    description: '原生双轴（字重 + 字宽）工业无衬线，在极窄压缩与超宽撑满间无级变形。',
    tags: ['原生 WDTH 轴', '100–900 全字重', '印刷级对比'],
  },
  {
    id: 'mono-grid',
    code: 'NTF-03',
    name: 'GRID MONO VF',
    zhName: '粗野网格等宽代码体',
    classification: 'TECH MONOSPACE',
    fontFamily: "'JetBrains Mono', 'Noto Sans SC', monospace",
    axesLabel: 'WGHT 100–800 · WDTH 80–120 · SLNT -12–0',
    glyphCount: 784,
    minWeight: 100,
    maxWeight: 800,
    minWidth: 80,
    maxWidth: 120,
    defaultWeight: 700,
    defaultWidth: 100,
    defaultSlant: 0,
    basePrice: 320,
    cardBg: '#0B0B0D',
    cardText: '#F5F2E8',
    accentBg: '#00F0A8',
    sampleText: 'SYS://GRID_800',
    description: '刀锋般的切角标点与等宽节奏，兼顾极客仪表盘与粗犷参数海报排版。',
    tags: ['等宽数字', '连字支持', '界面与海报双栖'],
  },
  {
    id: 'kinetic-grotesk',
    code: 'NTF-04',
    name: 'KINETIC GROTESK',
    zhName: '瑞士反叛动态无衬线',
    classification: 'NEO-GROTESK VF',
    fontFamily: "'Space Grotesk', 'Noto Sans SC', sans-serif",
    axesLabel: 'WGHT 300–700 · WDTH 80–125 · SLNT -14–0',
    glyphCount: 710,
    minWeight: 300,
    maxWeight: 700,
    minWidth: 80,
    maxWidth: 125,
    defaultWeight: 700,
    defaultWidth: 102,
    defaultSlant: -6,
    basePrice: 420,
    cardBg: '#1B4DFF',
    cardText: '#F5F2E8',
    accentBg: '#FFE100',
    sampleText: 'ANTI-GRID // 26',
    description: '兼具瑞士理性和机械锯齿细节的现代无衬线，大字号锐利、正文高可读。',
    tags: ['品牌 VI 主力', '锐利折角', '高转化 Webfont'],
  },
]

export const POSTER_THEMES: PosterTheme[] = [
  {
    id: 'hotpink-acid',
    name: 'HOTPINK × ACID',
    zhName: '洋红撞酸柠',
    bg: '#FF3D8B',
    fg: '#0B0B0D',
    accent: '#D8FF00',
    accentText: '#0B0B0D',
    badgeBg: '#0B0B0D',
    badgeText: '#D8FF00',
    gridColor: 'rgba(11, 11, 13, 0.16)',
  },
  {
    id: 'ink-acid',
    name: 'INK × ACID',
    zhName: '纯黑撞荧光',
    bg: '#0B0B0D',
    fg: '#D8FF00',
    accent: '#FF3D8B',
    accentText: '#0B0B0D',
    badgeBg: '#D8FF00',
    badgeText: '#0B0B0D',
    gridColor: 'rgba(216, 255, 0, 0.14)',
  },
  {
    id: 'paper-vermilion',
    name: 'PAPER × RED',
    zhName: '纸面撞朱红',
    bg: '#F5F2E8',
    fg: '#0B0B0D',
    accent: '#FF3D00',
    accentText: '#F5F2E8',
    badgeBg: '#FF3D00',
    badgeText: '#F5F2E8',
    gridColor: 'rgba(11, 11, 13, 0.11)',
  },
  {
    id: 'cobalt-gold',
    name: 'COBALT × GOLD',
    zhName: '钴蓝撞电黄',
    bg: '#1B4DFF',
    fg: '#FFE100',
    accent: '#00F0A8',
    accentText: '#0B0B0D',
    badgeBg: '#0B0B0D',
    badgeText: '#FFE100',
    gridColor: 'rgba(255, 225, 0, 0.16)',
  },
  {
    id: 'mint-ink',
    name: 'MINT × INK',
    zhName: '薄荷撞深墨',
    bg: '#00F0A8',
    fg: '#0B0B0D',
    accent: '#1B4DFF',
    accentText: '#F5F2E8',
    badgeBg: '#0B0B0D',
    badgeText: '#00F0A8',
    gridColor: 'rgba(11, 11, 13, 0.14)',
  },
]

export const KINETIC_MODES: { id: KineticMode; label: string; zhLabel: string }[] = [
  { id: 'static', label: 'STATIC', zhLabel: '静态精排' },
  { id: 'breathe', label: 'BREATHE', zhLabel: '字重呼吸' },
  { id: 'wave', label: 'WAVE', zhLabel: '斜切波浪' },
  { id: 'stretch', label: 'STRETCH', zhLabel: '宽幅脉动' },
]

export const LICENSE_TIERS: LicenseTier[] = [
  {
    id: 'indie',
    name: 'INDIE',
    zhName: '独立创作者',
    multiplier: 1,
    seats: '1–2 台设备',
    webViews: '50K 月访问量',
    summary: '个人作品集、独立海报与小型商业项目',
  },
  {
    id: 'studio',
    name: 'STUDIO',
    zhName: '设计工作室',
    multiplier: 2.2,
    seats: '10 台设备',
    webViews: '500K 月访问量',
    summary: '品牌全案、商业官网、移动端 App 嵌入',
  },
  {
    id: 'enterprise',
    name: 'UNLIMITED',
    zhName: '全平台买断',
    multiplier: 4.5,
    seats: '不限席位',
    webViews: '不限流量 + 周边印刷',
    summary: '集团级全渠道永久商业授权与广播级使用',
  },
]

export const POSTER_SPECIMENS: { label: string; headline: string; subtext: string }[] = [
  {
    label: 'NOISE 026',
    headline: 'BREAK THE\nSAFE GRID',
    subtext: 'NOISE TYPE FOUNDRY // VARIABLE SPECIMEN ISSUE 026',
  },
  {
    label: '粗野印刷',
    headline: '粗野字重\nWGHT 900',
    subtext: '可变字体动态海报商店 // 3 秒上手试打印刷张力',
  },
  {
    label: 'ACID RAVE',
    headline: 'HIGH INK\nTENSION ★',
    subtext: 'LIMITED PRESSING · 300GSM FLUORESCENT POSTER SERIES',
  },
  {
    label: 'TYPE CODE',
    headline: 'Aa Bb 09\nSLANT -12°',
    subtext: 'DUAL-AXIS VARIABLE ENGINE // WOFF2 + OTF + TTF',
  },
]

export const GLYPH_SHOWCASE: string[] = [
  'A',
  'B',
  'C',
  'D',
  'E',
  'F',
  'G',
  'H',
  'K',
  'M',
  'N',
  'O',
  'Q',
  'R',
  'S',
  'X',
  'Z',
  'a',
  'g',
  '0',
  '2',
  '6',
  '9',
  '&',
  '%',
  '#',
  '@',
  '★',
  '↗',
  '粗',
  '野',
  '字',
]
