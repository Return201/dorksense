export type MonoThemeId = 'cobalt-os' | 'terminal-ink' | 'paper-mint'

export type MonoDensityId = 'compact' | 'balanced' | 'spacious'

export type MonoComponentCategory = 'ALL' | 'INPUTS' | 'DATA' | 'FEEDBACK' | 'NAVIGATION' | 'OVERLAY'

export interface MonoThemeSpec {
  id: MonoThemeId
  name: string
  zhName: string
  surface: string
  surfaceAlt: string
  ink: string
  primary: string
  primaryText: string
  accent: string
  accentText: string
  danger: string
  dangerText: string
  focusRing: string
  tagline: string
}

export interface MonoComponentEntry {
  id: string
  name: string
  zhName: string
  category: Exclude<MonoComponentCategory, 'ALL'>
  a11yRole: string
  keys: string[]
  codeSnippet: string
}

export interface MonoNodeRow {
  id: string
  cluster: string
  region: string
  latencyMs: number
  cpuPct: number
  uptime: string
  status: 'ONLINE' | 'DEGRADED' | 'SYNCING'
}

export const MONO_THEMES: MonoThemeSpec[] = [
  {
    id: 'cobalt-os',
    name: 'COBALT OS',
    zhName: '钴蓝工业',
    surface: '#F5F2E8',
    surfaceAlt: '#EDE8D5',
    ink: '#0B0B0D',
    primary: '#1B4DFF',
    primaryText: '#F5F2E8',
    accent: '#FFE100',
    accentText: '#0B0B0D',
    danger: '#FF3D00',
    dangerText: '#F5F2E8',
    focusRing: '#1B4DFF',
    tagline: '高对比钴蓝主色 × 电光黄高亮，兼顾强视觉识别与长时段工程可读性',
  },
  {
    id: 'terminal-ink',
    name: 'TERMINAL INK',
    zhName: '深墨终端',
    surface: '#0B0B0D',
    surfaceAlt: '#16161C',
    ink: '#F5F2E8',
    primary: '#D8FF00',
    primaryText: '#0B0B0D',
    accent: '#00F0A8',
    accentText: '#0B0B0D',
    danger: '#FF3D00',
    dangerText: '#F5F2E8',
    focusRing: '#D8FF00',
    tagline: '14.2:1+ 暗色高对比终端模式，专为夜间运维面板与极客硬件工具打造',
  },
  {
    id: 'paper-mint',
    name: 'LAB PAPER',
    zhName: '薄荷图纸',
    surface: '#F5F2E8',
    surfaceAlt: '#E7E2CE',
    ink: '#0B0B0D',
    primary: '#00F0A8',
    primaryText: '#0B0B0D',
    accent: '#0B0B0D',
    accentText: '#D8FF00',
    danger: '#FF3D00',
    dangerText: '#F5F2E8',
    focusRing: '#FF3D00',
    tagline: '清爽高反差纸面工程色盘，零模糊硬阴影突出信息层级与控件边界',
  },
]

export const MONO_DENSITIES: {
  id: MonoDensityId
  label: string
  zhLabel: string
  padClass: string
  cellPad: string
  tokenPx: string
}[] = [
  {
    id: 'compact',
    label: 'COMPACT',
    zhLabel: '紧凑',
    padClass: 'px-2.5 py-1.5',
    cellPad: 'px-2.5 py-1.5',
    tokenPx: '6px 10px',
  },
  {
    id: 'balanced',
    label: 'BALANCED',
    zhLabel: '标准',
    padClass: 'px-3.5 py-2',
    cellPad: 'px-3.5 py-2.5',
    tokenPx: '8px 14px',
  },
  {
    id: 'spacious',
    label: 'SPACIOUS',
    zhLabel: '舒展',
    padClass: 'px-5 py-3',
    cellPad: 'px-4 py-3.5',
    tokenPx: '12px 20px',
  },
]

export const AUDIT_SWATCHES: { name: string; hex: string }[] = [
  { name: 'INK', hex: '#0B0B0D' },
  { name: 'PAPER', hex: '#F5F2E8' },
  { name: 'COBALT', hex: '#1B4DFF' },
  { name: 'GOLD', hex: '#FFE100' },
  { name: 'MINT', hex: '#00F0A8' },
  { name: 'ACID', hex: '#D8FF00' },
  { name: 'VERMILION', hex: '#FF3D00' },
]

function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace('#', '').trim()
  const full =
    clean.length === 3
      ? clean
          .split('')
          .map((c) => c + c)
          .join('')
      : clean.padEnd(6, '0')
  const num = Number.parseInt(full.slice(0, 6), 16)
  return [(num >> 16) & 255, (num >> 8) & 255, num & 255]
}

function relativeLuminance(hex: string): number {
  const [r, g, b] = hexToRgb(hex).map((v) => {
    const s = v / 255
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4)
  })
  return 0.2126 * r! + 0.7152 * g! + 0.0722 * b!
}

/**
 * Exact WCAG 2.1 contrast ratio between two hex colors (1.0 .. 21.0)
 */
export function computeContrastRatio(fgHex: string, bgHex: string): number {
  const l1 = relativeLuminance(fgHex)
  const l2 = relativeLuminance(bgHex)
  const lighter = Math.max(l1, l2)
  const darker = Math.min(l1, l2)
  return Number(((lighter + 0.05) / (darker + 0.05)).toFixed(2))
}

export function getWcagGrade(ratio: number): 'AAA' | 'AA' | 'AA-LARGE' | 'FAIL' {
  if (ratio >= 7) return 'AAA'
  if (ratio >= 4.5) return 'AA'
  if (ratio >= 3) return 'AA-LARGE'
  return 'FAIL'
}

export const INITIAL_NODE_ROWS: MonoNodeRow[] = [
  {
    id: 'NODE-SH-01',
    cluster: 'CORE-EDGE',
    region: 'CN-EAST',
    latencyMs: 6.2,
    cpuPct: 34,
    uptime: '99.99%',
    status: 'ONLINE',
  },
  {
    id: 'NODE-TY-04',
    cluster: 'BUILD-GPU',
    region: 'AP-NE1',
    latencyMs: 14.8,
    cpuPct: 78,
    uptime: '99.94%',
    status: 'ONLINE',
  },
  {
    id: 'NODE-FR-09',
    cluster: 'TELEMETRY',
    region: 'EU-WEST',
    latencyMs: 41.5,
    cpuPct: 91,
    uptime: '98.42%',
    status: 'DEGRADED',
  },
  {
    id: 'NODE-SG-12',
    cluster: 'CORE-EDGE',
    region: 'AP-SE1',
    latencyMs: 11.4,
    cpuPct: 52,
    uptime: '99.97%',
    status: 'SYNCING',
  },
  {
    id: 'NODE-US-19',
    cluster: 'ARCHIVE-DB',
    region: 'US-WEST',
    latencyMs: 28.9,
    cpuPct: 45,
    uptime: '99.98%',
    status: 'ONLINE',
  },
  {
    id: 'NODE-HK-03',
    cluster: 'SYNTH-BUS',
    region: 'AP-EAST',
    latencyMs: 8.1,
    cpuPct: 63,
    uptime: '99.95%',
    status: 'ONLINE',
  },
]

type RawComp = [string, string, Exclude<MonoComponentCategory, 'ALL'>, string, string[]]

const RAW_48_COMPONENTS: RawComp[] = [
  // INPUTS (12)
  ['MonoButton', '硬阴影动作按钮', 'INPUTS', 'button', ['Enter', 'Space']],
  ['MonoIconButton', '方形图标按钮', 'INPUTS', 'button', ['Enter', 'Space']],
  ['MonoSwitch', '无障碍机械开关', 'INPUTS', 'switch', ['Space', 'Enter']],
  ['MonoCheckbox', '粗边框复选框', 'INPUTS', 'checkbox', ['Space']],
  ['MonoRadioGroup', '分段单选器', 'INPUTS', 'radiogroup', ['←', '→']],
  ['MonoTextInput', '高对比文本输入', 'INPUTS', 'textbox', ['Tab', 'Esc']],
  ['MonoNumberStepper', '精度数值步进器', 'INPUTS', 'spinbutton', ['↑', '↓']],
  ['MonoSlider', '阶梯参数滑杆', 'INPUTS', 'slider', ['←', '→', 'Home', 'End']],
  ['MonoSelect', '键盘检索下拉框', 'INPUTS', 'combobox', ['↓', '↑', 'Enter', 'Esc']],
  ['MonoTagInput', '多标签词条输入', 'INPUTS', 'textbox', ['Enter', 'Backspace']],
  ['MonoCodeEditorBox', '等宽代码编辑框', 'INPUTS', 'textbox', ['Tab', 'Ctrl+C']],
  ['MonoFileDropzone', '硬核文件拖放槽', 'INPUTS', 'button', ['Enter', 'Space']],
  // DATA (12)
  ['MonoDataGrid', '高密度数据表格', 'DATA', 'grid', ['↑', '↓', 'Space']],
  ['MonoKeyValueList', '硬件参数清单', 'DATA', 'list', ['Tab']],
  ['MonoMetricTile', 'KPI 指标磁贴', 'DATA', 'region', ['Tab']],
  ['MonoSparkline', '矢量迷你趋势图', 'DATA', 'img', ['Tab']],
  ['MonoStatusBadge', '语义状态徽章', 'DATA', 'status', ['—']],
  ['MonoLogStream', '实时日志终端流', 'DATA', 'log', ['Home', 'End']],
  ['MonoJsonTree', '可折叠 JSON 树', 'DATA', 'tree', ['←', '→', '↑', '↓']],
  ['MonoDiffViewer', '代码差异对比器', 'DATA', 'region', ['↑', '↓']],
  ['MonoTimeline', '部署事件时间轴', 'DATA', 'list', ['Tab']],
  ['MonoProgressBar', '分段进度仪表', 'DATA', 'progressbar', ['—']],
  ['MonoBarChart', '高反差柱状图', 'DATA', 'img', ['←', '→']],
  ['MonoPagination', '表格键盘分页器', 'DATA', 'navigation', ['←', '→', 'Enter']],
  // FEEDBACK (8)
  ['MonoAlertBanner', '高对比告警横幅', 'FEEDBACK', 'alert', ['Esc']],
  ['MonoToastStack', '硬阴影全局通知', 'FEEDBACK', 'status', ['Esc']],
  ['MonoSkeletonBlock', '零抖动骨架占位', 'FEEDBACK', 'status', ['—']],
  ['MonoEmptyState', '空态引导面板', 'FEEDBACK', 'region', ['Tab']],
  ['MonoInlineError', '表单无障碍报错', 'FEEDBACK', 'alert', ['—']],
  ['MonoSpinnerHex', '工业脉冲加载器', 'FEEDBACK', 'progressbar', ['—']],
  ['MonoConfirmStrip', '高危二次确认条', 'FEEDBACK', 'alertdialog', ['Enter', 'Esc']],
  ['MonoAuditBadge', 'WCAG 实时认证标', 'FEEDBACK', 'status', ['—']],
  // NAVIGATION (8)
  ['MonoTopBar', '粘性顶部工作栏', 'NAVIGATION', 'banner', ['Tab']],
  ['MonoSidebarNav', '可折叠侧边导航', 'NAVIGATION', 'navigation', ['↑', '↓', 'Enter']],
  ['MonoTabs', 'ARIA 键盘标签页', 'NAVIGATION', 'tablist', ['←', '→', 'Home', 'End']],
  ['MonoBreadcrumb', '文件路径面包屑', 'NAVIGATION', 'navigation', ['Tab', 'Enter']],
  ['MonoStepTracker', '多步流程指示器', 'NAVIGATION', 'list', ['Tab']],
  ['MonoSkipLink', '无障碍跳过导航', 'NAVIGATION', 'link', ['Tab', 'Enter']],
  ['MonoToolbar', '动作分组工具栏', 'NAVIGATION', 'toolbar', ['←', '→']],
  ['MonoKbdHint', '快捷键提示徽标', 'NAVIGATION', 'presentation', ['—']],
  // OVERLAY (8)
  ['MonoCommandPalette', '全局指令面板', 'OVERLAY', 'dialog', ['Ctrl+K', '↑', '↓', 'Esc']],
  ['MonoModalDialog', '焦点锁定模态框', 'OVERLAY', 'dialog', ['Tab', 'Esc']],
  ['MonoSlideDrawer', '右侧滑出抽屉', 'OVERLAY', 'dialog', ['Tab', 'Esc']],
  ['MonoPopover', '硬阴影锚点浮层', 'OVERLAY', 'dialog', ['Esc']],
  ['MonoTooltip', '高反差文字提示', 'OVERLAY', 'tooltip', ['Focus', 'Esc']],
  ['MonoContextMenu', '右键键盘菜单', 'OVERLAY', 'menu', ['↑', '↓', 'Enter', 'Esc']],
  ['MonoFocusTrap', '无障碍焦点陷阱', 'OVERLAY', 'none', ['Tab', 'Shift+Tab']],
  ['MonoPortalHost', '安全 Teleport 层', 'OVERLAY', 'none', ['—']],
]

export const MONO_COMPONENT_CATALOG: MonoComponentEntry[] = RAW_48_COMPONENTS.map(
  ([name, zhName, category, a11yRole, keys], idx) => ({
    id: `sfc-${String(idx + 1).padStart(2, '0')}`,
    name,
    zhName,
    category,
    a11yRole,
    keys,
    codeSnippet: `<${name}
  variant="brutal"
  density="balanced"
  focus-ring="aaa"
  role="${a11yRole}"
>
  <!-- ${zhName} // MONO_OS 48 SFC -->
</${name}>`,
  }),
)
