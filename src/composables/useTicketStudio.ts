import { computed, ref } from 'vue'
import {
  FESTIVAL_STAGES,
  PAPER_STOCKS,
  STAMP_DEFINITIONS,
  type PaperStockId,
  type PlacedStamp,
  type StageId,
  type StampTypeId,
  type TornStubRecord,
} from '@/types/ticket'

const MAX_STAMPS = 8

function padSerial(num: number): string {
  return String(num).padStart(4, '0')
}

function makeHash(serial: string, holder: string): string {
  const seed = `${serial}-${holder}-${Date.now().toString(36)}`
  let acc = 0
  for (let i = 0; i < seed.length; i += 1) {
    acc = (acc * 31 + seed.charCodeAt(i)) % 999983
  }
  return `HX-${acc.toString(16).toUpperCase().padStart(5, '0')}`
}

function formatClock(date: Date): string {
  return date.toTimeString().slice(0, 8)
}

/**
 * Lightweight Web Audio synthesizer for tactile paper ripping, rubber stamp thump, and UV click.
 * Fails silently in headless/test environments without AudioContext.
 */
function createTicketAudio() {
  let ctx: AudioContext | null = null

  const getCtx = (): AudioContext | null => {
    if (typeof window === 'undefined') return null
    const AudioCtor =
      window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
    if (!AudioCtor) return null
    if (!ctx) {
      try {
        ctx = new AudioCtor()
      } catch {
        return null
      }
    }
    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {})
    }
    return ctx
  }

  const playStampThump = () => {
    const audio = getCtx()
    if (!audio) return
    const now = audio.currentTime

    const osc = audio.createOscillator()
    const gain = audio.createGain()
    osc.type = 'triangle'
    osc.frequency.setValueAtTime(165, now)
    osc.frequency.exponentialRampToValueAtTime(42, now + 0.09)

    gain.gain.setValueAtTime(0.28, now)
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.11)

    osc.connect(gain)
    gain.connect(audio.destination)
    osc.start(now)
    osc.stop(now + 0.12)
  }

  const playRipTick = (intensity = 0.5) => {
    const audio = getCtx()
    if (!audio) return
    const now = audio.currentTime
    const duration = 0.045 + intensity * 0.04
    const bufferSize = Math.max(1, Math.floor(audio.sampleRate * duration))
    const buffer = audio.createBuffer(1, bufferSize, audio.sampleRate)
    const data = buffer.getChannelData(0)

    for (let i = 0; i < bufferSize; i += 1) {
      const env = 1 - i / bufferSize
      data[i] = (Math.random() * 2 - 1) * env * 0.7
    }

    const noise = audio.createBufferSource()
    noise.buffer = buffer

    const filter = audio.createBiquadFilter()
    filter.type = 'bandpass'
    filter.frequency.setValueAtTime(1400 + intensity * 1800, now)
    filter.Q.setValueAtTime(1.4, now)

    const gain = audio.createGain()
    gain.gain.setValueAtTime(0.16 + intensity * 0.14, now)
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration)

    noise.connect(filter)
    filter.connect(gain)
    gain.connect(audio.destination)
    noise.start(now)
  }

  const playSnapComplete = () => {
    playRipTick(1)
    const audio = getCtx()
    if (!audio) return
    const now = audio.currentTime + 0.03

    const osc = audio.createOscillator()
    const gain = audio.createGain()
    osc.type = 'square'
    osc.frequency.setValueAtTime(520, now)
    osc.frequency.setValueAtTime(780, now + 0.05)

    gain.gain.setValueAtTime(0.09, now)
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.16)

    osc.connect(gain)
    gain.connect(audio.destination)
    osc.start(now)
    osc.stop(now + 0.17)
  }

  const playUvToggle = (on: boolean) => {
    const audio = getCtx()
    if (!audio) return
    const now = audio.currentTime

    const osc = audio.createOscillator()
    const gain = audio.createGain()
    osc.type = 'sine'
    osc.frequency.setValueAtTime(on ? 320 : 620, now)
    osc.frequency.exponentialRampToValueAtTime(on ? 880 : 240, now + 0.08)

    gain.gain.setValueAtTime(0.1, now)
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.09)

    osc.connect(gain)
    gain.connect(audio.destination)
    osc.start(now)
    osc.stop(now + 0.1)
  }

  return {
    playStampThump,
    playRipTick,
    playSnapComplete,
    playUvToggle,
  }
}

export function useTicketStudio() {
  const audio = createTicketAudio()

  const paperId = ref<PaperStockId>('acid')
  const stageId = ref<StageId>('concrete')
  const holderName = ref('DORK_026')
  const serialNumber = ref(142)
  const uvMode = ref(false)
  const sfxEnabled = ref(true)

  const activeStampId = ref<StampTypeId>('admitted')
  const selectedStampUid = ref<string | null>(null)
  const placedStamps = ref<PlacedStamp[]>([
    {
      uid: 'init-stamp-1',
      typeId: 'limited',
      x: 72,
      y: 26,
      rotation: -9,
      scale: 1,
      stampedAt: '22:00:00',
    },
  ])

  /** Tear progress 0..1 */
  const tearProgress = ref(0)
  const isTorn = ref(false)
  const tornAt = ref<string | null>(null)
  const verifyHash = ref('HX-026A8')
  const lastFeedback = ref('拖拽右侧齿孔撕拉柄向下，或在票面任意位置点击盖章')
  const posterOpen = ref(false)

  const stubArchive = ref<TornStubRecord[]>([])

  const currentPaper = computed(
    () => PAPER_STOCKS.find((p) => p.id === paperId.value) ?? PAPER_STOCKS[0]!,
  )

  const currentStage = computed(
    () => FESTIVAL_STAGES.find((s) => s.id === stageId.value) ?? FESTIVAL_STAGES[0]!,
  )

  const currentStamp = computed(
    () => STAMP_DEFINITIONS.find((s) => s.id === activeStampId.value) ?? STAMP_DEFINITIONS[0]!,
  )

  const selectedStamp = computed(
    () => placedStamps.value.find((s) => s.uid === selectedStampUid.value) ?? null,
  )

  const formattedSerial = computed(() => `#${padSerial(serialNumber.value)} / 0500`)

  const canAddStamp = computed(() => placedStamps.value.length < MAX_STAMPS)

  function setPaper(id: PaperStockId) {
    paperId.value = id
    const found = PAPER_STOCKS.find((p) => p.id === id)
    if (found) {
      lastFeedback.value = `已切换限量荧光纸基：${found.zhName} (${found.paperCode})`
    }
  }

  function setStage(id: StageId) {
    stageId.value = id
    const found = FESTIVAL_STAGES.find((s) => s.id === id)
    if (found) {
      lastFeedback.value = `已切换入场舞台：${found.name} · ${found.zhName}`
    }
  }

  function rerollSerial() {
    let next = Math.floor(Math.random() * 499) + 1
    if (next === serialNumber.value) {
      next = (next % 500) + 1
    }
    serialNumber.value = next
    verifyHash.value = makeHash(padSerial(next), holderName.value)
    lastFeedback.value = `已抽取新限量编号：#${padSerial(next)} / 0500`
  }

  function toggleUvMode() {
    uvMode.value = !uvMode.value
    if (sfxEnabled.value) {
      audio.playUvToggle(uvMode.value)
    }
    lastFeedback.value = uvMode.value
      ? 'UV 紫外黑光灯已开启 — 隐形荧光防伪暗纹显影中'
      : '已切回自然日光模式'
  }

  function toggleSfx() {
    sfxEnabled.value = !sfxEnabled.value
    lastFeedback.value = sfxEnabled.value ? '纸张撕拉与盖章拟真音效已开启' : '音效已静音'
  }

  function normalizeAngle(deg: number): number {
    let next = ((deg + 180) % 360 + 360) % 360 - 180
    if (next === -180) next = 180
    return Math.round(next)
  }

  function addStampAt(xPercent: number, yPercent: number) {
    if (!canAddStamp.value) {
      lastFeedback.value = `单张票面最多盖 ${MAX_STAMPS} 枚印章，可先点击已有印章删除`
      return false
    }

    const clampedX = Math.min(98, Math.max(2, Math.round(xPercent * 10) / 10))
    const clampedY = Math.min(98, Math.max(2, Math.round(yPercent * 10) / 10))
    const rotation = Math.round(Math.random() * 26 - 13)

    placedStamps.value = [
      ...placedStamps.value,
      {
        uid: `stamp-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        typeId: activeStampId.value,
        x: clampedX,
        y: clampedY,
        rotation,
        scale: 1,
        stampedAt: formatClock(new Date()),
      },
    ]
    selectedStampUid.value = null

    if (sfxEnabled.value) {
      audio.playStampThump()
    }

    lastFeedback.value = `已盖下「${currentStamp.value.zhLabel}」油墨章 (${placedStamps.value.length}/${MAX_STAMPS}) — 点击印章可旋转或删除`
    return true
  }

  function selectPlacedStamp(uid: string | null) {
    if (uid === null) {
      selectedStampUid.value = null
      return
    }
    selectedStampUid.value = selectedStampUid.value === uid ? null : uid
    if (selectedStampUid.value) {
      lastFeedback.value = '已选中印章：可点击旋转、拖动旋转柄调角度或点击删除'
    }
  }

  function rotatePlacedStamp(uid: string, deltaDeg: number) {
    const target = placedStamps.value.find((s) => s.uid === uid)
    if (!target) return
    const nextAngle = normalizeAngle(target.rotation + deltaDeg)
    placedStamps.value = placedStamps.value.map((s) =>
      s.uid === uid ? { ...s, rotation: nextAngle } : s,
    )
    lastFeedback.value = `已旋转印章至 ${nextAngle}°`
  }

  function setPlacedStampRotation(uid: string, angleDeg: number) {
    const nextAngle = normalizeAngle(angleDeg)
    placedStamps.value = placedStamps.value.map((s) =>
      s.uid === uid ? { ...s, rotation: nextAngle } : s,
    )
  }

  function removePlacedStamp(uid: string) {
    const beforeLen = placedStamps.value.length
    placedStamps.value = placedStamps.value.filter((s) => s.uid !== uid)
    if (placedStamps.value.length < beforeLen) {
      if (selectedStampUid.value === uid) {
        selectedStampUid.value = null
      }
      lastFeedback.value = `已删除该印章（剩余 ${placedStamps.value.length}/${MAX_STAMPS}）`
    }
  }

  function quickStamp() {
    const slotPositions = [
      { x: 26, y: 34 },
      { x: 54, y: 62 },
      { x: 76, y: 68 },
      { x: 32, y: 72 },
      { x: 64, y: 38 },
      { x: 44, y: 48 },
      { x: 22, y: 56 },
      { x: 80, y: 42 },
    ]
    const slot = slotPositions[placedStamps.value.length % slotPositions.length]!
    const jitterX = (Math.random() - 0.5) * 8
    const jitterY = (Math.random() - 0.5) * 8
    addStampAt(slot.x + jitterX, slot.y + jitterY)
  }

  function undoStamp() {
    if (placedStamps.value.length === 0) return
    const removed = placedStamps.value[placedStamps.value.length - 1]
    placedStamps.value = placedStamps.value.slice(0, -1)
    if (removed && selectedStampUid.value === removed.uid) {
      selectedStampUid.value = null
    }
    lastFeedback.value = '已撤销最近一枚印章'
  }

  function clearStamps() {
    placedStamps.value = []
    selectedStampUid.value = null
    lastFeedback.value = '已清空票面所有印章'
  }

  let lastNotchBucket = 0

  function updateTearProgress(nextProgress: number) {
    if (isTorn.value) return
    const clamped = Math.min(1, Math.max(0, nextProgress))
    tearProgress.value = clamped

    const bucket = Math.floor(clamped * 7)
    if (bucket > lastNotchBucket && sfxEnabled.value) {
      audio.playRipTick(clamped)
    }
    lastNotchBucket = bucket
  }

  function releaseTear() {
    if (isTorn.value) return
    if (tearProgress.value >= 0.76) {
      completeTear()
    } else {
      tearProgress.value = 0
      lastNotchBucket = 0
      lastFeedback.value = '拉过 76% 齿孔线即可彻底撕断副券入场！'
    }
  }

  function completeTear() {
    if (isTorn.value) return
    tearProgress.value = 1
    isTorn.value = true
    const nowText = formatClock(new Date())
    tornAt.value = nowText
    verifyHash.value = makeHash(padSerial(serialNumber.value), holderName.value || 'GUEST')

    if (sfxEnabled.value) {
      audio.playSnapComplete()
    }

    const record: TornStubRecord = {
      id: `stub-${Date.now()}-${serialNumber.value}`,
      serial: `#${padSerial(serialNumber.value)}`,
      holder: (holderName.value || 'ANONYMOUS').trim().toUpperCase(),
      paperId: paperId.value,
      stageId: stageId.value,
      stampCount: placedStamps.value.length,
      tornAt: nowText,
      verifyHash: verifyHash.value,
    }
    stubArchive.value = [record, ...stubArchive.value].slice(0, 6)
    lastFeedback.value = `撕票核验通过！存根 ${record.serial} 已收入下方荧光票夹 (${record.verifyHash})`
  }

  function printFreshTicket() {
    isTorn.value = false
    tearProgress.value = 0
    tornAt.value = null
    lastNotchBucket = 0
    rerollSerial()
    lastFeedback.value = `已重新印制未撕拉的限量荧光新票 ${formattedSerial.value}`
  }

  return {
    paperId,
    stageId,
    holderName,
    serialNumber,
    uvMode,
    sfxEnabled,
    activeStampId,
    selectedStampUid,
    placedStamps,
    tearProgress,
    isTorn,
    tornAt,
    verifyHash,
    lastFeedback,
    posterOpen,
    stubArchive,
    currentPaper,
    currentStage,
    currentStamp,
    selectedStamp,
    formattedSerial,
    canAddStamp,
    maxStamps: MAX_STAMPS,
    setPaper,
    setStage,
    rerollSerial,
    toggleUvMode,
    toggleSfx,
    addStampAt,
    selectPlacedStamp,
    rotatePlacedStamp,
    setPlacedStampRotation,
    removePlacedStamp,
    quickStamp,
    undoStamp,
    clearStamps,
    updateTearProgress,
    releaseTear,
    completeTear,
    printFreshTicket,
  }
}
