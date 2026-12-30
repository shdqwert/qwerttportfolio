import { useEffect, useRef, useState } from 'react'
import { useT } from '../content/i18n'
import { isReduced } from '../motion/engine'
import { useMediaQuery } from '../motion/hooks'
import s from './XRay.module.css'

// "X-ray": press X (or the corner button) and the page turns into its own
// blueprint — every block outlined and named, the column grid, live numbers,
// and an inspector that reads any element under the pointer the way a
// designer's tool would: size, type, colours, padding, distances to its box.
// Pure DOM on top of the page; nothing runs while it's off.

const TXT = {
  en: { btn: 'X-ray', on: 'X-ray on', exit: 'X or Esc — exit', fps: 'fps', nodes: 'DOM nodes', weight: 'loaded', blocks: 'blocks on screen', view: 'viewport', scroll: 'scrolled', hint: 'Point at anything', hintTouch: 'Tap anything', pad: 'padding', font: 'type', color: 'colour', bg: 'fill' },
  ru: { btn: 'Рентген', on: 'Рентген включён', exit: 'X или Esc — выход', fps: 'кадр/с', nodes: 'DOM-узлов', weight: 'загружено', blocks: 'блоков на экране', view: 'экран', scroll: 'прокручено', hint: 'Наведите на что угодно', hintTouch: 'Нажмите на что угодно', pad: 'отступы', font: 'шрифт', color: 'цвет', bg: 'заливка' }
}

type Box = { x: number; y: number; w: number; h: number }
type Info = {
  box: Box
  parent: Box | null
  pad: [number, number, number, number]
  name: string
  font: string
  color: string
  bg: string | null
}

const ROOT_SEL = 'header, section, footer, nav, [role="dialog"]'

// CSS-module class "_caseTitle_1x2ab" → "caseTitle"
const local = (c: string) => c.replace(/^_?([A-Za-z][\w-]*?)_[\w-]{5,}$/, '$1')

function nameOf(el: Element) {
  const id = el.id ? `#${el.id}` : ''
  const cls = [...el.classList].map(local).filter((c) => c && !/^(wrap|mono|muted)$/.test(c))[0]
  const aria = el.getAttribute('aria-label')
  return `${el.tagName.toLowerCase()}${id}${cls ? `.${cls}` : ''}${aria && !id ? ` “${aria.slice(0, 28)}”` : ''}`
}

const hex = (c: string) => {
  const m = c.match(/rgba?\(([^)]+)\)/)
  if (!m) return c
  const [r, g, b, a = '1'] = m[1].split(/[\s,/]+/)
  if (Number(a) === 0) return 'transparent'
  return '#' + [r, g, b].map((v) => Number(v).toString(16).padStart(2, '0')).join('').toUpperCase()
}

function bgOf(el: Element | null): string | null {
  for (let e = el; e && e !== document.documentElement; e = e.parentElement) {
    const c = getComputedStyle(e).backgroundColor
    if (hex(c) !== 'transparent') return hex(c)
  }
  return null
}

const rect = (el: Element): Box => {
  const r = el.getBoundingClientRect()
  return { x: r.left, y: r.top, w: r.width, h: r.height }
}

function inspect(el: Element): Info {
  const cs = getComputedStyle(el)
  const fam = cs.fontFamily.split(',')[0].replace(/["']/g, '').trim()
  const lh = cs.lineHeight === 'normal' ? 'normal' : `${Math.round(parseFloat(cs.lineHeight))}`
  let parent = el.parentElement
  while (parent && parent.getBoundingClientRect().width === el.getBoundingClientRect().width && parent.getBoundingClientRect().height === el.getBoundingClientRect().height) parent = parent.parentElement
  return {
    box: rect(el),
    parent: parent && parent !== document.body ? rect(parent) : null,
    pad: [cs.paddingTop, cs.paddingRight, cs.paddingBottom, cs.paddingLeft].map((v) => Math.round(parseFloat(v))) as Info['pad'],
    name: nameOf(el),
    font: `${fam} ${cs.fontWeight} · ${Math.round(parseFloat(cs.fontSize))}/${lh}`,
    color: hex(cs.color),
    bg: bgOf(el)
  }
}

function pageWeight() {
  let b = 0
  for (const e of performance.getEntriesByType('navigation') as PerformanceNavigationTiming[]) b += e.transferSize || e.encodedBodySize || 0
  for (const e of performance.getEntriesByType('resource') as PerformanceResourceTiming[]) b += e.transferSize || e.encodedBodySize || 0
  return b > 1048576 ? `${(b / 1048576).toFixed(1)} MB` : `${Math.round(b / 1024)} KB`
}

export default function XRay() {
  const { lang } = useT()
  const T = TXT[lang === 'ru' ? 'ru' : 'en']
  const [on, setOn] = useState(false)
  const touch = useMediaQuery('(pointer: coarse)')
  const [info, setInfo] = useState<Info | null>(null)
  const [blocks, setBlocks] = useState<{ box: Box; name: string; size: string }[]>([])
  const [stats, setStats] = useState({ fps: 0, nodes: 0, weight: '', blocks: 0, view: '', scroll: 0 })
  const target = useRef<Element | null>(null)
  const layer = useRef<HTMLDivElement>(null)

  // keep the button on the visible screen even when the layout viewport is
  // wider/taller than it (pinch zoom, an over-wide element on a phone)
  useEffect(() => {
    const vv = window.visualViewport
    if (!vv) return
    const set = () => document.documentElement.style.setProperty('--vv-gap', `${Math.max(0, innerHeight - vv.offsetTop - vv.height)}px`)
    set()
    vv.addEventListener('resize', set)
    vv.addEventListener('scroll', set)
    return () => {
      vv.removeEventListener('resize', set)
      vv.removeEventListener('scroll', set)
    }
  }, [])

  // X toggles, Esc leaves
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement
      if (el?.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(el?.tagName ?? '')) return
      if (e.metaKey || e.ctrlKey || e.altKey) return
      if (e.key === 'x' || e.key === 'X' || e.key === 'ч' || e.key === 'Ч') setOn((v) => !v)
      else if (e.key === 'Escape') setOn(false)
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [])

  useEffect(() => {
    document.documentElement.classList.toggle('xray-on', on)
    if (!on) return
    let raf = 0
    let frames = 0
    let t0 = performance.now()
    let fps = 0
    let tick = 0
    const loop = (now: number) => {
      raf = requestAnimationFrame(loop)
      frames++
      if (now - t0 >= 500) {
        fps = Math.round((frames * 1000) / (now - t0))
        frames = 0
        t0 = now
      }
      // blocks + inspector follow the page as it scrolls
      if (++tick % 2) return
      const vh = innerHeight
      const list = [...document.querySelectorAll(ROOT_SEL)]
        .filter((el) => !layer.current?.contains(el))
        .map((el) => ({ el, box: rect(el) }))
        .filter(({ box }) => box.w > 40 && box.h > 24 && box.y < vh && box.y + box.h > 0)
        .slice(0, 24)
      setBlocks(list.map(({ el, box }) => ({ box, name: nameOf(el), size: `${Math.round(box.w)}×${Math.round(box.h)}` })))
      if (target.current?.isConnected) setInfo(inspect(target.current))
      if (tick % 20 === 0 || tick === 2) {
        const max = document.documentElement.scrollHeight - vh
        setStats({
          fps,
          nodes: document.getElementsByTagName('*').length,
          weight: pageWeight(),
          blocks: list.length,
          view: `${innerWidth}×${vh} @${devicePixelRatio.toFixed(2).replace(/\.?0+$/, '')}x`,
          scroll: max > 0 ? Math.round((scrollY / max) * 100) : 0
        })
      } else setStats((p) => (p.fps === fps ? p : { ...p, fps }))
    }
    raf = requestAnimationFrame(loop)

    const pick = (x: number, y: number) => {
      const el = document.elementsFromPoint(x, y).find((e) => !layer.current?.contains(e) && e !== document.documentElement && e !== document.body)
      if (el && el !== target.current) {
        target.current = el
        setInfo(inspect(el))
      }
    }
    const move = (e: PointerEvent) => e.pointerType === 'mouse' && pick(e.clientX, e.clientY)
    // while x-raying, a click inspects instead of following links
    const click = (e: MouseEvent) => {
      if ((e.target as Element)?.closest?.(`.${s.ui}`)) return
      e.preventDefault()
      e.stopPropagation()
      pick(e.clientX, e.clientY)
    }
    addEventListener('pointermove', move, { passive: true })
    addEventListener('click', click, true)
    return () => {
      cancelAnimationFrame(raf)
      removeEventListener('pointermove', move)
      removeEventListener('click', click, true)
      document.documentElement.classList.remove('xray-on')
      target.current = null
      setInfo(null)
    }
  }, [on])

  const b = info?.box
  const p = info?.parent
  const labelBelow = b ? b.y < 120 : false
  const tipLeft = b ? Math.min(Math.max(8, b.x), innerWidth - 300) : 0
  const tipTop = b ? (labelBelow ? Math.min(b.y + b.h + 10, innerHeight - 140) : Math.max(8, b.y - 118)) : 0

  return (
    <>
      <button type="button" className={`mono ${s.ui} ${s.toggle} ${on ? s.toggleOn : ''}`} aria-pressed={on} onClick={() => setOn((v) => !v)} title={T.exit}>
        <span className={s.dot} aria-hidden="true" />
        {on ? T.on : T.btn}
        {!touch && <kbd>X</kbd>}
      </button>

      {on && (
        <div ref={layer} className={`${s.layer} ${isReduced() ? '' : s.sweep}`} aria-hidden="true">
          <div className={s.tint} />
          <div className={s.paper} />
          <div className={`wrap ${s.grid}`}>
            {Array.from({ length: 12 }, (_, i) => (
              <i key={i} />
            ))}
          </div>

          {blocks.map(({ box, name, size }, i) => (
            <div key={i} className={s.block} style={{ transform: `translate(${box.x}px, ${box.y}px)`, width: box.w, height: box.h }}>
              <span className={`mono ${s.tag}`}>
                {name} <em>{size}</em>
              </span>
            </div>
          ))}

          {b && info && (
            <>
              {p && (
                <svg className={s.measure} width="100%" height="100%">
                  {[
                    [b.x + b.w / 2, p.y, b.x + b.w / 2, b.y, b.y - p.y],
                    [b.x + b.w / 2, b.y + b.h, b.x + b.w / 2, p.y + p.h, p.y + p.h - b.y - b.h],
                    [p.x, b.y + b.h / 2, b.x, b.y + b.h / 2, b.x - p.x],
                    [b.x + b.w, b.y + b.h / 2, p.x + p.w, b.y + b.h / 2, p.x + p.w - b.x - b.w]
                  ]
                    .filter((l) => l[4] >= 1)
                    .map(([x1, y1, x2, y2, d], i) => (
                      <g key={i}>
                        <line x1={x1} y1={y1} x2={x2} y2={y2} />
                        <text x={(x1 + x2) / 2 + (x1 === x2 ? 6 : 0)} y={(y1 + y2) / 2 + (y1 === y2 ? -6 : 4)} textAnchor={x1 === x2 ? 'start' : 'middle'}>
                          {Math.round(d)}
                        </text>
                      </g>
                    ))}
                  <rect className={s.parentBox} x={p.x} y={p.y} width={p.w} height={p.h} />
                </svg>
              )}
              <div
                className={s.target}
                style={{
                  transform: `translate(${b.x}px, ${b.y}px)`,
                  width: b.w,
                  height: b.h,
                  borderTopWidth: Math.min(info.pad[0], b.h / 2),
                  borderRightWidth: Math.min(info.pad[1], b.w / 2),
                  borderBottomWidth: Math.min(info.pad[2], b.h / 2),
                  borderLeftWidth: Math.min(info.pad[3], b.w / 2)
                }}
              />
              <div className={`mono ${s.tip}`} style={{ transform: `translate(${tipLeft}px, ${tipTop}px)` }}>
                <b>{info.name}</b>
                <span>
                  {Math.round(b.w)} × {Math.round(b.h)}
                </span>
                <span>
                  {T.font}: {info.font}
                </span>
                <span className={s.swatches}>
                  {T.color} <i style={{ background: info.color }} /> {info.color}
                  {info.bg && (
                    <>
                      {' · '}
                      {T.bg} <i style={{ background: info.bg }} /> {info.bg}
                    </>
                  )}
                </span>
                {info.pad.some(Boolean) && (
                  <span>
                    {T.pad}: {info.pad.join(' ')}
                  </span>
                )}
              </div>
            </>
          )}

          <div className={`mono ${s.hud}`}>
            <div className={s.hudHead}>
              <span className={s.dot} /> X-RAY <em>{T.exit}</em>
            </div>
            <dl>
              <div>
                <dt>{T.fps}</dt>
                <dd className={stats.fps >= 50 ? s.good : stats.fps >= 30 ? '' : s.bad}>{stats.fps || '—'}</dd>
              </div>
              <div>
                <dt>{T.nodes}</dt>
                <dd>{stats.nodes.toLocaleString(lang)}</dd>
              </div>
              <div>
                <dt>{T.weight}</dt>
                <dd>{stats.weight}</dd>
              </div>
              <div>
                <dt>{T.blocks}</dt>
                <dd>{stats.blocks}</dd>
              </div>
              <div>
                <dt>{T.view}</dt>
                <dd>{stats.view}</dd>
              </div>
              <div>
                <dt>{T.scroll}</dt>
                <dd>{stats.scroll}%</dd>
              </div>
            </dl>
            {!info && <p className={s.hint}>{touch ? T.hintTouch : T.hint}</p>}
          </div>
        </div>
      )}
    </>
  )
}
