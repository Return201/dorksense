import { describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import { createMemoryHistory, createRouter } from 'vue-router'
import MonoOsView from '../MonoOsView.vue'

async function createTestRouter() {
  const router = createRouter({
    history: createMemoryHistory(),
    routes: [
      { path: '/', component: { template: '<div>home</div>' } },
      { path: '/mono-os', component: MonoOsView },
    ],
  })
  await router.push('/mono-os')
  await router.isReady()
  return router
}

describe('MonoOsView', () => {
  it('supports live token studio, WCAG AAA auditor, data-dense table actions, 48-SFC registry, and command palette', async () => {
    const router = await createTestRouter()
    const wrapper = mount(MonoOsView, {
      global: { plugins: [router] },
      attachTo: document.body,
    })

    expect(wrapper.text()).toContain('MONO_OS DESIGN KIT')
    expect(wrapper.text()).toContain('反模板企业级组件系统')
    expect(wrapper.findAll('[data-registry-item]')).toHaveLength(48)

    // 1. Live Token Studio: switch theme, density, border/shadow, focus X-Ray
    await wrapper.get('[data-mono-theme="terminal-ink"]').trigger('click')
    expect(wrapper.get('[data-token-css-output]').text()).toContain('TERMINAL INK')

    await wrapper.get('[data-border-range]').setValue('4')
    await wrapper.get('[data-shadow-range]').setValue('8')
    expect(wrapper.get('[data-token-css-output]').text()).toContain('--border-mono-width: 4px;')
    expect(wrapper.get('[data-token-css-output]').text()).toContain('--shadow-mono-hard: 8px 8px 0 0')

    await wrapper.get('[data-focus-xray]').trigger('click')
    expect(wrapper.text()).toContain('FOCUS X-RAY ACTIVE')

    // 2. Interactive switches & tabs
    const a11ySwitch = wrapper.get('[data-switch-a11y]')
    expect(a11ySwitch.attributes('aria-checked')).toBe('true')
    await a11ySwitch.trigger('click')
    expect(a11ySwitch.attributes('aria-checked')).toBe('false')

    await wrapper.get('[data-mono-tab="keyboard"]').trigger('click')
    expect(wrapper.get('[data-mono-tab="keyboard"]').attributes('aria-selected')).toBe('true')

    // 3. Enterprise Data-Dense Table: filter by DEGRADED, select & heal node
    await wrapper.get('[data-status-filter="DEGRADED"]').trigger('click')
    expect(wrapper.findAll('[data-node-row]')).toHaveLength(1)
    expect(wrapper.get('[data-node-row="NODE-FR-09"]').text()).toContain('DEGRADED')

    await wrapper.get('[data-node-row="NODE-FR-09"] input[type="checkbox"]').setValue(true)
    await wrapper.get('[data-heal-nodes]').trigger('click')
    expect(wrapper.get('[data-mono-toast]').text()).toContain('恢复')

    await wrapper.get('[data-status-filter="ALL"]').trigger('click')
    expect(wrapper.findAll('[data-node-row]')).toHaveLength(6)

    // 4. Live WCAG AAA Contrast Auditor
    await wrapper.get('[data-audit-fg="#0B0B0D"]').trigger('click')
    await wrapper.get('[data-audit-bg="#F5F2E8"]').trigger('click')
    expect(wrapper.get('[data-wcag-grade]').text()).toContain('AAA')

    // 5. 48-SFC Registry category filter & search & live SFC inspector
    await wrapper.get('[data-registry-cat="OVERLAY"]').trigger('click')
    expect(wrapper.findAll('[data-registry-item]')).toHaveLength(8)

    await wrapper.get('[data-registry-item="MonoFocusTrap"]').trigger('click')
    expect(wrapper.get('[data-sfc-inspector]').text()).toContain('MonoFocusTrap.vue')

    // 6. Keyboard Command Palette modal open, execute, and close
    await wrapper.get('[data-open-command]').trigger('click')
    const dialog = document.body.querySelector('[role="dialog"]')
    expect(dialog).not.toBeNull()
    expect(dialog?.textContent).toContain('MONO COMMAND PALETTE')

    const cobaltOpt = dialog!.querySelector('[data-command-option="theme-cobalt-os"]') as HTMLButtonElement
    expect(cobaltOpt).not.toBeNull()
    cobaltOpt.click()
    await wrapper.vm.$nextTick()
    expect(document.body.querySelector('[role="dialog"]')).toBeNull()
    expect(wrapper.get('[data-token-css-output]').text()).toContain('COBALT OS')

    wrapper.unmount()
  })
})
