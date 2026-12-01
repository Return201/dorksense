import { computed, onMounted, onUnmounted, reactive, ref } from 'vue'
import {
  INITIAL_NODE_ROWS,
  MONO_COMPONENT_CATALOG,
  MONO_DENSITIES,
  MONO_THEMES,
  computeContrastRatio,
  getWcagGrade,
  type MonoComponentCategory,
  type MonoDensityId,
  type MonoNodeRow,
  type MonoThemeId,
} from '@/types/monoOs'

export type NodeSortKey = 'id' | 'latencyMs' | 'cpuPct'

export function useMonoOsStudio() {
  // Design System Tokens
  const activeThemeId = ref<MonoThemeId>('cobalt-os')
  const densityId = ref<MonoDensityId>('balanced')
  const borderWidth = ref<number>(3)
  const shadowDepth = ref<number>(5)
  const focusXray = ref<boolean>(false)

  // Command Palette & Toast Feedback
  const commandOpen = ref<boolean>(false)
  const toastMessage = ref<string>('')
  let toastTimer: ReturnType<typeof setTimeout> | null = null

  function notify(msg: string) {
    toastMessage.value = msg
    if (toastTimer) clearTimeout(toastTimer)
    toastTimer = setTimeout(() => {
      toastMessage.value = ''
    }, 2600)
  }

  // Interactive Primitives Playground
  const demoSwitches = reactive({
    strictA11y: true,
    hardShadows: true,
    reducedMotion: false,
  })
  const demoSegment = ref<'overview' | 'tokens' | 'keyboard'>('overview')
  const demoLoading = ref<boolean>(false)
  const demoDisabled = ref<boolean>(false)

  // Enterprise Data-Dense Table
  const nodes = ref<MonoNodeRow[]>(INITIAL_NODE_ROWS.map((r) => ({ ...r })))
  const tableQuery = ref<string>('')
  const statusFilter = ref<'ALL' | MonoNodeRow['status']>('ALL')
  const sortKey = ref<NodeSortKey>('latencyMs')
  const sortDir = ref<'asc' | 'desc'>('asc')
  const selectedNodeIds = ref<string[]>(['NODE-SH-01'])

  // WCAG AAA Contrast Auditor
  const auditFg = ref<string>('#0B0B0D')
  const auditBg = ref<string>('#FFE100')

  // 48-Component SFC Registry
  const registryQuery = ref<string>('')
  const registryCategory = ref<MonoComponentCategory>('ALL')
  const inspectedComponentId = ref<string>(MONO_COMPONENT_CATALOG[0]!.id)

  const currentTheme = computed(
    () => MONO_THEMES.find((t) => t.id === activeThemeId.value) ?? MONO_THEMES[0]!,
  )

  const currentDensity = computed(
    () => MONO_DENSITIES.find((d) => d.id === densityId.value) ?? MONO_DENSITIES[1]!,
  )

  const liveThemeStyle = computed(() => {
    const t = currentTheme.value
    const s = shadowDepth.value
    const b = borderWidth.value
    return {
      '--mono-surface': t.surface,
      '--mono-surface-alt': t.surfaceAlt,
      '--mono-ink': t.ink,
      '--mono-primary': t.primary,
      '--mono-primary-text': t.primaryText,
      '--mono-accent': t.accent,
      '--mono-accent-text': t.accentText,
      '--mono-danger': t.danger,
      '--mono-danger-text': t.dangerText,
      '--mono-focus': t.focusRing,
      '--mono-border': `${b}px`,
      '--mono-shadow': `${s}px ${s}px 0 0 ${t.ink}`,
    } as Record<string, string>
  })

  // Contrast Auditor Computed
  const auditRatio = computed(() => computeContrastRatio(auditFg.value, auditBg.value))
  const auditGrade = computed(() => getWcagGrade(auditRatio.value))

  const themePrimaryContrast = computed(() =>
    computeContrastRatio(currentTheme.value.ink, currentTheme.value.surface),
  )

  // Generated Tailwind v4 @theme CSS Token Block
  const tailwindTokenCss = computed(() => {
    const t = currentTheme.value
    const d = currentDensity.value
    return `@theme {
  /* MONO_OS DESIGN KIT // ${t.name} */
  --color-mono-surface: ${t.surface};
  --color-mono-surface-alt: ${t.surfaceAlt};
  --color-mono-ink: ${t.ink};
  --color-mono-primary: ${t.primary};
  --color-mono-accent: ${t.accent};
  --color-mono-danger: ${t.danger};
  --color-mono-focus: ${t.focusRing};

  --border-mono-width: ${borderWidth.value}px;
  --shadow-mono-hard: ${shadowDepth.value}px ${shadowDepth.value}px 0 0 ${t.ink};
  --spacing-mono-control: ${d.tokenPx};
}`
  })

  // Filtered & Sorted Enterprise Table
  const filteredNodes = computed(() => {
    const q = tableQuery.value.trim().toLowerCase()
    const list = nodes.value.filter((row) => {
      if (statusFilter.value !== 'ALL' && row.status !== statusFilter.value) return false
      if (!q) return true
      return (
        row.id.toLowerCase().includes(q) ||
        row.cluster.toLowerCase().includes(q) ||
        row.region.toLowerCase().includes(q)
      )
    })

    return [...list].sort((a, b) => {
      const dir = sortDir.value === 'asc' ? 1 : -1
      if (sortKey.value === 'id') return a.id.localeCompare(b.id) * dir
      return (a[sortKey.value] - b[sortKey.value]) * dir
    })
  })

  function toggleSort(key: NodeSortKey) {
    if (sortKey.value === key) {
      sortDir.value = sortDir.value === 'asc' ? 'desc' : 'asc'
    } else {
      sortKey.value = key
      sortDir.value = 'asc'
    }
  }

  function toggleSelectNode(id: string) {
    if (selectedNodeIds.value.includes(id)) {
      selectedNodeIds.value = selectedNodeIds.value.filter((x) => x !== id)
    } else {
      selectedNodeIds.value = [...selectedNodeIds.value, id]
    }
  }

  function toggleSelectAllVisible() {
    const visibleIds = filteredNodes.value.map((r) => r.id)
    const allSelected = visibleIds.length > 0 && visibleIds.every((id) => selectedNodeIds.value.includes(id))
    if (allSelected) {
      selectedNodeIds.value = selectedNodeIds.value.filter((id) => !visibleIds.includes(id))
    } else {
      selectedNodeIds.value = Array.from(new Set([...selectedNodeIds.value, ...visibleIds]))
    }
  }

  function healSelectedNodes() {
    if (selectedNodeIds.value.length === 0) return
    const count = selectedNodeIds.value.length
    nodes.value = nodes.value.map((n) =>
      selectedNodeIds.value.includes(n.id)
        ? {
            ...n,
            status: 'ONLINE',
            latencyMs: Number(Math.max(4.5, n.latencyMs * 0.65).toFixed(1)),
            cpuPct: Math.max(18, Math.round(n.cpuPct * 0.72)),
          }
        : n,
    )
    notify(`已同步并恢复 ${count} 个节点至 ONLINE 低延迟状态`)
  }

  function resetNodes() {
    nodes.value = INITIAL_NODE_ROWS.map((r) => ({ ...r }))
    selectedNodeIds.value = ['NODE-SH-01']
    tableQuery.value = ''
    statusFilter.value = 'ALL'
    notify('节点监控数据已复位')
  }

  // Filtered 48-Component Registry
  const filteredComponents = computed(() => {
    const q = registryQuery.value.trim().toLowerCase()
    return MONO_COMPONENT_CATALOG.filter((comp) => {
      if (registryCategory.value !== 'ALL' && comp.category !== registryCategory.value) return false
      if (!q) return true
      return (
        comp.name.toLowerCase().includes(q) ||
        comp.zhName.toLowerCase().includes(q) ||
        comp.a11yRole.toLowerCase().includes(q)
      )
    })
  })

  const inspectedComponent = computed(
    () =>
      MONO_COMPONENT_CATALOG.find((c) => c.id === inspectedComponentId.value) ??
      MONO_COMPONENT_CATALOG[0]!,
  )

  function onGlobalKeyDown(e: KeyboardEvent) {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault()
      commandOpen.value = !commandOpen.value
    } else if (e.key === 'Escape' && commandOpen.value) {
      commandOpen.value = false
    }
  }

  onMounted(() => window.addEventListener('keydown', onGlobalKeyDown))
  onUnmounted(() => {
    window.removeEventListener('keydown', onGlobalKeyDown)
    if (toastTimer) clearTimeout(toastTimer)
  })

  return {
    activeThemeId,
    densityId,
    borderWidth,
    shadowDepth,
    focusXray,
    commandOpen,
    toastMessage,
    notify,
    demoSwitches,
    demoSegment,
    demoLoading,
    demoDisabled,
    nodes,
    tableQuery,
    statusFilter,
    sortKey,
    sortDir,
    selectedNodeIds,
    auditFg,
    auditBg,
    auditRatio,
    auditGrade,
    themePrimaryContrast,
    registryQuery,
    registryCategory,
    inspectedComponentId,
    currentTheme,
    currentDensity,
    liveThemeStyle,
    tailwindTokenCss,
    filteredNodes,
    toggleSort,
    toggleSelectNode,
    toggleSelectAllVisible,
    healSelectedNodes,
    resetNodes,
    filteredComponents,
    inspectedComponent,
  }
}
