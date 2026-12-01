import { describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import { createMemoryHistory, createRouter } from 'vue-router'
import DorksenseHome from '../DorksenseHome.vue'

async function createTestRouter() {
  const router = createRouter({
    history: createMemoryHistory(),
    routes: [
      { path: '/', component: DorksenseHome },
      { path: '/circuit', component: { template: '<div>circuit</div>' } },
      { path: '/synth', component: { template: '<div>synth</div>' } },
      { path: '/mono-os', component: { template: '<div>mono-os</div>' } },
      { path: '/ticket', component: { template: '<div>ticket</div>' } },
      { path: '/foundry', component: { template: '<div>foundry</div>' } },
    ],
  })
  await router.push('/')
  await router.isReady()
  return router
}

describe('DorksenseHome', () => {
  it('renders the dorksense brand, sections, filtering, and interactive playground', async () => {
    const router = await createTestRouter()
    const wrapper = mount(DorksenseHome, {
      global: { plugins: [router] },
    })

    expect(wrapper.text()).toContain('dork')
    expect(wrapper.text()).toContain('sense')
    expect(wrapper.text()).toContain('THE DORKSENSE MANIFESTO')
    expect(wrapper.text()).toContain('SELECTED LAB WORKS')
    expect(wrapper.text()).toContain('BUILD YOUR OWN')
    expect(wrapper.text()).toContain('CIRCUIT')

    // Verify Playground reactivity
    const input = wrapper.get('#ds-headline-input')
    await input.setValue('PURE CHAOS')
    expect(wrapper.text()).toContain('PURE CHAOS')

    // Verify Experiment Vault category filtering & restoring ALL works
    const filterButtons = wrapper.findAll('#vault [role="group"] button')
    const interactionBtn = filterButtons.find((btn) => btn.text().includes('INTERACTION'))
    const allBtn = filterButtons.find((btn) => btn.text().includes('ALL'))
    expect(interactionBtn).toBeDefined()
    expect(allBtn).toBeDefined()

    await interactionBtn!.trigger('click')
    expect(wrapper.findAll('#vault article')).toHaveLength(1)
    expect(wrapper.get('#vault article').text()).toContain('HYPER-TICKET ENGINE')
    const ticketLink = wrapper.get('#vault article a[href="/ticket"]')
    expect(ticketLink.attributes('href')).toBe('/ticket')

    await allBtn!.trigger('click')
    const restoredCards = wrapper.findAll('#vault article')
    expect(restoredCards).toHaveLength(4)
    const synthLink = wrapper.get('#vault article a[href="/synth"]')
    expect(synthLink.attributes('href')).toBe('/synth')
    const monoOsLink = wrapper.get('#vault article a[href="/mono-os"]')
    expect(monoOsLink.attributes('href')).toBe('/mono-os')
    const foundryLink = wrapper.get('#vault article a[href="/foundry"]')
    expect(foundryLink.attributes('href')).toBe('/foundry')
    restoredCards.forEach((card) => {
      expect(card.classes()).not.toContain('ds-reveal')
    })

    // Verify Contact brief receipt generation
    await wrapper.get('#contact-name').setValue('Alex')
    await wrapper.get('#contact-email').setValue('alex@dorksense.example')
    await wrapper.get('#contact form').trigger('submit')
    expect(wrapper.text()).toContain('RECEIPT #DS-2026-')
  })
})
