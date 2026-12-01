<script setup lang="ts">
import { onMounted, onUnmounted, ref } from 'vue'
import {
  LICENSE_TIERS,
  type FoundryFont,
  type FoundryFontId,
  type LicenseTier,
  type LicenseTierId,
  type OrderReceipt,
} from '@/types/foundry'

interface DetailedCartRow {
  fontId: FoundryFontId
  licenseId: LicenseTierId
  font: FoundryFont
  tier: LicenseTier
  price: number
}

const props = defineProps<{
  open: boolean
  step: 'cart' | 'checkout' | 'receipt'
  items: DetailedCartRow[]
  rawSubtotal: number
  hasBundleDiscount: boolean
  bundleDiscountAmount: number
  total: number
  buyerName: string
  buyerEmail: string
  companyName: string
  checkoutError: string
  receipt: OrderReceipt | null
}>()

const emit = defineEmits<{
  close: []
  'update:step': [step: 'cart' | 'checkout' | 'receipt']
  removeItem: [fontId: FoundryFontId]
  updateLicense: [payload: { fontId: FoundryFontId; licenseId: LicenseTierId }]
  addBundle: []
  proceedCheckout: []
  'update:buyerName': [val: string]
  'update:buyerEmail': [val: string]
  'update:companyName': [val: string]
  submitCheckout: []
}>()

const copiedKey = ref(false)
let copyTimer: ReturnType<typeof setTimeout> | null = null

async function copyLicenseKey() {
  if (!props.receipt) return
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(props.receipt.licenseKey)
    }
    copiedKey.value = true
    if (copyTimer) clearTimeout(copyTimer)
    copyTimer = setTimeout(() => {
      copiedKey.value = false
    }, 1800)
  } catch {
    copiedKey.value = false
  }
}

function onKeyDown(e: KeyboardEvent) {
  if (e.key === 'Escape' && props.open) {
    emit('close')
  }
}

onMounted(() => window.addEventListener('keydown', onKeyDown))
onUnmounted(() => {
  window.removeEventListener('keydown', onKeyDown)
  if (copyTimer) clearTimeout(copyTimer)
})
</script>

<template>
  <Teleport to="body">
    <div
      v-if="open"
      class="fixed inset-0 z-[130] flex justify-end bg-[#0B0B0D]/75 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label="NOISE TYPE FOUNDRY 粗野极速结账抽屉"
      @click.self="emit('close')"
    >
      <div class="flex h-full w-full max-w-lg flex-col border-l-[4px] border-[#0B0B0D] bg-[#F5F2E8] text-[#0B0B0D]">
        <!-- Drawer Top Header -->
        <div class="flex items-center justify-between border-b-[3px] border-[#0B0B0D] bg-[#FF3D8B] px-5 py-3.5">
          <div>
            <div class="font-mono text-[10px] font-extrabold tracking-widest text-[#0B0B0D]">
              NOISE TYPE FOUNDRY // CHECKOUT
            </div>
            <h3 class="font-['Syne',sans-serif] text-xl font-extrabold text-[#0B0B0D]">
              {{
                step === 'cart'
                  ? `字库购物袋 (${items.length})`
                  : step === 'checkout'
                    ? '填写商业授权信息'
                    : '商业字库授权回执单'
              }}
            </h3>
          </div>

          <button
            type="button"
            data-close-cart
            class="brutal-btn cursor-pointer bg-[#0B0B0D] px-3 py-1 font-mono text-xs font-extrabold text-[#D8FF00]"
            @click="emit('close')"
          >
            关闭 [ESC]
          </button>
        </div>

        <!-- Drawer Scrollable Body -->
        <div class="flex-1 overflow-y-auto p-5">
          <!-- STEP 1: CART -->
          <template v-if="step === 'cart'">
            <div v-if="items.length === 0" class="brutal-box bg-[#EDE8D5] p-6 text-center">
              <div class="font-['Syne',sans-serif] text-2xl font-extrabold">字库袋空空如也</div>
              <p class="mt-2 font-mono text-xs font-bold text-[#0B0B0D]/75">
                先在海报试打台或货架挑选字体，或一键打包全部 4 款享受 8 折优惠。
              </p>
              <button
                type="button"
                class="brutal-btn mt-4 cursor-pointer bg-[#D8FF00] px-4 py-2.5 font-mono text-xs font-extrabold text-[#0B0B0D]"
                @click="emit('addBundle')"
              >
                一键加入全套 4 款 (-20%) →
              </button>
            </div>

            <div v-else class="space-y-4">
              <div
                v-for="item in items"
                :key="item.fontId"
                :data-cart-row="item.fontId"
                class="brutal-box bg-[#EDE8D5] p-4"
              >
                <div class="flex items-start justify-between gap-3">
                  <div>
                    <div class="font-mono text-[10px] font-extrabold text-[#FF3D00]">
                      {{ item.font.code }} · {{ item.font.classification }}
                    </div>
                    <div class="font-['Syne',sans-serif] text-lg font-extrabold">
                      {{ item.font.name }}
                    </div>
                    <div class="font-mono text-xs font-bold opacity-75">{{ item.font.zhName }}</div>
                  </div>

                  <div class="text-right">
                    <div class="font-['Syne',sans-serif] text-xl font-extrabold tabular-nums">
                      ¥{{ item.price }}
                    </div>
                    <button
                      type="button"
                      class="mt-1 cursor-pointer font-mono text-[10px] font-extrabold text-[#FF3D00] underline underline-offset-2"
                      @click="emit('removeItem', item.fontId)"
                    >
                      移除
                    </button>
                  </div>
                </div>

                <!-- Per-item License Switcher -->
                <div class="mt-3 flex flex-wrap gap-1.5 border-t-2 border-[#0B0B0D]/20 pt-3">
                  <button
                    v-for="tier in LICENSE_TIERS"
                    :key="tier.id"
                    type="button"
                    class="cursor-pointer border-2 border-[#0B0B0D] px-2 py-1 font-mono text-[10px] font-extrabold"
                    :class="
                      item.licenseId === tier.id
                        ? 'bg-[#0B0B0D] text-[#D8FF00]'
                        : 'bg-[#F5F2E8] text-[#0B0B0D]'
                    "
                    @click="emit('updateLicense', { fontId: item.fontId, licenseId: tier.id })"
                  >
                    {{ tier.zhName }}
                  </button>
                </div>
              </div>

              <!-- Bundle Discount Hint -->
              <div
                class="border-[2.5px] border-[#0B0B0D] px-4 py-2.5 font-mono text-xs font-extrabold"
                :class="hasBundleDiscount ? 'bg-[#00F0A8] text-[#0B0B0D]' : 'bg-[#FFE100] text-[#0B0B0D]'"
              >
                <span v-if="hasBundleDiscount">
                  ✓ 已解锁 3+ 款组合 8 折，立省 ¥{{ bundleDiscountAmount }}！
                </span>
                <span v-else>
                  提示：再选 {{ 3 - items.length }} 款字体即可自动解锁全单 8 折优惠。
                </span>
              </div>
            </div>
          </template>

          <!-- STEP 2: CHECKOUT FORM -->
          <template v-else-if="step === 'checkout'">
            <form id="foundry-checkout-form" class="space-y-4" @submit.prevent="emit('submitCheckout')">
              <div class="border-[2.5px] border-[#0B0B0D] bg-[#D8FF00] px-4 py-3 font-mono text-xs font-extrabold">
                包含格式：Variable TTF + WOFF2 + OTF + 商业 PDF 授权证书
              </div>

              <div>
                <label for="checkout-name" class="block font-mono text-xs font-extrabold">
                  授权人姓名 / LICENSEE NAME *
                </label>
                <input
                  id="checkout-name"
                  :value="buyerName"
                  type="text"
                  placeholder="例如：林噪点 / Alex Noise"
                  class="mt-1.5 w-full border-[3px] border-[#0B0B0D] bg-[#F5F2E8] px-3.5 py-2.5 font-mono text-sm font-bold outline-none focus:bg-[#D8FF00]/25"
                  @input="emit('update:buyerName', ($event.target as HTMLInputElement).value)"
                />
              </div>

              <div>
                <label for="checkout-email" class="block font-mono text-xs font-extrabold">
                  接收字库邮箱 / DELIVERY EMAIL *
                </label>
                <input
                  id="checkout-email"
                  :value="buyerEmail"
                  type="email"
                  placeholder="studio@dorksense.example"
                  class="mt-1.5 w-full border-[3px] border-[#0B0B0D] bg-[#F5F2E8] px-3.5 py-2.5 font-mono text-sm font-bold outline-none focus:bg-[#D8FF00]/25"
                  @input="emit('update:buyerEmail', ($event.target as HTMLInputElement).value)"
                />
              </div>

              <div>
                <label for="checkout-company" class="block font-mono text-xs font-extrabold">
                  工作室 / 品牌抬头（选填）
                </label>
                <input
                  id="checkout-company"
                  :value="companyName"
                  type="text"
                  placeholder="DORKSENSE DESIGN LAB"
                  class="mt-1.5 w-full border-[3px] border-[#0B0B0D] bg-[#F5F2E8] px-3.5 py-2.5 font-mono text-sm font-bold outline-none focus:bg-[#D8FF00]/25"
                  @input="emit('update:companyName', ($event.target as HTMLInputElement).value)"
                />
              </div>

              <div
                v-if="checkoutError"
                role="alert"
                class="border-[3px] border-[#0B0B0D] bg-[#FF3D00] px-3.5 py-2.5 font-mono text-xs font-extrabold text-[#F5F2E8]"
              >
                {{ checkoutError }}
              </div>
            </form>
          </template>

          <!-- STEP 3: RECEIPT -->
          <template v-else-if="step === 'receipt' && receipt">
            <div data-checkout-receipt class="brutal-box bg-[#0B0B0D] p-5 text-[#F5F2E8]">
              <div class="flex items-center justify-between border-b-2 border-[#D8FF00] pb-3">
                <span class="font-mono text-xs font-extrabold text-[#D8FF00]">
                  LICENSE ISSUED // 商业授权已生效
                </span>
                <span class="bg-[#00F0A8] px-2 py-0.5 font-mono text-[10px] font-extrabold text-[#0B0B0D]">
                  PAID
                </span>
              </div>

              <div class="mt-4 space-y-2 font-mono text-xs">
                <div class="flex justify-between gap-2">
                  <span class="opacity-70">ORDER ID</span>
                  <span class="font-extrabold text-[#D8FF00]">{{ receipt.orderId }}</span>
                </div>
                <div class="flex justify-between gap-2">
                  <span class="opacity-70">LICENSEE</span>
                  <span class="font-extrabold">{{ receipt.buyerName }} · {{ receipt.companyName }}</span>
                </div>
                <div class="flex justify-between gap-2">
                  <span class="opacity-70">DELIVERY</span>
                  <span class="font-extrabold">{{ receipt.buyerEmail }}</span>
                </div>
              </div>

              <div class="mt-4 border-2 border-[#D8FF00] bg-[#141418] p-3">
                <div class="font-mono text-[10px] font-bold text-[#00F0A8]">LICENSE KEY</div>
                <div class="mt-1 flex items-center justify-between gap-2">
                  <code class="font-mono text-sm font-extrabold text-[#D8FF00]">
                    {{ receipt.licenseKey }}
                  </code>
                  <button
                    type="button"
                    class="cursor-pointer border-2 border-[#D8FF00] bg-[#D8FF00] px-2.5 py-1 font-mono text-[10px] font-extrabold text-[#0B0B0D]"
                    @click="copyLicenseKey"
                  >
                    {{ copiedKey ? '✓ 已复制' : '复制密钥' }}
                  </button>
                </div>
              </div>

              <div class="mt-4 space-y-2 border-t-2 border-[#F5F2E8]/20 pt-3 font-mono text-xs">
                <div
                  v-for="row in receipt.items"
                  :key="row.fontName"
                  class="flex items-center justify-between gap-2"
                >
                  <span>{{ row.fontName }} ({{ row.licenseName }})</span>
                  <span class="font-extrabold tabular-nums">¥{{ row.price }}</span>
                </div>
                <div class="flex items-center justify-between border-t border-[#F5F2E8]/20 pt-2 text-sm font-extrabold text-[#D8FF00]">
                  <span>实付总额</span>
                  <span class="tabular-nums">¥{{ receipt.totalPaid }}</span>
                </div>
              </div>
            </div>
          </template>
        </div>

        <!-- Drawer Sticky Footer -->
        <div class="border-t-[3px] border-[#0B0B0D] bg-[#EDE8D5] p-5">
          <template v-if="step === 'cart'">
            <div class="mb-3 space-y-1 font-mono text-xs font-bold">
              <div class="flex justify-between">
                <span>原价小计</span>
                <span class="tabular-nums">¥{{ rawSubtotal }}</span>
              </div>
              <div v-if="hasBundleDiscount" class="flex justify-between text-[#FF3D00]">
                <span>多款组合 8 折</span>
                <span class="tabular-nums">-¥{{ bundleDiscountAmount }}</span>
              </div>
              <div class="flex justify-between border-t-2 border-[#0B0B0D] pt-2 text-base font-extrabold">
                <span>应付总额</span>
                <span class="tabular-nums">¥{{ total }}</span>
              </div>
            </div>

            <button
              type="button"
              data-proceed-checkout
              class="brutal-btn w-full cursor-pointer bg-[#0B0B0D] py-3 font-mono text-xs font-extrabold tracking-widest text-[#D8FF00] disabled:cursor-not-allowed disabled:opacity-40"
              :disabled="items.length === 0"
              @click="emit('proceedCheckout')"
            >
              前往极速商业授权结账 →
            </button>
          </template>

          <template v-else-if="step === 'checkout'">
            <div class="flex items-center gap-3">
              <button
                type="button"
                class="brutal-btn cursor-pointer bg-[#F5F2E8] px-4 py-3 font-mono text-xs font-extrabold text-[#0B0B0D]"
                @click="emit('update:step', 'cart')"
              >
                ← 返回
              </button>
              <button
                type="submit"
                form="foundry-checkout-form"
                data-submit-checkout
                class="brutal-btn flex-1 cursor-pointer bg-[#D8FF00] py-3 font-mono text-xs font-extrabold tracking-wider text-[#0B0B0D] tabular-nums"
              >
                确认支付 ¥{{ total }} 并生成许可 →
              </button>
            </div>
          </template>

          <template v-else>
            <button
              type="button"
              class="brutal-btn w-full cursor-pointer bg-[#D8FF00] py-3 font-mono text-xs font-extrabold tracking-wider text-[#0B0B0D]"
              @click="emit('close')"
            >
              返回海报试打台继续创作 ↗
            </button>
          </template>
        </div>
      </div>
    </div>
  </Teleport>
</template>
