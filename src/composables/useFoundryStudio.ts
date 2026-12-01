import { computed, onMounted, onUnmounted, ref } from 'vue'
import {
  FOUNDRY_FONTS,
  LICENSE_TIERS,
  POSTER_SPECIMENS,
  POSTER_THEMES,
  type CartFontItem,
  type FoundryFontId,
  type KineticMode,
  type LicenseTierId,
  type OrderReceipt,
  type PosterThemeId,
  type TextAlignMode,
} from '@/types/foundry'

function clamp(val: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, val))
}

function escapeXml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;')
}

function generateCode(prefix: string, seed: string): string {
  let acc = 2166136261
  const text = `${seed}-${Date.now().toString(36)}`
  for (let i = 0; i < text.length; i += 1) {
    acc ^= text.charCodeAt(i)
    acc = Math.imul(acc, 16777619)
  }
  const hex = (acc >>> 0).toString(16).toUpperCase().padStart(8, '0')
  return `${prefix}-${hex.slice(0, 4)}-${hex.slice(4, 8)}`
}

export function useFoundryStudio() {
  const defaultFont = FOUNDRY_FONTS[1]! // BRUTAL ARCHIVO VF (2-axis variable)
  const defaultSpecimen = POSTER_SPECIMENS[0]!

  const activeFontId = ref<FoundryFontId>(defaultFont.id)
  const activeThemeId = ref<PosterThemeId>('hotpink-acid')
  const kineticMode = ref<KineticMode>('static')
  const showPrintGrid = ref<boolean>(true)
  const showHalftone = ref<boolean>(false)
  const uppercase = ref<boolean>(false)
  const textAlign = ref<TextAlignMode>('left')

  // Live Poster Copy
  const posterText = ref<string>(defaultSpecimen.headline)
  const posterSubtext = ref<string>(defaultSpecimen.subtext)

  // Variable Font Axes
  const weight = ref<number>(defaultFont.defaultWeight)
  const width = ref<number>(defaultFont.defaultWidth)
  const slant = ref<number>(defaultFont.defaultSlant)
  const fontSize = ref<number>(104)
  const tracking = ref<number>(-0.03)
  const leading = ref<number>(0.92)

  // Kinetic motion phase (0..2π)
  const kineticPhase = ref<number>(0)
  let rafId: number | null = null
  let lastTs = 0

  // Glyph Inspector
  const inspectedGlyph = ref<string>('A')

  // Cart & Brutalist Checkout
  const activeCatalogLicense = ref<LicenseTierId>('indie')
  const cartItems = ref<CartFontItem[]>([])
  const cartOpen = ref<boolean>(false)
  const checkoutStep = ref<'cart' | 'checkout' | 'receipt'>('cart')
  const buyerName = ref<string>('')
  const buyerEmail = ref<string>('')
  const companyName = ref<string>('')
  const checkoutError = ref<string>('')
  const lastReceipt = ref<OrderReceipt | null>(null)
  const exportNotice = ref<string>('')

  const currentFont = computed(
    () => FOUNDRY_FONTS.find((f) => f.id === activeFontId.value) ?? FOUNDRY_FONTS[0]!,
  )

  const currentTheme = computed(
    () => POSTER_THEMES.find((t) => t.id === activeThemeId.value) ?? POSTER_THEMES[0]!,
  )

  const currentLicenseTier = computed(
    () => LICENSE_TIERS.find((t) => t.id === activeCatalogLicense.value) ?? LICENSE_TIERS[0]!,
  )

  // Effective animated axes when kinetic mode is active
  const effectiveWeight = computed(() => {
    const f = currentFont.value
    if (kineticMode.value === 'breathe') {
      const mid = (f.minWeight + f.maxWeight) / 2
      const amp = (f.maxWeight - f.minWeight) * 0.45
      return Math.round(clamp(mid + Math.sin(kineticPhase.value) * amp, f.minWeight, f.maxWeight))
    }
    return clamp(weight.value, f.minWeight, f.maxWeight)
  })

  const effectiveWidth = computed(() => {
    const f = currentFont.value
    if (kineticMode.value === 'stretch') {
      const mid = (f.minWidth + f.maxWidth) / 2
      const amp = (f.maxWidth - f.minWidth) * 0.42
      return Number(clamp(mid + Math.sin(kineticPhase.value * 1.25) * amp, f.minWidth, f.maxWidth).toFixed(1))
    }
    if (kineticMode.value === 'breathe') {
      return Number(clamp(width.value + Math.cos(kineticPhase.value) * 8, f.minWidth, f.maxWidth).toFixed(1))
    }
    return clamp(width.value, f.minWidth, f.maxWidth)
  })

  const effectiveSlant = computed(() => {
    if (kineticMode.value === 'wave') {
      return Number(clamp(-7 + Math.sin(kineticPhase.value * 1.4) * 7, -14, 0).toFixed(1))
    }
    return clamp(slant.value, -14, 0)
  })

  function selectFont(id: FoundryFontId) {
    const font = FOUNDRY_FONTS.find((f) => f.id === id)
    if (!font) return
    activeFontId.value = font.id
    weight.value = clamp(weight.value, font.minWeight, font.maxWeight)
    width.value = clamp(width.value, font.minWidth, font.maxWidth)
  }

  function applySpecimen(index: number) {
    const spec = POSTER_SPECIMENS[index]
    if (!spec) return
    posterText.value = spec.headline
    posterSubtext.value = spec.subtext
  }

  function randomizeClash() {
    const nextFont = FOUNDRY_FONTS[Math.floor(Math.random() * FOUNDRY_FONTS.length)]!
    const nextTheme = POSTER_THEMES[Math.floor(Math.random() * POSTER_THEMES.length)]!
    const nextSpec = POSTER_SPECIMENS[Math.floor(Math.random() * POSTER_SPECIMENS.length)]!
    activeFontId.value = nextFont.id
    activeThemeId.value = nextTheme.id
    posterText.value = nextSpec.headline
    posterSubtext.value = nextSpec.subtext
    weight.value = Math.round(
      nextFont.minWeight + Math.random() * (nextFont.maxWeight - nextFont.minWeight),
    )
    width.value = Math.round(
      nextFont.minWidth + Math.random() * (nextFont.maxWidth - nextFont.minWidth),
    )
    slant.value = -Math.round(Math.random() * 14)
    tracking.value = Number((-0.05 + Math.random() * 0.12).toFixed(2))
  }

  function resetAxes() {
    const f = currentFont.value
    weight.value = f.defaultWeight
    width.value = f.defaultWidth
    slant.value = f.defaultSlant
    fontSize.value = 104
    tracking.value = -0.03
    leading.value = 0.92
    kineticMode.value = 'static'
  }

  function appendGlyphToPoster(glyph: string) {
    inspectedGlyph.value = glyph
    if (posterText.value.length < 48) {
      posterText.value = `${posterText.value}${glyph}`
    }
  }

  // Pricing & Cart Helpers
  function calculatePrice(fontId: FoundryFontId, licenseId: LicenseTierId): number {
    const font = FOUNDRY_FONTS.find((f) => f.id === fontId)
    const tier = LICENSE_TIERS.find((t) => t.id === licenseId)
    if (!font || !tier) return 0
    return Math.round(font.basePrice * tier.multiplier)
  }

  function isInCart(fontId: FoundryFontId): boolean {
    return cartItems.value.some((item) => item.fontId === fontId)
  }

  function addToCart(fontId: FoundryFontId, licenseId?: LicenseTierId) {
    const tier = licenseId ?? activeCatalogLicense.value
    const existing = cartItems.value.find((item) => item.fontId === fontId)
    if (existing) {
      existing.licenseId = tier
    } else {
      cartItems.value = [...cartItems.value, { fontId, licenseId: tier }]
    }
    if (checkoutStep.value === 'receipt') {
      checkoutStep.value = 'cart'
    }
  }

  function removeFromCart(fontId: FoundryFontId) {
    cartItems.value = cartItems.value.filter((item) => item.fontId !== fontId)
  }

  function updateCartLicense(fontId: FoundryFontId, licenseId: LicenseTierId) {
    const target = cartItems.value.find((item) => item.fontId === fontId)
    if (target) target.licenseId = licenseId
  }

  function addFullFoundryBundle() {
    const tier = activeCatalogLicense.value
    cartItems.value = FOUNDRY_FONTS.map((f) => ({ fontId: f.id, licenseId: tier }))
    checkoutStep.value = 'cart'
    cartOpen.value = true
  }

  const detailedCartItems = computed(() =>
    cartItems.value.map((item) => {
      const font = FOUNDRY_FONTS.find((f) => f.id === item.fontId) ?? FOUNDRY_FONTS[0]!
      const tier = LICENSE_TIERS.find((t) => t.id === item.licenseId) ?? LICENSE_TIERS[0]!
      return {
        ...item,
        font,
        tier,
        price: calculatePrice(item.fontId, item.licenseId),
      }
    }),
  )

  const cartRawSubtotal = computed(() =>
    detailedCartItems.value.reduce((sum, item) => sum + item.price, 0),
  )

  const hasBundleDiscount = computed(() => cartItems.value.length >= 3)

  const bundleDiscountAmount = computed(() =>
    hasBundleDiscount.value ? Math.round(cartRawSubtotal.value * 0.2) : 0,
  )

  const cartTotal = computed(() => Math.max(0, cartRawSubtotal.value - bundleDiscountAmount.value))

  function openCart() {
    if (checkoutStep.value === 'receipt' && cartItems.value.length > 0) {
      checkoutStep.value = 'cart'
    }
    cartOpen.value = true
  }

  function proceedToCheckout() {
    if (cartItems.value.length === 0) return
    checkoutError.value = ''
    checkoutStep.value = 'checkout'
  }

  function submitCheckout() {
    const name = buyerName.value.trim()
    const email = buyerEmail.value.trim()
    if (!name || !email || !email.includes('@')) {
      checkoutError.value = '请填写有效的授权人姓名与电子邮箱以生成字库许可回执。'
      return
    }
    if (cartItems.value.length === 0) {
      checkoutError.value = '字库购物袋为空，请至少选择一款字体。'
      return
    }
    checkoutError.value = ''
    lastReceipt.value = {
      orderId: generateCode('NTF-2026', `${name}-${email}`),
      licenseKey: generateCode('NOISE-VF', `${email}-${cartTotal.value}`),
      buyerName: name,
      buyerEmail: email,
      companyName: companyName.value.trim() || 'INDEPENDENT STUDIO',
      issuedAt: new Date().toLocaleString('zh-CN', { hour12: false }),
      totalPaid: cartTotal.value,
      discountSaved: bundleDiscountAmount.value,
      items: detailedCartItems.value.map((d) => ({
        fontName: d.font.name,
        zhName: d.font.zhName,
        licenseName: `${d.tier.name} · ${d.tier.zhName}`,
        price: d.price,
      })),
    }
    cartItems.value = []
    checkoutStep.value = 'receipt'
  }

  function buildPosterSvg(): string {
    const theme = currentTheme.value
    const font = currentFont.value
    const lines = (uppercase.value ? posterText.value.toUpperCase() : posterText.value)
      .split('\n')
      .slice(0, 5)
    const size = Math.min(124, Math.max(48, fontSize.value))
    const lineStep = Math.round(size * leading.value)
    const startY = 230
    const anchor = textAlign.value === 'center' ? 'middle' : textAlign.value === 'right' ? 'end' : 'start'
    const textX = textAlign.value === 'center' ? 450 : textAlign.value === 'right' ? 830 : 70

    const textLines = lines
      .map(
        (line, idx) =>
          `<text x="${textX}" y="${startY + idx * lineStep}" text-anchor="${anchor}" fill="${theme.fg}" font-family="${escapeXml(font.fontFamily)}" font-size="${size}" font-weight="${effectiveWeight.value}" letter-spacing="${tracking.value}em" transform="skewX(${effectiveSlant.value})">${escapeXml(line)}</text>`,
      )
      .join('\n    ')

    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 900 620" width="900" height="620">
  <rect width="900" height="620" fill="${theme.bg}" />
  <rect x="20" y="20" width="860" height="580" fill="none" stroke="${theme.fg}" stroke-width="6" />
  <rect x="44" y="44" width="260" height="36" fill="${theme.badgeBg}" />
  <text x="58" y="68" fill="${theme.badgeText}" font-family="monospace" font-size="16" font-weight="800">${escapeXml(font.code)} // ${escapeXml(font.name)}</text>
  <g>
    ${textLines}
  </g>
  <rect x="44" y="534" width="812" height="44" fill="${theme.accent}" stroke="${theme.fg}" stroke-width="4" />
  <text x="62" y="562" fill="${theme.accentText}" font-family="monospace" font-size="15" font-weight="800">${escapeXml(posterSubtext.value)}  |  WGHT ${effectiveWeight.value} · WDTH ${effectiveWidth.value}% · SLNT ${effectiveSlant.value}°</text>
</svg>`
  }

  let exportTimer: ReturnType<typeof setTimeout> | null = null

  function exportPosterSvg() {
    const svg = buildPosterSvg()
    if (typeof window !== 'undefined' && typeof Blob !== 'undefined' && typeof URL !== 'undefined' && URL.createObjectURL) {
      try {
        const blob = new Blob([svg], { type: 'image/svg+xml;charset=utf-8' })
        const url = URL.createObjectURL(blob)
        const a = document.createElement('a')
        a.href = url
        a.download = `noise-type-poster-${currentFont.value.id}.svg`
        a.click()
        URL.revokeObjectURL(url)
      } catch {
        // Safe fallback in test environment
      }
    }
    exportNotice.value = `已导出 ${currentFont.value.name} 动态海报 SVG`
    if (exportTimer) clearTimeout(exportTimer)
    exportTimer = setTimeout(() => {
      exportNotice.value = ''
    }, 2400)
  }

  onMounted(() => {
    if (typeof window !== 'undefined' && typeof requestAnimationFrame !== 'undefined') {
      lastTs = performance.now()
      const loop = (ts: number) => {
        const dt = Math.min(0.05, Math.max(0.004, (ts - lastTs) / 1000))
        lastTs = ts
        if (kineticMode.value !== 'static') {
          kineticPhase.value = (kineticPhase.value + dt * 2.2) % (Math.PI * 2)
        }
        rafId = requestAnimationFrame(loop)
      }
      rafId = requestAnimationFrame(loop)
    }
  })

  onUnmounted(() => {
    if (rafId !== null) cancelAnimationFrame(rafId)
    if (exportTimer) clearTimeout(exportTimer)
  })

  return {
    activeFontId,
    activeThemeId,
    kineticMode,
    showPrintGrid,
    showHalftone,
    uppercase,
    textAlign,
    posterText,
    posterSubtext,
    weight,
    width,
    slant,
    fontSize,
    tracking,
    leading,
    effectiveWeight,
    effectiveWidth,
    effectiveSlant,
    inspectedGlyph,
    activeCatalogLicense,
    cartItems,
    cartOpen,
    checkoutStep,
    buyerName,
    buyerEmail,
    companyName,
    checkoutError,
    lastReceipt,
    exportNotice,
    currentFont,
    currentTheme,
    currentLicenseTier,
    detailedCartItems,
    cartRawSubtotal,
    hasBundleDiscount,
    bundleDiscountAmount,
    cartTotal,
    selectFont,
    applySpecimen,
    randomizeClash,
    resetAxes,
    appendGlyphToPoster,
    calculatePrice,
    isInCart,
    addToCart,
    removeFromCart,
    updateCartLicense,
    addFullFoundryBundle,
    openCart,
    proceedToCheckout,
    submitCheckout,
    exportPosterSvg,
  }
}
