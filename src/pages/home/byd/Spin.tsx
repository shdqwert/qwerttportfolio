import { useEffect, useRef, useState } from 'react'
import { useBydText } from '../../../content/pages/byd'
import { gsap, MQ } from '../../../motion/engine'
import { useReduced } from '../../../motion/hooks'
import { useGSAP } from '../../../motion/useMotion'
import s from './Spin.module.css'

// The car on a turntable, Apple-style: every frame is a Cycles render from
// Blender (96 for one full turn, 60 for the exploded view), drawn to a canvas
// by scroll. Nothing is 3D in the browser, so it is smooth on any phone.
export const SPIN = 96
export const BURST = 60
const TOTAL = SPIN + BURST
const SPIN_END = 0.6 // share of the scroll spent turning
const BURST_END = 0.9 // …then taking it apart, then a short hold

const frameUrl = (w: number, i: number) => `/assets/byd/spin/${w}/f_${String(i).padStart(3, '0')}.webp`

// the order frames are fetched in: a coarse pass over the whole turn first,
// so scrubbing works at once, then the gaps fill in
function loadOrder() {
  const seen = new Set<number>()
  const out: number[] = []
  for (const step of [24, 12, 6, 3, 2, 1])
    for (let i = 0; i < TOTAL; i += step)
      if (!seen.has(i)) {
        seen.add(i)
        out.push(i)
      }
  return out
}

export default function Spin() {
  const t = useBydText()
  const root = useRef<HTMLDivElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const imgs = useRef<(HTMLImageElement | null)[]>([])
  const cur = useRef(0)
  const draw = useRef<() => void>(() => {})
  const reduced = useReduced()
  const [beat, setBeat] = useState(0)
  const [readout, setReadout] = useState({ deg: 0, part: 0 })

  // fetch the frames once the section is near; draw the nearest one we have
  useEffect(() => {
    const el = root.current
    const cv = canvas.current
    if (!el || !cv || reduced) return
    const ctx = cv.getContext('2d')
    if (!ctx) return
    const w = Math.min(screen.width, screen.height) * devicePixelRatio < 900 && matchMedia('(max-width: 767px)').matches ? 960 : 1440
    imgs.current = new Array(TOTAL).fill(null)
    let alive = true

    // the loaded frames either side of f, and how far f is between them:
    // drawing both, the second faded in, makes the turn read smooth even
    // while only every 4th frame has arrived
    const around = (f: number) => {
      const list = imgs.current
      let a = Math.floor(f)
      let b = Math.ceil(f)
      while (a >= 0 && !list[a]) a--
      while (b < TOTAL && !list[b]) b++
      if (a < 0 && b >= TOTAL) return null
      if (a < 0) return { A: list[b]!, B: null, k: 0 }
      if (b >= TOTAL || b === a) return { A: list[a]!, B: null, k: 0 }
      return { A: list[a]!, B: list[b]!, k: (f - a) / (b - a) }
    }

    const paint = () => {
      const got = around(cur.current)
      const W = cv.width
      const H = cv.height
      ctx.globalAlpha = 1
      ctx.fillStyle = '#020202'
      ctx.fillRect(0, 0, W, H)
      if (!got) return
      const img = got.A
      const iw = img.naturalWidth
      const ih = img.naturalHeight
      const portrait = W < H * 0.9
      // wide screens: whole frame, nudged right to leave the left for copy;
      // portrait: crop the sides so the car fills the width
      const k = portrait ? Math.min((W * 1.42) / iw, (H * 0.7) / ih) : Math.min(W / iw, H / ih)
      const dw = iw * k
      const dh = ih * k
      const shift = portrait ? 0 : Math.min((W - dw) / 2 + W * 0.1, W * 0.14)
      const x = (W - dw) / 2 + shift
      const y = portrait ? H * 0.6 - dh / 2 : (H - dh) / 2
      ctx.drawImage(img, x, y, dw, dh)
      if (got.B && got.k > 0.02) {
        ctx.globalAlpha = got.k
        ctx.drawImage(got.B, x, y, dw, dh)
        ctx.globalAlpha = 1
      }
    }
    draw.current = paint

    const fit = () => {
      const d = Math.min(devicePixelRatio || 1, 2)
      cv.width = Math.round(cv.clientWidth * d)
      cv.height = Math.round(cv.clientHeight * d)
      paint()
    }
    const ro = new ResizeObserver(fit)
    ro.observe(cv)
    fit()

    const order = loadOrder()
    let next = 0
    const pump = () => {
      if (!alive || next >= order.length) return
      const i = order[next++]
      const im = new Image()
      im.decoding = 'async'
      im.onload = () => {
        if (!alive) return
        imgs.current[i] = im
        if (Math.abs(i - cur.current) < 30) paint()
        pump()
      }
      im.onerror = () => pump()
      im.src = frameUrl(w, i)
    }
    let started = false
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting && !started) {
          started = true
          for (let n = 0; n < 6; n++) pump()
        }
      },
      { rootMargin: '150% 0px' }
    )
    io.observe(el)
    return () => {
      alive = false
      io.disconnect()
      ro.disconnect()
    }
  }, [reduced])

  useGSAP(
    () => {
      const el = root.current
      if (!el || reduced) return
      const mm = gsap.matchMedia()
      mm.add(MQ.motion, () => {
        const beats = gsap.utils.toArray<HTMLElement>(`.${s.beat}`, el)
        let lastBeat = -1
        let lastDeg = -1
        let lastPart = -1
        const state = { p: 0 }
        const tl = gsap.timeline({
          defaults: { ease: 'none' },
          scrollTrigger: {
            trigger: el,
            start: 'top top',
            end: '+=520%',
            pin: true,
            scrub: 0.6,
            anticipatePin: 1,
            invalidateOnRefresh: true
          }
        })
        tl.to(state, {
          p: 1,
          duration: 1,
          onUpdate: () => {
            const p = state.p
            const f = p < SPIN_END ? (p / SPIN_END) * (SPIN - 1) : SPIN + Math.min(1, (p - SPIN_END) / (BURST_END - SPIN_END)) * (BURST - 1)
            cur.current = f
            draw.current()
            const deg = p < SPIN_END ? Math.round((p / SPIN_END) * 360) : 360
            const part = p < SPIN_END ? 0 : Math.round(Math.min(1, (p - SPIN_END) / (BURST_END - SPIN_END)) * 100)
            if (deg !== lastDeg || part !== lastPart) {
              lastDeg = deg
              lastPart = part
              setReadout({ deg, part })
            }
            const b = p < 0.13 ? 0 : p < 0.3 ? 1 : p < 0.48 ? 2 : p < SPIN_END + 0.02 ? 3 : p < 0.84 ? 4 : 5
            if (b !== lastBeat) {
              lastBeat = b
              setBeat(b)
            }
          }
        }, 0)
        // the opening headline drifts up as the car starts to turn
        tl.fromTo(beats[0], { yPercent: 0 }, { yPercent: -30, duration: 0.13 }, 0)
      })
    },
    { scope: root, dependencies: [reduced] }
  )

  if (reduced) {
    return (
      <div className={s.still}>
        <img src={frameUrl(1440, 0)} alt={t.title} width={1440} height={810} loading="lazy" />
        <img src={frameUrl(1440, TOTAL - 1)} alt={t.spin.beats[4][1]} width={1440} height={810} loading="lazy" />
      </div>
    )
  }

  return (
    <div ref={root} className={s.spin} data-theme="ink">
      <canvas ref={canvas} className={s.canvas} role="img" aria-label={t.title} />
      <div className={s.vignette} aria-hidden="true" />
      <div className={`wrap ${s.copy}`}>
        {t.spin.beats.map(([kick, title, text], i) => (
          <div key={kick} className={`${s.beat} ${i === beat ? s.beatOn : ''}`} aria-hidden={i !== beat}>
            <span className={`mono ${s.kick}`}>{kick}</span>
            <h3 className={s.big}>{title}</h3>
            {text && <p className={s.text}>{text}</p>}
          </div>
        ))}
      </div>
      <div className={`wrap ${s.hud}`} aria-hidden="true">
        <span className="mono">{readout.part ? `${t.spin.apart} ${readout.part}%` : `${String(readout.deg).padStart(3, '0')}°`}</span>
        <span className={s.track}>
          <i style={{ transform: `scaleX(${readout.part ? 1 : readout.deg / 360})` }} />
          <i className={s.trackB} style={{ transform: `scaleX(${readout.part / 100})` }} />
        </span>
        <span className="mono">{t.spin.engine}</span>
      </div>
      {beat === 0 && <span className={`mono ${s.hint}`}>{t.spin.hint} ↓</span>}
    </div>
  )
}
