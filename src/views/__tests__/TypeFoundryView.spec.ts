import { describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import { createMemoryHistory, createRouter } from 'vue-router'
import TypeFoundryView from '../TypeFoundryView.vue'

async function createTestRouter() {
  const router = createRouter({
    history: createMemoryHistory(),
    routes: [
      { path: '/', component: { template: '<div>home</div>' } },
      { path: '/foundry', component: TypeFoundryView },
    ],
  })
  await router.push('/foundry')
  await router.isReady()
  return router
}

describe('TypeFoundryView', () => {
  it('supports live variable poster testing, clash themes, glyph anatomy, bundle discount, and brutalist checkout flow', async () => {
    const router = await createTestRouter()
    const wrapper = mount(TypeFoundryView, {
      global: { plugins: [router] },
      attachTo: document.body,
    })

    expect(wrapper.text()).toContain('NOISE TYPE FOUNDRY')
    expect(wrapper.text()).toContain('可变字体动态海报商店')
    expect(wrapper.text()).toContain('字库零售货架')

    // 1. Live 3-second poster typing & variable axis stretching
    const posterTextarea = wrapper.get('[data-poster-textarea]')
    await posterTextarea.setValue('PURE TYPE NOISE')
    expect((posterTextarea.element as HTMLTextAreaElement).value).toBe('PURE TYPE NOISE')

    await wrapper.get('[data-axis-weight]').setValue('650')
    await wrapper.get('[data-axis-width]').setValue('120')
    await wrapper.get('[data-axis-slant]').setValue('-12')
    expect(wrapper.get('[data-poster-canvas]').text()).toContain('WGHT 650')
    expect(wrapper.get('[data-poster-canvas]').text()).toContain('WDTH 120%')
    expect(wrapper.get('[data-poster-canvas]').text()).toContain('SLNT -12°')

    // 2. Switch clash poster theme & typeface & kinetic mode
    await wrapper.get('[data-poster-theme="ink-acid"]').trigger('click')
    expect(wrapper.get('[data-poster-theme="ink-acid"]').attributes('aria-pressed')).toBe('true')

    await wrapper.get('[data-select-font="noise-syne"]').trigger('click')
    expect(wrapper.get('[data-poster-canvas]').text()).toContain('NOISE SYNE VF')

    await wrapper.get('[data-kinetic-mode="breathe"]').trigger('click')
    expect(wrapper.get('[data-kinetic-mode="breathe"]').attributes('aria-pressed')).toBe('true')
    await wrapper.get('[data-kinetic-mode="static"]').trigger('click')

    // 3. Glyph microscope & append to poster
    await wrapper.get('[data-glyph-cell="★"]').trigger('click')
    expect(wrapper.get('[data-inspected-glyph]').text()).toBe('★')
    await wrapper.get('[data-append-glyph]').trigger('click')
    expect((posterTextarea.element as HTMLTextAreaElement).value).toContain('★')

    // 4. Switch license tier and add full-foundry bundle (-20%) into checkout drawer
    await wrapper.get('[data-license-tier="studio"]').trigger('click')
    await wrapper.get('[data-add-bundle]').trigger('click')

    const dialog = document.body.querySelector('[role="dialog"]')
    expect(dialog).not.toBeNull()
    expect(dialog?.textContent).toContain('字库购物袋 (4)')
    expect(dialog?.textContent).toContain('已解锁 3+ 款组合 8 折')

    // 5. Complete brutalist checkout flow & receive license receipt
    const proceedBtn = dialog!.querySelector('[data-proceed-checkout]') as HTMLButtonElement
    expect(proceedBtn).not.toBeNull()
    proceedBtn.click()
    await wrapper.vm.$nextTick()

    const nameInput = dialog!.querySelector('#checkout-name') as HTMLInputElement
    const emailInput = dialog!.querySelector('#checkout-email') as HTMLInputElement
    nameInput.value = 'Lin Noise'
    nameInput.dispatchEvent(new Event('input'))
    emailInput.value = 'lin@dorksense.example'
    emailInput.dispatchEvent(new Event('input'))
    await wrapper.vm.$nextTick()

    const form = dialog!.querySelector('#foundry-checkout-form') as HTMLFormElement
    form.dispatchEvent(new Event('submit', { cancelable: true }))
    await wrapper.vm.$nextTick()

    const receipt = dialog!.querySelector('[data-checkout-receipt]')
    expect(receipt).not.toBeNull()
    expect(receipt?.textContent).toContain('NTF-2026-')
    expect(receipt?.textContent).toContain('NOISE-VF-')
    expect(receipt?.textContent).toContain('Lin Noise')

    const closeBtn = dialog!.querySelector('[data-close-cart]') as HTMLButtonElement
    closeBtn.click()
    await wrapper.vm.$nextTick()
    expect(document.body.querySelector('[role="dialog"]')).toBeNull()

    wrapper.unmount()
  })
})
