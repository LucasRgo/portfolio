import { clamp, smooth } from '../gl'

/** Ondas de choque ao mesmo tempo; um clique a mais reaproveita a mais antiga. */
export const WAVES = 4
/** Segundos até a onda se apagar por inteiro. Exato em 32 bits, para a conta fechar também na placa de vídeo. */
export const FADE = 2.75
/** Só depois disso o botão apertado vira "segurar"; antes é um clique. */
const HOLD = 0.14
/** Segundos segurando até a carga completa. */
const FULL = 1.5
/** Um clique só arrepia o que está perto; a força fica para quem segura e solta. */
const TAP = 0.2
const NOVA = 1.4
/** Parado por este tempo, o ponteiro volta a pesar pouco, para não disputar com a leitura. */
const IDLE = 2.5
const CONTROL = 'a, button, summary, input, textarea, select, label, video[controls], [role="button"]'
/** Aqui arrastar já tem outro sentido: escolher letras, mover o vídeo. */
const FIELD = 'input, textarea, select, label, video[controls]'
/** Arrastar mais do que isto a partir de um botão, em pixels, já não é clicar nele. */
const FAR = 24

/** O ponto está em cima de letras? Ali, arrastar é selecionar texto. */
function onText(target: Element, x: number, y: number) {
  const range = document.createRange()
  return [...target.childNodes].some((node) => {
    if (node.nodeType !== Node.TEXT_NODE) return false
    range.selectNodeContents(node)
    return [...range.getClientRects()].some((r) => x >= r.left && x <= r.right && y >= r.top && y <= r.bottom)
  })
}

type Pull = ReturnType<typeof gravity>['now']
/** A gravidade em vigor, para quem desenha caracteres fora do céu (a foto). */
export let field: Pull | null = null

/** A mesma conta de `touched` (shaders.ts), para um caractere em (x, y): soma em `move` o quanto ele sai do lugar. */
export function feel({ hand, tail, lens, charge, waves }: Pull, x: number, y: number, luck: number, time: number, move: [number, number]) {
  const [x0, y0] = [x, y]
  let [dx, dy] = [x - hand[0], y - hand[1]]
  const r = Math.max(Math.hypot(dx, dy), 0.001)
  if (lens > 0.01) {
    const e = 0.035 * lens
    const push = ((Math.sqrt(r * r + 4 * e * e) - r) / 2) * smooth(0.5, 0.08, r)
    x += (dx / r) * push
    y += (dy / r) * push
    const [tx, ty] = [hand[0] - tail[0], hand[1] - tail[1]]
    const long = Math.hypot(tx, ty)
    if (long > 0.01) {
      const along = clamp(((x - tail[0]) * tx + (y - tail[1]) * ty) / (long * long))
      const off = (x - tail[0] - tx * along) ** 2 + (y - tail[1] - ty * along) ** 2
      const drag = Math.exp(-off * 60) * lens * Math.min(1, 0.3 / long) * (0.15 + 0.4 * luck)
      x += tx * drag
      y += ty * drag
    }
  }
  if (charge > 0.001) {
    const got = smooth(0, 1, (charge * 0.6 - r * 1.3 - 0.2 * luck) / 0.3)
    if (got) {
      const spin = luck * 97 + time * (5 - 2.6 * luck)
      const wide = 0.056 + 0.022 * luck * luck
      const [a, b] = [Math.cos(spin) * wide, Math.sin(spin) * 0.8 * wide]
      x += (hand[0] + a * 0.94 - b * 0.33 - x) * got
      y += (hand[1] + a * 0.33 + b * 0.94 - y) * got
    }
  }
  for (let i = 0; i < waves.length; i += 4) {
    const age = waves[i + 2]!
    if (age >= FADE) continue
    const force = waves[i + 3]!
    dx = x - waves[i]!
    dy = y - waves[i + 1]!
    const m = Math.max(Math.hypot(dx, dy), 0.001)
    const front = (0.2 + 1.1 * force) * (1 - Math.exp(-age * 1.5))
    const gone = smooth(FADE, 0.5, age)
    const hit = Math.exp(-(((m - front) / (0.09 + 0.05 * force)) ** 2)) * gone
    const shake = m < front ? Math.sin((front - m) * 26) * Math.exp((m - front) * 6) * gone * 0.15 : 0
    const push = (hit * (0.6 + 0.8 * luck) + shake) * 0.085 * force
    x += (dx / m) * push
    y += (dy / m) * push
  }
  move[0] = x - x0
  move[1] = y - y0
}

/**
 * O ponteiro tem gravidade. Move: curva os caracteres que estão por perto. Sobre um botão: alguns montam a moldura.
 * Clica: um arrepio curto. Segura: suga o céu, e soltar devolve tudo numa onda de choque.
 * Medidas em meia altura da tela, com o zero no centro e o y para cima.
 */
export function gravity() {
  const now = {
    hand: [0, 0] as [number, number],
    /** Vem atrás do ponteiro numa mola: a distância entre os dois é o rastro. */
    tail: [0, 0] as [number, number],
    /** Curvatura em volta do ponteiro. */
    lens: 0,
    charge: 0,
    /** Centro e metade do tamanho do botão emoldurado, e quanto a moldura já fechou. */
    box: [0, 0, 0.1, 0.1] as [number, number, number, number],
    snug: 0,
    /** x, y, idade e força de cada onda. */
    waves: new Float32Array(WAVES * 4).map((_, i) => (i % 4 === 2 ? FADE : 0)),
  }
  const speed = [0, 0]
  const at = { x: 0, y: 0 }
  let [present, met, rest, press, grabbed] = [false, false, 0, -1, false]
  let control: Element | null = null
  /** Onde o gesto começou, quando foi em cima de um botão ou link. */
  let origin: { x: number; y: number } | null = null
  let swallow = false
  let [width, height] = [1, 1]
  const place = (x: number, y: number): [number, number] => [(x * 2 - width) / height, 1 - (y * 2) / height]

  const burst = (x: number, y: number, force: number) => {
    let slot = 0
    for (let i = 1; i < WAVES; i++) if (now.waves[i * 4 + 2]! > now.waves[slot * 4 + 2]!) slot = i
    now.waves.set([...place(x, y), 0, force], slot * 4)
  }

  const onMove = (e: PointerEvent) => {
    if (e.pointerType !== 'mouse') return
    at.x = e.clientX
    at.y = e.clientY
    present = true
    rest = 0
    // Soltou fora da janela, sem avisar.
    if (press >= 0 && e.type === 'pointermove' && !e.buttons) drop()
    if (origin && press >= 0 && Math.hypot(e.clientX - origin.x, e.clientY - origin.y) > FAR) grabbed = true
  }
  const onOver = (e: PointerEvent) => {
    if (e.pointerType === 'mouse') control = (e.target as Element | null)?.closest?.(CONTROL) ?? null
  }
  const onDown = (e: PointerEvent) => {
    if (e.pointerType !== 'mouse' || e.button) return
    onMove(e)
    origin = null
    press = 0
    grabbed = false
  }
  /** Fora de texto e de botão, o gesto é do céu: o navegador não seleciona nem arrasta nada no caminho. */
  const onGrab = (e: MouseEvent) => {
    const target = e.target as Element | null
    if (press < 0 || !target?.closest || target.closest(FIELD)) return
    if (target.closest(CONTROL)) {
      origin = { x: e.clientX, y: e.clientY }
      return
    }
    if (e.clientX >= document.documentElement.clientWidth || onText(target, e.clientX, e.clientY)) return
    e.preventDefault()
    window.getSelection()?.removeAllRanges()
    grabbed = true
  }
  const onUp = (e: PointerEvent) => {
    if (e.pointerType !== 'mouse' || press < 0) return
    burst(e.clientX, e.clientY, TAP + (NOVA - TAP) * now.charge)
    // Quem arrastou a partir de um botão não quis clicar nele.
    if (grabbed && origin) {
      swallow = true
      window.setTimeout(() => (swallow = false))
    }
    drop()
  }
  const onAnyClick = (e: MouseEvent) => {
    if (!swallow) return
    swallow = false
    e.preventDefault()
    e.stopPropagation()
  }
  /** O arrasto nativo de um link cancelaria o gesto. */
  const onDrag = (e: DragEvent) => origin && e.preventDefault()
  /** No toque, só o que o navegador entende como clique: rolar a página não solta onda. */
  const onClick = (e: MouseEvent) => {
    if ((e as PointerEvent).pointerType === 'touch') burst(e.clientX, e.clientY, TAP)
  }
  const drop = () => {
    press = -1
    grabbed = false
    origin = null
  }
  const leave = () => {
    present = false
    control = null
  }
  const blur = () => {
    leave()
    drop()
  }

  const quiet = { passive: true }
  const events = [
    [window, 'pointermove', onMove],
    [window, 'pointerover', onOver],
    [window, 'pointerdown', onDown],
    [window, 'pointerup', onUp],
    [window, 'pointercancel', drop],
    [window, 'click', onClick],
    [window, 'mousedown', onGrab],
    [window, 'blur', blur],
    [document.documentElement, 'pointerleave', leave],
  ] as Array<[EventTarget, string, EventListener]>
  window.addEventListener('click', onAnyClick, true)
  window.addEventListener('dragstart', onDrag)
  events.forEach(([target, name, act]) => target.addEventListener(name, act, name === 'mousedown' ? false : quiet))

  field = now
  return {
    now,
    /** Avança um quadro. */
    step(delta: number, w: number, h: number) {
      width = w
      height = h
      const goal = place(at.x, at.y)
      if (present && !met) {
        met = true
        now.hand = [...goal]
        now.tail = [...goal]
      }
      rest += delta
      if (press >= 0) press += delta
      // Uma vez começado, o gesto vale até soltar, mesmo passando por cima de um botão.
      const holding = grabbed && press > HOLD
      const ease = (rate: number) => 1 - Math.exp(-delta * rate)
      const quick = ease(16)
      // Em passos curtos, a mola do rastro não dispara num quadro lento.
      const steps = Math.max(1, Math.ceil(delta / 0.012))
      for (let k = 0; k < 2; k++) {
        now.hand[k]! += (goal[k]! - now.hand[k]!) * quick
        for (let n = 0; n < steps; n++) {
          speed[k]! += ((now.hand[k]! - now.tail[k]!) * 95 - speed[k]! * 11) * (delta / steps)
          now.tail[k]! += speed[k]! * (delta / steps)
        }
      }
      now.charge = holding ? Math.min(1, now.charge + delta / FULL) : now.charge * (1 - ease(9))
      const alive = present ? (rest > IDLE && !holding ? 0.35 : 1) : 0
      now.lens += ((control && !holding ? 0 : alive) - now.lens) * ease(6)

      // Os planetas já têm a própria mira; o resto ganha a moldura.
      const r = !holding && control?.isConnected && !control.closest('.es-labels') ? control.getBoundingClientRect() : null
      const fits = !!r && r.width > 0 && r.width < 640 && r.height < 240
      if (r && fits) {
        const next = [...place(r.x + r.width / 2, r.y + r.height / 2), (r.width + 14) / height, (r.height + 14) / height]
        const fresh = now.snug < 0.05
        next.forEach((v, i) => (now.box[i]! += (v - now.box[i]!) * (fresh ? 1 : ease(20))))
      }
      now.snug = clamp(now.snug + (fits ? delta : -delta) / 0.45)
      for (let i = 0; i < WAVES; i++) now.waves[i * 4 + 2] = Math.min(FADE, now.waves[i * 4 + 2]! + delta)
    },
    stop() {
      if (field === now) field = null
      window.removeEventListener('click', onAnyClick, true)
      window.removeEventListener('dragstart', onDrag)
      events.forEach(([target, name, act]) => target.removeEventListener(name, act))
    },
  }
}
