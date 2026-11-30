import { describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import { createMemoryHistory, createRouter } from 'vue-router'
import CircuitLabView from '../CircuitLabView.vue'

async function createTestRouter() {
  const router = createRouter({
    history: createMemoryHistory(),
    routes: [
      { path: '/', component: { template: '<div>home</div>' } },
      { path: '/circuit', component: CircuitLabView },
    ],
  })
  await router.push('/circuit')
  await router.isReady()
  return router
}

describe('CircuitLabView', () => {
  it('supports viewport panning, blueprint modal preview, presets, and component editing', async () => {
    const router = await createTestRouter()
    const wrapper = mount(CircuitLabView, {
      global: { plugins: [router] },
      attachTo: document.body,
    })

    expect(wrapper.text()).toContain('CIRCUIT LAB')
    expect(wrapper.text()).toContain('6 PARTS · 5 TRACES')
    expect(wrapper.text()).toContain('LOOP ENERGIZED')

    // 1. Verify viewport drag panning & reset
    const viewport = wrapper.get('[data-circuit-viewport]')
    await viewport.trigger('pointerdown', { button: 0, clientX: 100, clientY: 100 })
    await viewport.trigger('pointermove', { clientX: 160, clientY: 145 })
    await viewport.trigger('pointerup')
    expect(wrapper.text()).toContain('PAN 60,45')

    const resetBtn = wrapper.findAll('button').find((b) => b.text().includes('归位'))
    expect(resetBtn).toBeDefined()
    await resetBtn!.trigger('click')
    expect(wrapper.text()).toContain('PAN 0,0')

    // 1a. Verify direct mouse wheel zooming in/out
    await viewport.trigger('wheel', { deltaY: -120, clientX: 200, clientY: 160 })
    expect(wrapper.text()).toContain('110%')
    await viewport.trigger('wheel', { deltaY: 120, clientX: 200, clientY: 160 })
    expect(wrapper.text()).toContain('100%')
    await resetBtn!.trigger('click')

    // 1b. Verify unbounded dragging (nodes can move freely to negative or large coordinates)
    const firstNode = wrapper.get('[data-circuit-node]')
    await firstNode.trigger('pointerdown', { button: 0, clientX: 200, clientY: 200 })
    await viewport.trigger('pointermove', { clientX: -300, clientY: -100 })
    await viewport.trigger('pointerup')
    expect(wrapper.text()).toContain('-440, -180')

    // 2. Verify blueprint preview modal opens & closes
    const previewBtn = wrapper.findAll('header button').find((b) => b.text().includes('预览图纸'))
    expect(previewBtn).toBeDefined()
    await previewBtn!.trigger('click')
    const dialog = document.body.querySelector('[role="dialog"]')
    expect(dialog).not.toBeNull()
    expect(dialog?.textContent).toContain('SCHEMATIC BLUEPRINT PREVIEW')
    const closeBtn = Array.from(dialog!.querySelectorAll('button')).find((b) =>
      b.textContent?.includes('关闭'),
    )
    expect(closeBtn).toBeDefined()
    closeBtn!.click()
    await wrapper.vm.$nextTick()
    expect(document.body.querySelector('[role="dialog"]')).toBeNull()

    // 3. Toggle master power & add component
    const powerBtn = wrapper.findAll('header button').find((b) => b.text().includes('POWER:'))
    await powerBtn!.trigger('click')
    expect(wrapper.text()).toContain('POWER OFF')
    await powerBtn!.trigger('click')

    const resistorBtn = wrapper
      .findAll('section[aria-label="电子元器件库"] button')
      .find((b) => b.text().includes('RESISTOR'))
    await resistorBtn!.trigger('click')
    expect(wrapper.text()).toContain('7 PARTS · 5 TRACES')

    // 4. Load LOGIC MATRIX preset & clear board
    const logicPresetBtn = wrapper
      .findAll('header button')
      .find((b) => b.text().includes('LOGIC MATRIX'))
    await logicPresetBtn!.trigger('click')
    expect(wrapper.text()).toContain('5 PARTS · 5 TRACES')
    expect(wrapper.text()).toContain('74HC08 AND')

    const clearBtn = wrapper.findAll('header button').find((b) => b.text().trim() === 'CLEAR')
    await clearBtn!.trigger('click')
    expect(wrapper.text()).toContain('0 PARTS · 0 TRACES')

    wrapper.unmount()
  })
})
