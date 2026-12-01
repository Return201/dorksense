<script setup lang="ts">
import { RouterLink } from 'vue-router'
import { useMonoOsStudio } from '@/composables/useMonoOsStudio'
import { MONO_COMPONENT_CATALOG } from '@/types/monoOs'
import MonoCommandModal from '@/components/mono/MonoCommandModal.vue'
import MonoComponentRegistry from '@/components/mono/MonoComponentRegistry.vue'
import MonoDataTableDemo from '@/components/mono/MonoDataTableDemo.vue'
import MonoNavbar from '@/components/mono/MonoNavbar.vue'
import MonoTokenAuditor from '@/components/mono/MonoTokenAuditor.vue'
import MonoWorkbenchPrimitives from '@/components/mono/MonoWorkbenchPrimitives.vue'

defineOptions({ name: 'MonoOsView' })

const {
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
  tableQuery,
  statusFilter,
  sortKey,
  sortDir,
  selectedNodeIds,
  auditFg,
  auditBg,
  auditRatio,
  auditGrade,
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
} = useMonoOsStudio()

function toggleSwitch(key: 'strictA11y' | 'hardShadows' | 'reducedMotion') {
  demoSwitches[key] = !demoSwitches[key]
}

function swapAuditColors() {
  const prevFg = auditFg.value
  auditFg.value = auditBg.value
  auditBg.value = prevFg
}

function inspectFromCommand(id: string) {
  inspectedComponentId.value = id
  const found = MONO_COMPONENT_CATALOG.find((c) => c.id === id)
  if (found) {
    notify(`已定位组件：${found.name}.vue (${found.zhName})`)
  }
}
</script>

<template>
  <div
    id="mono-top"
    class="min-h-screen transition-colors duration-200"
    :style="{
      ...liveThemeStyle,
      backgroundColor: currentTheme.surface,
      color: currentTheme.ink,
    }"
  >
    <a
      href="#mono-primitives"
      class="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[200] focus:border-[3px] focus:border-[#0B0B0D] focus:bg-[#FFE100] focus:px-4 focus:py-2 focus:font-mono focus:text-xs focus:font-extrabold focus:text-[#0B0B0D]"
    >
      跳至 MONO_OS 组件实验室
    </a>

    <MonoNavbar
      :current-theme="currentTheme"
      :active-theme-id="activeThemeId"
      :focus-xray="focusXray"
      @select-theme="(id) => (activeThemeId = id)"
      @toggle-focus-xray="focusXray = !focusXray"
      @open-command="commandOpen = true"
    />

    <main>
      <MonoWorkbenchPrimitives
        :current-theme="currentTheme"
        :active-theme-id="activeThemeId"
        :density-id="densityId"
        :density-pad-class="currentDensity.padClass"
        :border-width="borderWidth"
        :shadow-depth="shadowDepth"
        :focus-xray="focusXray"
        :switches="demoSwitches"
        :segment="demoSegment"
        :loading="demoLoading"
        :disabled="demoDisabled"
        @update:active-theme-id="(id) => (activeThemeId = id)"
        @update:density-id="(id) => (densityId = id)"
        @update:border-width="(v) => (borderWidth = v)"
        @update:shadow-depth="(v) => (shadowDepth = v)"
        @update:segment="(v) => (demoSegment = v)"
        @toggle-switch="toggleSwitch"
        @toggle-loading="demoLoading = !demoLoading"
        @toggle-disabled="demoDisabled = !demoDisabled"
        @trigger-action="notify"
      />

      <MonoDataTableDemo
        :current-theme="currentTheme"
        :border-width="borderWidth"
        :shadow-depth="shadowDepth"
        :cell-pad="currentDensity.cellPad"
        :rows="filteredNodes"
        :query="tableQuery"
        :status-filter="statusFilter"
        :sort-key="sortKey"
        :sort-dir="sortDir"
        :selected-ids="selectedNodeIds"
        @update:query="(v) => (tableQuery = v)"
        @update:status-filter="(v) => (statusFilter = v)"
        @toggle-sort="toggleSort"
        @toggle-select="toggleSelectNode"
        @toggle-select-all="toggleSelectAllVisible"
        @heal-selected="healSelectedNodes"
        @reset-nodes="resetNodes"
      />

      <MonoTokenAuditor
        :current-theme="currentTheme"
        :border-width="borderWidth"
        :shadow-depth="shadowDepth"
        :audit-fg="auditFg"
        :audit-bg="auditBg"
        :audit-ratio="auditRatio"
        :audit-grade="auditGrade"
        :tailwind-token-css="tailwindTokenCss"
        @update:audit-fg="(v) => (auditFg = v)"
        @update:audit-bg="(v) => (auditBg = v)"
        @swap-audit-colors="swapAuditColors"
      />

      <MonoComponentRegistry
        :current-theme="currentTheme"
        :border-width="borderWidth"
        :shadow-depth="shadowDepth"
        :components="filteredComponents"
        :total-count="MONO_COMPONENT_CATALOG.length"
        :query="registryQuery"
        :category="registryCategory"
        :inspected="inspectedComponent"
        @update:query="(v) => (registryQuery = v)"
        @update:category="(c) => (registryCategory = c)"
        @select-component="(id) => (inspectedComponentId = id)"
      />
    </main>

    <!-- Live Fixed Toast Notification -->
    <div
      v-if="toastMessage"
      data-mono-toast
      role="status"
      aria-live="polite"
      class="brutal-box fixed right-5 bottom-5 z-[110] bg-[#0B0B0D] px-4 py-3 font-mono text-xs font-extrabold text-[#FFE100]"
    >
      {{ toastMessage }}
    </div>

    <footer
      class="border-t-[3px] py-7"
      :style="{
        borderColor: currentTheme.ink,
        backgroundColor: currentTheme.primary,
        color: currentTheme.primaryText,
      }"
    >
      <div
        class="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-4 px-4 font-mono text-xs font-extrabold sm:px-6 lg:px-10"
      >
        <div>DORKSENSE // EXP-02 · MONO_OS DESIGN KIT 反模板企业级组件系统</div>
        <div class="flex flex-wrap items-center gap-3">
          <a href="#mono-top" class="underline underline-offset-4">返回顶部 ↑</a>
          <RouterLink
            to="/"
            class="brutal-btn bg-[#0B0B0D] px-3.5 py-1.5 text-[#FFE100]"
          >
            ← 返回 DORKSENSE 主页
          </RouterLink>
        </div>
      </div>
    </footer>

    <MonoCommandModal
      :open="commandOpen"
      @close="commandOpen = false"
      @select-theme="(id) => (activeThemeId = id)"
      @toggle-focus-xray="focusXray = !focusXray"
      @inspect-component="inspectFromCommand"
    />
  </div>
</template>
