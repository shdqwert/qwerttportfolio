import { useEffect } from 'react'
import { marks } from '../../content/shared'
import { gsap, MQ } from '../../motion/engine'
import s from './TouchFx.module.css'

// Phone/tablet counterpart of the desktop Cursor (coarse pointer + motion only).
//  · Tap stamp: every tap punches a ring of holes where the finger lands.
//  · Haptics: a short tick on buttons and links (Android; iOS ignores it).
//  · Tilt: --tilt-x / --tilt-y (-1…1) on <html>, from the gyroscope where the
//    browser gives it freely, otherwise from where the finger rests on screen.
//    [data-tilt] elements turn that into a parallax shift (base.css).
//  iOS hides the gyroscope behind a permission prompt; it is only asked for
//  when the visitor taps an element marked [data-tilt-ask] (the hero mark).
//  · Jelly: screenshots lean and stretch with the scroll speed, then settle.
//  · Shake the phone: punched holes rain down, bounce and gather into the q.
//    (A 'qw:shake' window event fires it too, for QA.)
const TAP_TARGET = 'a, button, [role="button"], summary, label'

export default function TouchFx() {
  useEffect(() => {
    const mq = window.matchMedia(`${MQ.coarse} and ${MQ.motion}`)
    if (!mq.matches) return
    const root = document.documentElement
    root.classList.add('touch-fx')

    const layer = document.createElement('div')
    layer.className = s.layer
    layer.setAttribute('aria-hidden', 'true')
    document.body.appendChild(layer)

    // ---- tilt -------------------------------------------------------------
    const tilt = { x: 0, y: 0 }
    const apply = () => {
      root.style.setProperty('--tilt-x', tilt.x.toFixed(3))
      root.style.setProperty('--tilt-y', tilt.y.toFixed(3))
    }
    const toX = gsap.quickTo(tilt, 'x', { duration: 0.9, ease: 'power3.out', onUpdate: apply })
    const toY = gsap.quickTo(tilt, 'y', { duration: 0.9, ease: 'power3.out', onUpdate: apply })
    let gyro = false
    let base: { b: number; g: number } | null = null
    const orient = (e: DeviceOrientationEvent) => {
      if (e.beta == null || e.gamma == null) return
      gyro = true
      // relative to how the phone was held when the page started listening
      base ??= { b: e.beta, g: e.gamma }
      toX(gsap.utils.clamp(-1, 1, (e.gamma - base.g) / 18))
      toY(gsap.utils.clamp(-1, 1, (e.beta - base.b) / 18))
    }
    const listenGyro = () => window.addEventListener('deviceorientation', orient, { passive: true })
    type Ask = { requestPermission?: () => Promise<'granted' | 'denied'> }
    const needsAsk = typeof (window.DeviceOrientationEvent as unknown as Ask | undefined)?.requestPermission === 'function'
    if (!needsAsk) listenGyro()
    let asked = false
    const offJelly = jelly()
    const shaker = shake(layer)
    const motionAsk = (window.DeviceMotionEvent as unknown as Ask | undefined)?.requestPermission
    if (typeof motionAsk !== 'function') shaker.listen()

    // finger fallback: while a finger rests, the scene leans toward it
    const lean = (e: PointerEvent) => {
      if (gyro || e.pointerType === 'mouse') return
      toX((e.clientX / innerWidth - 0.5) * 2)
      toY((e.clientY / innerHeight - 0.5) * 2)
    }
    const settle = () => {
      if (gyro) return
      toX(0)
      toY(0)
    }

    // ---- tap stamp + haptics ------------------------------------------------
    let last = 0
    const down = (e: PointerEvent) => {
      if (e.pointerType === 'mouse') return
      lean(e)
      const now = performance.now()
      if (now - last < 60) return
      last = now
      const t = e.target as Element | null
      const hit = t?.closest(TAP_TARGET)

      if (needsAsk && !asked && t?.closest('[data-tilt-ask]')) {
        asked = true
        ;(window.DeviceOrientationEvent as unknown as Required<Ask>)
          .requestPermission()
          .then((r) => r === 'granted' && listenGyro())
          .catch(() => {})
        if (typeof motionAsk === 'function')
          motionAsk
            .call(window.DeviceMotionEvent)
            .then((r) => r === 'granted' && shaker.listen())
            .catch(() => {})
      }

      const stamp = document.createElement('span')
      stamp.className = `${s.stamp} ${hit ? s.strong : ''}`
      stamp.style.left = `${e.clientX}px`
      stamp.style.top = `${e.clientY}px`
      stamp.innerHTML = '<i></i>'.repeat(8)
      layer.appendChild(stamp)
      setTimeout(() => stamp.remove(), 650)
      // safety: never let stamps pile up
      const stamps = layer.querySelectorAll(`.${s.stamp}`)
      if (stamps.length > 6) stamps[0].remove()

      if (hit && 'vibrate' in navigator) {
        try {
          navigator.vibrate(8)
        } catch {
          /* blocked by the browser: fine */
        }
      }
    }

    window.addEventListener('pointerdown', down, { passive: true })
    window.addEventListener('pointermove', lean, { passive: true })
    window.addEventListener('pointerup', settle, { passive: true })
    window.addEventListener('pointercancel', settle, { passive: true })
    return () => {
      window.removeEventListener('pointerdown', down)
      window.removeEventListener('pointermove', lean)
      window.removeEventListener('pointerup', settle)
      window.removeEventListener('pointercancel', settle)
      window.removeEventListener('deviceorientation', orient)
      offJelly()
      shaker.off()
      layer.remove()
      root.classList.remove('touch-fx')
      root.style.removeProperty('--tilt-x')
      root.style.removeProperty('--tilt-y')
    }
  }, [])
  return null
}

const buzz = (p: number | number[]) => {
  if (!('vibrate' in navigator)) return
  try {
    navigator.vibrate(p)
  } catch {
    /* blocked by the browser: fine */
  }
}

// ---- jelly ------------------------------------------------------------------
// Only images inside .shot frames that are on screen get written to (an
// IntersectionObserver keeps that set small), straight to style.transform —
// no CSS variable on <html>, so the rest of the page is never restyled.
function jelly() {
  const vis = new Set<HTMLElement>()
  const io = new IntersectionObserver((es) =>
    es.forEach((e) => {
      const t = e.target as HTMLElement
      if (e.isIntersecting) vis.add(t)
      else {
        vis.delete(t)
        t.style.transform = ''
      }
    })
  )
  const seen = new WeakSet<Element>()
  const watch = () =>
    document.querySelectorAll('.shot img').forEach((img) => {
      if (seen.has(img)) return
      seen.add(img)
      io.observe(img)
    })
  watch()
  // new pages bring new screenshots
  let rewatch = 0
  const mo = new MutationObserver(() => {
    clearTimeout(rewatch)
    rewatch = window.setTimeout(watch, 300)
  })
  mo.observe(document.getElementById('main') || document.body, { childList: true, subtree: true })

  const v = { k: 0 }
  const write = () => {
    const a = Math.abs(v.k)
    // the zoom grows with the lean, so the skewed image never shows its frame
    const t = a < 0.02 ? '' : `skewY(${v.k.toFixed(2)}deg) scale(${(1 + a * 0.03).toFixed(4)})`
    vis.forEach((el) => (el.style.transform = t))
  }
  const to = gsap.quickTo(v, 'k', { duration: 0.55, ease: 'power3.out', onUpdate: write })
  let lastY = scrollY
  let lastT = performance.now()
  let idle = 0
  const onScroll = () => {
    const now = performance.now()
    const vel = ((scrollY - lastY) / Math.max(16, now - lastT)) * 1000
    lastY = scrollY
    lastT = now
    to(gsap.utils.clamp(-4, 4, -vel / 450))
    clearTimeout(idle)
    idle = window.setTimeout(() => to(0), 90)
  }
  addEventListener('scroll', onScroll, { passive: true })
  return () => {
    removeEventListener('scroll', onScroll)
    clearTimeout(idle)
    clearTimeout(rewatch)
    io.disconnect()
    mo.disconnect()
    vis.forEach((el) => (el.style.transform = ''))
  }
}

// ---- shake ------------------------------------------------------------------
// Three sharp jolts within ~0.6 s count as a shake; one burst per 3.5 s.
function shake(layer: HTMLElement) {
  let prev: { x: number; y: number; z: number } | null = null
  let hits = 0
  let hitT = 0
  let lastBurst = -1e9
  let on = false
  const fire = () => {
    const now = performance.now()
    if (now - lastBurst < 3500) return
    lastBurst = now
    burst(layer)
  }
  const motion = (e: DeviceMotionEvent) => {
    const a = e.accelerationIncludingGravity
    if (!a || a.x == null || a.y == null || a.z == null) return
    if (prev) {
      const d = Math.abs(a.x - prev.x) + Math.abs(a.y - prev.y) + Math.abs(a.z - prev.z)
      if (d > 26) {
        const now = performance.now()
        if (now - hitT > 600) hits = 0
        hits++
        hitT = now
        if (hits >= 3) {
          hits = 0
          fire()
        }
      }
    }
    prev = { x: a.x, y: a.y, z: a.z }
  }
  addEventListener('qw:shake', fire)
  return {
    listen() {
      if (on) return
      on = true
      addEventListener('devicemotion', motion, { passive: true })
    },
    off() {
      removeEventListener('devicemotion', motion)
      removeEventListener('qw:shake', fire)
    }
  }
}

// Holes rain from above and bounce on the bottom edge; then the q's own holes
// jump up into the letter while the dark ones drain away; the q pulses, pops.
function burst(layer: HTMLElement) {
  const W = innerWidth
  const H = innerHeight
  const cell = Math.min(26, Math.round(W / 15))
  const size = cell - 4
  const slots: { x: number; y: number }[] = []
  marks.q.forEach((row, r) =>
    row.split('').forEach((c, col) => {
      if (c === '1') slots.push({ x: W / 2 + (col - 3) * cell - size / 2, y: H / 2 + (r - 3) * cell - size / 2 })
    })
  )
  const box = document.createElement('div')
  box.className = s.rain
  const dots = Array.from({ length: slots.length + 22 }, (_, i) => {
    const d = document.createElement('i')
    if (i >= slots.length) d.className = s.decoy
    d.style.width = d.style.height = `${size}px`
    box.appendChild(d)
    return d
  })
  layer.appendChild(box)
  buzz([12, 60, 12, 60, 24])

  const q = dots.slice(0, slots.length)
  const tl = gsap.timeline({ onComplete: () => box.remove() })
  dots.forEach((d) => {
    const x0 = Math.random() * (W - size)
    tl.fromTo(
      d,
      { x: x0, y: -40 - Math.random() * H * 0.5, scale: 0.6 + Math.random() * 0.8 },
      { x: x0 + (Math.random() - 0.5) * 80, y: H - size - 8 - Math.random() * 60, duration: 0.9 + Math.random() * 0.6, ease: 'bounce.out' },
      Math.random() * 0.35
    )
  })
  tl.addLabel('gather', 1.6)
  dots.forEach((d, i) => {
    if (i < slots.length) tl.to(d, { x: slots[i].x, y: slots[i].y, scale: 1, duration: 0.7, ease: 'back.out(1.6)' }, `gather+=${i * 0.025}`)
    else tl.to(d, { y: `+=${H * 0.4}`, autoAlpha: 0, duration: 0.6, ease: 'power2.in' }, `gather+=${Math.random() * 0.3}`)
  })
  tl.call(() => buzz(18), [], 'gather+=0.9')
  tl.to(q, { scale: 1.35, duration: 0.18, ease: 'power2.out', stagger: { each: 0.01, from: 'center' } }, '+=0.5')
  tl.to(q, { scale: 0, autoAlpha: 0, duration: 0.35, ease: 'power3.in', stagger: { each: 0.012, from: 'random' } })
}
