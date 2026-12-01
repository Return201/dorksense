<script setup lang="ts">
import { computed } from 'vue'
import { RouterLink } from 'vue-router'
import { useFoundryStudio } from '@/composables/useFoundryStudio'
import FoundryCartDrawer from '@/components/foundry/FoundryCartDrawer.vue'
import FoundryCatalogGrid from '@/components/foundry/FoundryCatalogGrid.vue'
import FoundryGlyphMatrix from '@/components/foundry/FoundryGlyphMatrix.vue'
import FoundryNavbar from '@/components/foundry/FoundryNavbar.vue'
import FoundryPosterStage from '@/components/foundry/FoundryPosterStage.vue'

defineOptions({ name: 'TypeFoundryView' })

const {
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
} = useFoundryStudio()

const activeFontPrice = computed(() =>
  calculatePrice(activeFontId.value, activeCatalogLicense.value),
)
</script>

<template>
  <div id="foundry-top" class="min-h-screen bg-[#F5F2E8] bg-grid-paper text-[#0B0B0D]">
    <a
      href="#foundry-stage"
      class="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[200] focus:border-[3px] focus:border-[#0B0B0D] focus:bg-[#D8FF00] focus:px-4 focus:py-2 focus:font-mono focus:text-xs focus:font-extrabold focus:text-[#0B0B0D]"
    >
      跳至可变字体动态海报试打台
    </a>

    <FoundryNavbar
      :cart-count="cartItems.length"
      :cart-total="cartTotal"
      :show-print-grid="showPrintGrid"
      @toggle-grid="showPrintGrid = !showPrintGrid"
      @randomize-clash="randomizeClash"
      @open-cart="openCart"
    />

    <main>
      <FoundryPosterStage
        :current-font="currentFont"
        :current-theme="currentTheme"
        :kinetic-mode="kineticMode"
        :show-print-grid="showPrintGrid"
        :show-halftone="showHalftone"
        :uppercase="uppercase"
        :text-align="textAlign"
        :poster-text="posterText"
        :poster-subtext="posterSubtext"
        :weight="weight"
        :width="width"
        :slant="slant"
        :font-size="fontSize"
        :tracking="tracking"
        :leading="leading"
        :effective-weight="effectiveWeight"
        :effective-width="effectiveWidth"
        :effective-slant="effectiveSlant"
        :active-price="activeFontPrice"
        :in-cart="isInCart(activeFontId)"
        :export-notice="exportNotice"
        @select-font="selectFont"
        @update:theme-id="(id) => (activeThemeId = id)"
        @update:kinetic-mode="(m) => (kineticMode = m)"
        @update:poster-text="(v) => (posterText = v)"
        @update:poster-subtext="(v) => (posterSubtext = v)"
        @update:weight="(v) => (weight = v)"
        @update:width="(v) => (width = v)"
        @update:slant="(v) => (slant = v)"
        @update:font-size="(v) => (fontSize = v)"
        @update:tracking="(v) => (tracking = v)"
        @update:leading="(v) => (leading = v)"
        @update:text-align="(v) => (textAlign = v)"
        @toggle-uppercase="uppercase = !uppercase"
        @toggle-halftone="showHalftone = !showHalftone"
        @toggle-grid="showPrintGrid = !showPrintGrid"
        @apply-specimen="applySpecimen"
        @reset-axes="resetAxes"
        @add-active-to-cart="addToCart(activeFontId)"
        @open-cart="openCart"
        @export-svg="exportPosterSvg"
      />

      <FoundryCatalogGrid
        :active-font-id="activeFontId"
        :active-license-id="activeCatalogLicense"
        :is-in-cart="isInCart"
        :calculate-price="calculatePrice"
        @update:active-license-id="(t) => (activeCatalogLicense = t)"
        @select-font-for-stage="selectFont"
        @add-to-cart="(id) => addToCart(id)"
        @remove-from-cart="removeFromCart"
        @add-bundle="addFullFoundryBundle"
      />

      <FoundryGlyphMatrix
        :current-font="currentFont"
        :current-theme="currentTheme"
        :inspected-glyph="inspectedGlyph"
        :effective-weight="effectiveWeight"
        :effective-width="effectiveWidth"
        :effective-slant="effectiveSlant"
        @update:inspected-glyph="(g) => (inspectedGlyph = g)"
        @append-glyph="appendGlyphToPoster"
      />
    </main>

    <footer class="border-t-[3px] border-[#0B0B0D] bg-[#FF3D8B] py-7 text-[#0B0B0D]">
      <div
        class="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-4 px-4 font-mono text-xs font-extrabold sm:px-6 lg:px-10"
      >
        <div>DORKSENSE // EXP-04 · NOISE TYPE FOUNDRY 可变字体动态海报商店</div>
        <div class="flex flex-wrap items-center gap-3">
          <a href="#foundry-top" class="underline underline-offset-4">返回顶部 ↑</a>
          <RouterLink
            to="/"
            class="brutal-btn bg-[#0B0B0D] px-3.5 py-1.5 text-[#D8FF00]"
          >
            ← 返回 DORKSENSE 主页
          </RouterLink>
        </div>
      </div>
    </footer>

    <FoundryCartDrawer
      :open="cartOpen"
      :step="checkoutStep"
      :items="detailedCartItems"
      :raw-subtotal="cartRawSubtotal"
      :has-bundle-discount="hasBundleDiscount"
      :bundle-discount-amount="bundleDiscountAmount"
      :total="cartTotal"
      :buyer-name="buyerName"
      :buyer-email="buyerEmail"
      :company-name="companyName"
      :checkout-error="checkoutError"
      :receipt="lastReceipt"
      @close="cartOpen = false"
      @update:step="(s) => (checkoutStep = s)"
      @remove-item="removeFromCart"
      @update-license="({ fontId, licenseId }) => updateCartLicense(fontId, licenseId)"
      @add-bundle="addFullFoundryBundle"
      @proceed-checkout="proceedToCheckout"
      @update:buyer-name="(v) => (buyerName = v)"
      @update:buyer-email="(v) => (buyerEmail = v)"
      @update:company-name="(v) => (companyName = v)"
      @submit-checkout="submitCheckout"
    />
  </div>
</template>
