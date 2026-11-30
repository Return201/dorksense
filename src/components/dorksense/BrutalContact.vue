<script setup lang="ts">
import { reactive, ref } from 'vue'

const scopeOptions = [
  'BRAND IDENTITY',
  'NEO-BRUTAL WEB',
  'DESIGN SYSTEM',
  'INTERACTIVE TOY',
  'MOTION DIRECTION',
]

const budgetOptions = ['¥30K - 60K', '¥60K - 120K', '¥120K+', 'WEIRD COLLAB']

const form = reactive({
  name: '',
  email: '',
  scopes: ['NEO-BRUTAL WEB'] as string[],
  budget: '¥60K - 120K',
  brief: '',
})

const errorMsg = ref('')
const receipt = ref<{
  ticketId: string
  timestamp: string
  name: string
  email: string
  scopes: string[]
  budget: string
  brief: string
} | null>(null)

function toggleScope(scope: string) {
  const idx = form.scopes.indexOf(scope)
  if (idx >= 0) {
    if (form.scopes.length > 1) form.scopes.splice(idx, 1)
  } else {
    form.scopes.push(scope)
  }
}

function submitBrief() {
  if (!form.name.trim() || !form.email.trim()) {
    errorMsg.value = '请填写你的称呼和联系邮箱，以便我们签发回执单。'
    return
  }
  errorMsg.value = ''
  const code = Math.floor(1000 + Math.random() * 9000)
  receipt.value = {
    ticketId: `DS-2026-${code}`,
    timestamp: new Date().toLocaleTimeString('zh-CN', { hour12: false }),
    name: form.name.trim(),
    email: form.email.trim(),
    scopes: [...form.scopes],
    budget: form.budget,
    brief: form.brief.trim() || '准备一起打破平庸的网页界限。',
  }
}

function resetReceipt() {
  receipt.value = null
}
</script>

<template>
  <section id="contact" class="border-b-[3px] border-[#0B0B0D] bg-[#1B4DFF] py-16 text-[#F5F2E8] sm:py-24">
    <div class="mx-auto grid max-w-[1440px] gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:px-10">
      <!-- Left Pitch -->
      <div class="ds-reveal flex flex-col justify-between lg:col-span-5" data-reveal="left">
        <div>
          <span class="brutal-box-sm inline-block bg-[#D8FF00] px-3 py-1 font-mono text-xs font-extrabold tracking-widest text-[#0B0B0D]">
            04 // START A TRANSMISSION
          </span>
          <h2 class="mt-5 font-['Syne','Archivo_Black',sans-serif] text-4xl leading-[0.95] font-extrabold tracking-tight sm:text-6xl">
            GOT A WILD<br />BRIEF FOR US?
          </h2>
          <p class="mt-5 max-w-md text-base leading-relaxed font-medium text-[#F5F2E8]/90 sm:text-lg">
            无论你想重构产品官网、打造高辨识度设计系统，还是做一个让人忍不住发朋友圈的实验性互动页面，dorksense 随时待命。
          </p>
        </div>

        <div class="mt-8 space-y-3 border-t-[3px] border-[#F5F2E8]/30 pt-6 font-mono text-xs font-bold">
          <div class="flex items-center justify-between border-2 border-[#0B0B0D] bg-[#0B0B0D] px-4 py-3 text-[#D8FF00]">
            <span>DIRECT MAIL</span>
            <span>hello@dorksense.example</span>
          </div>
          <div class="flex items-center justify-between border-2 border-[#0B0B0D] bg-[#00F0A8] px-4 py-3 text-[#0B0B0D]">
            <span>AVG RESPONSE</span>
            <span>&lt; 24 HOURS // MON–FRI</span>
          </div>
        </div>
      </div>

      <!-- Right Interactive Commission Form / Receipt Ticket -->
      <div class="ds-reveal lg:col-span-7" data-reveal="right">
        <!-- Stamped Receipt State -->
        <div
          v-if="receipt"
          class="brutal-box-lg bg-[#F5F2E8] p-6 text-[#0B0B0D] sm:p-8"
        >
          <div class="flex flex-wrap items-center justify-between gap-3 border-b-[3px] border-dashed border-[#0B0B0D] pb-4">
            <div>
              <div class="font-mono text-xs font-extrabold text-[#FF3D00]">TRANSMISSION RECEIVED</div>
              <h3 class="mt-1 font-['Syne',sans-serif] text-2xl font-extrabold sm:text-3xl">
                RECEIPT #{{ receipt.ticketId }}
              </h3>
            </div>
            <span class="brutal-box-sm -rotate-3 bg-[#D8FF00] px-3 py-1 font-mono text-xs font-extrabold">
              ★ STAMPED {{ receipt.timestamp }}
            </span>
          </div>

          <dl class="mt-5 grid gap-3 font-mono text-xs sm:grid-cols-2 sm:text-sm">
            <div class="border-2 border-[#0B0B0D] bg-[#EDE8D5] p-3">
              <dt class="text-[10px] font-extrabold opacity-65">SENDER</dt>
              <dd class="mt-1 font-bold">{{ receipt.name }}</dd>
            </div>
            <div class="border-2 border-[#0B0B0D] bg-[#EDE8D5] p-3">
              <dt class="text-[10px] font-extrabold opacity-65">EMAIL</dt>
              <dd class="mt-1 font-bold">{{ receipt.email }}</dd>
            </div>
            <div class="border-2 border-[#0B0B0D] bg-[#EDE8D5] p-3">
              <dt class="text-[10px] font-extrabold opacity-65">BUDGET BLOCK</dt>
              <dd class="mt-1 font-bold text-[#1B4DFF]">{{ receipt.budget }}</dd>
            </div>
            <div class="border-2 border-[#0B0B0D] bg-[#EDE8D5] p-3">
              <dt class="text-[10px] font-extrabold opacity-65">SCOPES</dt>
              <dd class="mt-1 font-bold">{{ receipt.scopes.join(' · ') }}</dd>
            </div>
          </dl>

          <div class="mt-4 border-2 border-[#0B0B0D] bg-white p-4 font-mono text-xs leading-relaxed">
            <span class="font-extrabold">BRIEF // </span>{{ receipt.brief }}
          </div>

          <button
            type="button"
            class="brutal-btn mt-6 cursor-pointer bg-[#0B0B0D] px-5 py-3 font-mono text-xs font-extrabold tracking-wider text-[#D8FF00]"
            @click="resetReceipt"
          >
            ← 再发一份新委托 / NEW BRIEF
          </button>
        </div>

        <!-- Form State -->
        <form
          v-else
          class="brutal-box-lg bg-[#F5F2E8] p-6 text-[#0B0B0D] sm:p-8"
          novalidate
          @submit.prevent="submitBrief"
        >
          <div class="space-y-5">
            <!-- Scope Multi-Select Stamps -->
            <div>
              <span class="block font-mono text-xs font-extrabold tracking-wider uppercase">
                01. SELECT MISSION SCOPE // 选择合作范围
              </span>
              <div class="mt-2.5 flex flex-wrap gap-2">
                <button
                  v-for="scope in scopeOptions"
                  :key="scope"
                  type="button"
                  class="cursor-pointer border-[2.5px] border-[#0B0B0D] px-3 py-1.5 font-mono text-xs font-extrabold transition-all"
                  :class="
                    form.scopes.includes(scope)
                      ? 'bg-[#D8FF00] shadow-[3px_3px_0_#0B0B0D]'
                      : 'bg-white hover:bg-[#EDE8D5]'
                  "
                  @click="toggleScope(scope)"
                >
                  {{ form.scopes.includes(scope) ? '✓ ' : '+ ' }}{{ scope }}
                </button>
              </div>
            </div>

            <!-- Budget Selector -->
            <div>
              <span class="block font-mono text-xs font-extrabold tracking-wider uppercase">
                02. BUDGET RANGE // 预算区间
              </span>
              <div class="mt-2.5 grid grid-cols-2 gap-2 sm:grid-cols-4">
                <button
                  v-for="b in budgetOptions"
                  :key="b"
                  type="button"
                  class="cursor-pointer border-[2.5px] border-[#0B0B0D] py-2 font-mono text-xs font-extrabold"
                  :class="
                    form.budget === b
                      ? 'bg-[#0B0B0D] text-[#00F0A8]'
                      : 'bg-white text-[#0B0B0D] hover:bg-[#FFE100]'
                  "
                  @click="form.budget = b"
                >
                  {{ b }}
                </button>
              </div>
            </div>

            <!-- Name & Email -->
            <div class="grid gap-4 sm:grid-cols-2">
              <div>
                <label for="contact-name" class="block font-mono text-xs font-extrabold uppercase">
                  03. YOUR NAME // 你的称呼 *
                </label>
                <input
                  id="contact-name"
                  v-model="form.name"
                  type="text"
                  placeholder="例如：Alex / 星云团队"
                  class="mt-1.5 w-full border-[3px] border-[#0B0B0D] bg-white px-3.5 py-2.5 text-sm font-semibold focus:bg-[#D8FF00] focus:outline-none"
                />
              </div>

              <div>
                <label for="contact-email" class="block font-mono text-xs font-extrabold uppercase">
                  04. EMAIL // 联系邮箱 *
                </label>
                <input
                  id="contact-email"
                  v-model="form.email"
                  type="email"
                  placeholder="you@studio.example"
                  class="mt-1.5 w-full border-[3px] border-[#0B0B0D] bg-white px-3.5 py-2.5 text-sm font-semibold focus:bg-[#D8FF00] focus:outline-none"
                />
              </div>
            </div>

            <!-- Project Brief -->
            <div>
              <label for="contact-brief" class="block font-mono text-xs font-extrabold uppercase">
                05. TELL US SOMETHING BOLD // 聊聊你的想法
              </label>
              <textarea
                id="contact-brief"
                v-model="form.brief"
                rows="3"
                placeholder="想要什么风格、上线时间、或者最想打破的行业常规..."
                class="mt-1.5 w-full border-[3px] border-[#0B0B0D] bg-white px-3.5 py-2.5 text-sm font-semibold focus:bg-[#00F0A8]/35 focus:outline-none"
              />
            </div>

            <p
              v-if="errorMsg"
              role="alert"
              class="border-2 border-[#0B0B0D] bg-[#FF3D00] px-3 py-2 font-mono text-xs font-extrabold text-[#F5F2E8]"
            >
              ! {{ errorMsg }}
            </p>

            <button
              type="submit"
              class="brutal-btn w-full cursor-pointer bg-[#FF3D00] py-4 font-mono text-sm font-extrabold tracking-widest text-[#F5F2E8] sm:text-base"
            >
              STAMP &amp; TRANSMIT BRIEF // 签发创意委托 ↗
            </button>
          </div>
        </form>
      </div>
    </div>
  </section>
</template>
