import { describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import { createMemoryHistory, createRouter } from 'vue-router'
import KineticSynthView from '../KineticSynthView.vue'

async function createTestRouter() {
  const router = createRouter({
    history: createMemoryHistory(),
    routes: [
      { path: '/', component: { template: '<div>home</div>' } },
      { path: '/synth', component: KineticSynthView },
    ],
  })
  await router.push('/synth')
  await router.isReady()
  return router
}

describe('KineticSynthView', () => {
  it('supports oscillator/preset controls, spring knobs, pad triggers, sequencer, physics bounce stage, and patch modal', async () => {
    const router = await createTestRouter()
    const wrapper = mount(KineticSynthView, {
      global: { plugins: [router] },
      attachTo: document.body,
    })

    expect(wrapper.text()).toContain('KINETIC SYNTH 09')
    expect(wrapper.text()).toContain('浏览器音乐合成器玩具')
    expect(wrapper.text()).toContain('CRT SCOPE')

    // 1. Switch preset to RAW LEAD
    const rawLeadBtn = wrapper.findAll('header button').find((b) => b.text().includes('RAW LEAD'))
    expect(rawLeadBtn).toBeDefined()
    await rawLeadBtn!.trigger('click')
    expect(wrapper.get('[data-synth-feedback]').text()).toContain('RAW LEAD')

    // 2. Switch oscillator waveform to triangle and verify fixed-size feedback box + mute stability
    await wrapper.get('[data-waveform-btn="triangle"]').trigger('click')
    const feedbackEl = wrapper.get('[data-synth-feedback]')
    expect(feedbackEl.text()).toContain('TRIANGLE')
    expect(feedbackEl.classes()).toContain('shrink-0')
    expect(feedbackEl.classes()).toContain('lg:w-[400px]')

    await wrapper.get('[data-synth-mute]').trigger('click')
    expect(feedbackEl.text()).toContain('静音模式已开启')
    await wrapper.get('[data-synth-mute]').trigger('click')
    expect(feedbackEl.text()).toContain('主输出已恢复')

    // 3. Adjust CUTOFF knob via keyboard arrows
    const cutoffKnob = wrapper.get('[data-synth-knob="cutoff"]')
    const prevCutoff = Number(cutoffKnob.attributes('aria-valuenow'))
    await cutoffKnob.trigger('keydown', { key: 'ArrowUp' })
    expect(Number(cutoffKnob.attributes('aria-valuenow'))).toBeGreaterThan(prevCutoff)

    // 4. Trigger mechanical pads and verify octave shift + keyboard trigger
    expect(wrapper.get('[data-synth-pad="0"]').text()).toContain('C3')
    await wrapper.get('[data-synth-pad="0"]').trigger('click')
    expect(wrapper.text()).toContain('1 HITS')

    await wrapper.get('[data-octave-up]').trigger('click')
    expect(wrapper.get('[data-synth-pad="0"]').text()).toContain('C4')

    window.dispatchEvent(new KeyboardEvent('keydown', { key: 'a' }))
    await wrapper.vm.$nextTick()
    expect(wrapper.text()).toContain('2 HITS')

    // 5. Switch oscilloscope modes
    await wrapper.get('[data-scope-mode="spectrum"]').trigger('click')
    expect(wrapper.get('[data-scope-mode="spectrum"]').attributes('aria-pressed')).toBe('true')
    await wrapper.get('[data-scope-mode="lissajous"]').trigger('click')
    expect(wrapper.get('[data-scope-mode="lissajous"]').attributes('aria-pressed')).toBe('true')

    // 6. Start and stop the 8-step sequencer
    const seqBtn = wrapper.get('[data-seq-play]')
    await seqBtn.trigger('click')
    expect(seqBtn.text()).toContain('STOP SEQ')
    await seqBtn.trigger('click')
    expect(seqBtn.text()).toContain('RUN 8-STEP')

    // 7. Interact with the 2D physics bounce chamber
    expect(wrapper.findAll('[data-physics-puck]')).toHaveLength(2)
    await wrapper.get('[data-physics-stage]').trigger('click', { clientX: 120, clientY: 120 })
    expect(wrapper.findAll('[data-physics-puck]')).toHaveLength(3)

    await wrapper.get('[data-physics-gravity]').trigger('click')
    expect(wrapper.get('[data-physics-gravity]').text()).toContain('0G')

    await wrapper.get('[data-physics-clear]').trigger('click')
    expect(wrapper.findAll('[data-physics-puck]')).toHaveLength(0)

    await wrapper.get('[data-physics-shake]').trigger('click')
    expect(wrapper.findAll('[data-physics-puck]')).toHaveLength(2)

    // 8. Open and close Patch JSON Modal
    await wrapper.get('[data-open-patch-modal]').trigger('click')
    const dialog = document.body.querySelector('[role="dialog"]')
    expect(dialog).not.toBeNull()
    expect(dialog?.textContent).toContain('PATCH SHEET // KINETIC SYNTH 09')

    const closeBtn = Array.from(dialog!.querySelectorAll('button')).find((b) =>
      b.textContent?.includes('关闭'),
    )
    expect(closeBtn).toBeDefined()
    closeBtn!.click()
    await wrapper.vm.$nextTick()
    expect(document.body.querySelector('[role="dialog"]')).toBeNull()

    wrapper.unmount()
  })
})
