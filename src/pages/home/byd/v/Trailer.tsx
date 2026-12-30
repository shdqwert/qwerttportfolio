import { useEffect, useRef, useState } from 'react'
import { useBydText } from '../../../../content/pages/byd'
import s from './Showcase.module.css'

const DUR = 43.4

// Variant 3 — "Trailer". The film itself, presented like a premiere: the
// vertical frame sits in the middle and its own colours spill out into the
// room (a 32×56 copy of every frame, blurred huge — "ambient mode"), chapters
// on the side jump through the cut, the big title follows the picture.
export default function Trailer() {
  const t = useBydText()
  const wrap = useRef<HTMLDivElement>(null)
  const vid = useRef<HTMLVideoElement>(null)
  const glow = useRef<HTMLCanvasElement>(null)
  const [time, setTime] = useState(0)
  const [sound, setSound] = useState(false)
  const chapters = t.trailer.chapters
  let ch = 0
  while (ch < chapters.length - 1 && chapters[ch + 1][0] <= time) ch++

  useEffect(() => {
    const el = wrap.current
    const v = vid.current
    const c = glow.current
    if (!el || !v || !c) return
    const ctx = c.getContext('2d')
    let raf = 0
    let shown = -1
    const loop = () => {
      raf = requestAnimationFrame(loop)
      if (v.readyState >= 2 && ctx) ctx.drawImage(v, 0, 0, c.width, c.height)
      const k = Math.floor(v.currentTime * 4)
      if (k !== shown) {
        shown = k
        setTime(v.currentTime)
      }
    }
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          if (v.preload !== 'auto') v.preload = 'auto'
          void v.play().catch(() => {})
          raf = requestAnimationFrame(loop)
        } else {
          v.pause()
          cancelAnimationFrame(raf)
        }
      },
      { threshold: 0.35 }
    )
    io.observe(el)
    return () => {
      io.disconnect()
      cancelAnimationFrame(raf)
    }
  }, [])

  const jump = (sec: number) => {
    const v = vid.current
    if (!v) return
    v.currentTime = sec + 0.05
    void v.play().catch(() => {})
  }
  const toggle = () => {
    const v = vid.current
    if (!v) return
    v.muted = sound
    if (!sound) {
      v.currentTime = 0
      void v.play().catch(() => {})
    }
    setSound(!sound)
  }

  return (
    <div ref={wrap} className={s.tr}>
      <canvas ref={glow} width={32} height={56} className={s.trGlow} aria-hidden="true" />
      <div className={s.trTitle} key={ch}>
        <span className="mono">
          {String(ch + 1).padStart(2, '0')} / {String(chapters.length).padStart(2, '0')}
        </span>
        <h3>{chapters[ch][1]}</h3>
      </div>
      <div className={s.trScreen}>
        <video ref={vid} src="/assets/byd/byd-film.mp4" poster="/assets/byd/byd-film-poster.jpg" muted loop playsInline preload="none" aria-label={t.title} />
        <button type="button" className={`mono ${s.trSound}`} onClick={toggle} aria-pressed={sound}>
          {sound ? '♪ ' + t.trailer.sound : '▶ ' + t.trailer.muted}
        </button>
      </div>
      <ol className={s.trRail}>
        {chapters.map(([sec, name], i) => {
          const end = chapters[i + 1]?.[0] ?? DUR
          const p = i < ch ? 1 : i > ch ? 0 : Math.min(1, (time - sec) / (end - sec))
          return (
            <li key={name}>
              <button type="button" className={i === ch ? s.trOn : ''} onClick={() => jump(sec)}>
                <span className="mono">{String(i + 1).padStart(2, '0')}</span>
                {name}
                <i style={{ transform: `scaleX(${p})` }} />
              </button>
            </li>
          )
        })}
      </ol>
    </div>
  )
}
