import { describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import { createMemoryHistory, createRouter } from 'vue-router'
import HyperTicketView from '../HyperTicketView.vue'

async function createTestRouter() {
  const router = createRouter({
    history: createMemoryHistory(),
    routes: [
      { path: '/', component: { template: '<div>home</div>' } },
      { path: '/ticket', component: HyperTicketView },
    ],
  })
  await router.push('/ticket')
  await router.isReady()
  return router
}

describe('HyperTicketView', () => {
  it('supports fluorescent paper switching, custom rubber stamping, drag-to-tear physics, UV mode, and poster modal', async () => {
    const router = await createTestRouter()
    const wrapper = mount(HyperTicketView, {
      global: { plugins: [router] },
      attachTo: document.body,
    })

    expect(wrapper.text()).toContain('地下音乐节')
    expect(wrapper.text()).toContain('撕票交互官网')
    expect(wrapper.text()).toContain('可撕拉、可盖章、带滚动视差')
    expect(wrapper.findAll('[data-placed-stamp]')).toHaveLength(1)

    // 1. Switch fluorescent paper stock & holder name
    const mintPaperBtn = wrapper.findAll('button').find((b) => b.text().includes('荧光薄荷'))
    expect(mintPaperBtn).toBeDefined()
    await mintPaperBtn!.trigger('click')
    expect(wrapper.text()).toContain('FLUO-300M')

    const holderInput = wrapper.get('#ticket-holder-input')
    await holderInput.setValue('RAVE_KID')
    expect(wrapper.text()).toContain('RAVE_KID')

    // 2. Click directly on the fluorescent ticket surface to stamp at exact click point
    const surface = wrapper.get('[data-ticket-surface]')
    surface.element.getBoundingClientRect = () =>
      ({
        left: 100,
        top: 200,
        width: 500,
        height: 250,
        right: 600,
        bottom: 450,
        x: 100,
        y: 200,
        toJSON: () => ({}),
      }) as DOMRect

    await surface.trigger('click', { clientX: 250, clientY: 300 })
    const stampsAfterClick = wrapper.findAll('[data-placed-stamp]')
    expect(stampsAfterClick).toHaveLength(2)

    // Verify exact mouse position alignment: (250-100)/500 = 30%, (300-200)/250 = 40%, no double translate class
    const newestStamp = stampsAfterClick[1]!
    expect(newestStamp.attributes('data-stamp-x')).toBe('30')
    expect(newestStamp.attributes('data-stamp-y')).toBe('40')
    expect(newestStamp.classes()).not.toContain('-translate-x-1/2')
    expect(newestStamp.classes()).not.toContain('-translate-y-1/2')

    // 2b. Click placed stamp to select, rotate via buttons & slider, then delete it
    const initialRotation = Number(newestStamp.attributes('data-stamp-rotation'))
    await newestStamp.trigger('click')
    expect(wrapper.find('[data-stamp-toolbar]').exists()).toBe(true)
    expect(wrapper.findAll('[data-placed-stamp]')).toHaveLength(2)

    await wrapper.get('[data-stamp-rotate-right]').trigger('click')
    expect(Number(wrapper.findAll('[data-placed-stamp]')[1]!.attributes('data-stamp-rotation'))).toBe(
      initialRotation + 15,
    )

    await wrapper.get('[data-stamp-angle-slider]').setValue('45')
    expect(Number(wrapper.findAll('[data-placed-stamp]')[1]!.attributes('data-stamp-rotation'))).toBe(45)

    await wrapper.get('[data-stamp-delete]').trigger('click')
    expect(wrapper.findAll('[data-placed-stamp]')).toHaveLength(1)

    await wrapper.get('[data-quick-stamp]').trigger('click')
    expect(wrapper.findAll('[data-placed-stamp]')).toHaveLength(2)

    const undoBtn = wrapper.findAll('button').find((b) => b.text().includes('撤销'))
    await undoBtn!.trigger('click')
    expect(wrapper.findAll('[data-placed-stamp]')).toHaveLength(1)

    // 3. Toggle UV Blacklight mode and verify hero + hidden UV security layer switch light/dark themes
    const heroSection = wrapper.get('#ticket-hero')
    expect(heroSection.classes()).toContain('bg-[#F5F2E8]')

    const uvBtn = wrapper.findAll('header button').find((b) => b.text().includes('UV 黑光'))
    expect(uvBtn).toBeDefined()
    await uvBtn!.trigger('click')
    expect(heroSection.classes()).toContain('bg-[#0B0B0D]')
    expect(wrapper.text()).toContain('UV VERIFIED // 026')

    // 4. Test pointer drag-to-tear: partial drag springs back, full drag detaches stub
    const tearHandle = wrapper.get('[data-tear-handle]')
    await tearHandle.trigger('pointerdown', { clientX: 100, clientY: 100 })
    window.dispatchEvent(new MouseEvent('pointermove', { clientX: 100, clientY: 160 }))
    window.dispatchEvent(new MouseEvent('pointerup'))
    await wrapper.vm.$nextTick()
    expect(wrapper.text()).toContain('TEAR 0%')

    // Full downward drag past threshold detaches the stub and records it in Stub Vault
    await tearHandle.trigger('pointerdown', { clientX: 100, clientY: 100 })
    window.dispatchEvent(new MouseEvent('pointermove', { clientX: 100, clientY: 360 }))
    window.dispatchEvent(new MouseEvent('pointerup'))
    await wrapper.vm.$nextTick()
    expect(wrapper.text()).toContain('DETACHED // 已撕离')
    expect(wrapper.text()).toContain('本次入场存根记录 (1)')

    // 5. Open and close the Fluorescent Poster Preview Modal
    const posterBtn = wrapper.findAll('header button').find((b) => b.text().includes('海报'))
    expect(posterBtn).toBeDefined()
    await posterBtn!.trigger('click')
    const dialog = document.body.querySelector('[role="dialog"]')
    expect(dialog).not.toBeNull()
    expect(dialog?.textContent).toContain('FLUORESCENT POSTER PREVIEW')

    const closeBtn = Array.from(dialog!.querySelectorAll('button')).find((b) =>
      b.textContent?.includes('关闭'),
    )
    expect(closeBtn).toBeDefined()
    closeBtn!.click()
    await wrapper.vm.$nextTick()
    expect(document.body.querySelector('[role="dialog"]')).toBeNull()

    // 6. Print a fresh ticket and verify quick tear button works too
    const freshBtn = wrapper.findAll('button').find((b) => b.text().includes('重新打印新票'))
    await freshBtn!.trigger('click')
    await wrapper.get('[data-quick-tear]').trigger('click')
    expect(wrapper.text()).toContain('本次入场存根记录 (2)')

    wrapper.unmount()
  })
})
