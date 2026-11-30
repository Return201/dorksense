import { onMounted, onUnmounted, ref, type Ref } from 'vue'

/**
 * Tracks global normalized scroll progress (0..1) and scroll direction smoothly via rAF.
 */
export function useGlobalScroll() {
  const progress = ref(0)
  const scrollY = ref(0)
  let rafId: number | null = null

  const update = () => {
    rafId = null
    const top = window.scrollY || document.documentElement.scrollTop || 0
    const max = Math.max(
      1,
      document.documentElement.scrollHeight - document.documentElement.clientHeight,
    )
    scrollY.value = top
    progress.value = Math.min(1, Math.max(0, top / max))
  }

  const onScroll = () => {
    if (rafId === null) {
      rafId = window.requestAnimationFrame(update)
    }
  }

  onMounted(() => {
    update()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll, { passive: true })
  })

  onUnmounted(() => {
    window.removeEventListener('scroll', onScroll)
    window.removeEventListener('resize', onScroll)
    if (rafId !== null) window.cancelAnimationFrame(rafId)
  })

  return { progress, scrollY }
}

/**
 * Tracks a section's viewport traversal progress (0 when entering bottom -> 1 when leaving top)
 * for smooth scroll-scrubbed kinetic animations.
 */
export function useSectionScrollProgress(target: Ref<HTMLElement | null>) {
  const progress = ref(0.5)
  let rafId: number | null = null

  const compute = () => {
    rafId = null
    const el = target.value
    if (!el) return
    const rect = el.getBoundingClientRect()
    const vh = window.innerHeight || 1
    const total = vh + rect.height
    const raw = (vh - rect.top) / Math.max(1, total)
    progress.value = Math.min(1, Math.max(0, raw))
  }

  const schedule = () => {
    if (rafId === null) {
      rafId = window.requestAnimationFrame(compute)
    }
  }

  onMounted(() => {
    compute()
    window.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('resize', schedule, { passive: true })
  })

  onUnmounted(() => {
    window.removeEventListener('scroll', schedule)
    window.removeEventListener('resize', schedule)
    if (rafId !== null) window.cancelAnimationFrame(rafId)
  })

  return { progress }
}

/**
 * Observes elements marked with `.ds-reveal` inside a container (or document) and smoothly reveals them once visible.
 * Also watches for dynamically inserted `.ds-reveal` nodes so filtered or conditional lists never stay hidden.
 */
export function useScrollReveal(rootRef?: Ref<HTMLElement | null>) {
  let intersectionObserver: IntersectionObserver | null = null
  let mutationObserver: MutationObserver | null = null

  onMounted(() => {
    const scope: ParentNode = rootRef?.value ?? document
    const observeTarget = rootRef?.value ?? document.body

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches

    const revealImmediately = prefersReduced || typeof IntersectionObserver === 'undefined'

    const registerElement = (el: HTMLElement) => {
      if (el.classList.contains('is-visible')) return
      if (revealImmediately) {
        el.classList.add('is-visible')
      } else {
        intersectionObserver?.observe(el)
      }
    }

    if (!revealImmediately) {
      intersectionObserver = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add('is-visible')
              intersectionObserver?.unobserve(entry.target)
            }
          })
        },
        {
          threshold: 0.08,
          rootMargin: '0px 0px -32px 0px',
        },
      )
    }

    scope.querySelectorAll<HTMLElement>('.ds-reveal').forEach(registerElement)

    if (typeof MutationObserver !== 'undefined' && observeTarget) {
      mutationObserver = new MutationObserver((mutations) => {
        mutations.forEach((mutation) => {
          mutation.addedNodes.forEach((node) => {
            if (!(node instanceof HTMLElement)) return
            if (node.classList.contains('ds-reveal')) {
              registerElement(node)
            }
            node.querySelectorAll<HTMLElement>('.ds-reveal').forEach(registerElement)
          })
        })
      })
      mutationObserver.observe(observeTarget, { childList: true, subtree: true })
    }
  })

  onUnmounted(() => {
    intersectionObserver?.disconnect()
    intersectionObserver = null
    mutationObserver?.disconnect()
    mutationObserver = null
  })
}
