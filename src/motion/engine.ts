// The ONLY place where Lenis and ScrollTrigger are wired. One Lenis instance,
// one GSAP ticker for the whole app. Browser-only: call initMotion() once.
import gsap from 'gsap'
import { CustomEase } from 'gsap/CustomEase'
import type { Flip as FlipT } from 'gsap/Flip'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { SplitText } from 'gsap/SplitText'
import Lenis from 'lenis'

export { gsap, ScrollTrigger, SplitText }

// Flip is only needed after an interaction (nav pill, lightbox), so it loads
// in the background; callers fall back to no animation until it is there.
let flip: typeof FlipT | null = null
export const getFlip = () => flip
export function loadFlip() {
  return import('gsap/Flip').then((m) => {
    gsap.registerPlugin(m.Flip)
    flip = m.Flip
    return m.Flip
  })
}

export const MQ = {
  desktop: '(min-width: 1024px) and (prefers-reduced-motion: no-preference)',
  // phones / small tablets with motion: their own versions of the big scenes
  phone: '(max-width: 1023px) and (prefers-reduced-motion: no-preference)',
  motion: '(prefers-reduced-motion: no-preference)',
  reduce: '(prefers-reduced-motion: reduce)',
  coarse: '(pointer: coarse)',
  fine: '(pointer: fine) and (prefers-reduced-motion: no-preference)'
}

let lenis: Lenis | null = null
let ready = false

export const isReduced = () => typeof window !== 'undefined' && window.matchMedia(MQ.reduce).matches
export const getLenis = () => lenis

export function initMotion() {
  if (ready || typeof window === 'undefined') return
  ready = true
  gsap.registerPlugin(ScrollTrigger, SplitText, CustomEase)
  CustomEase.create('qw.out', '0.2,0.7,0.2,1')
  CustomEase.create('qw.inOut', '0.65,0,0.35,1')
  CustomEase.create('qw.snap', '0.3,1.4,0.5,1')
  gsap.defaults({ ease: 'qw.out', duration: 0.8 })
  ScrollTrigger.config({ ignoreMobileResize: true })
  // pin by transform: switching to position:fixed registers as a layout shift
  ScrollTrigger.defaults({ pinType: 'transform' })

  // ?lenis=off: native scrolling, for QA comparisons
  if (!isReduced() && new URLSearchParams(location.search).get('lenis') !== 'off') {
    lenis = new Lenis({ lerp: 0.085, wheelMultiplier: 0.9, smoothWheel: true, syncTouch: false })
    lenis.on('scroll', ScrollTrigger.update)
    gsap.ticker.add((t) => lenis?.raf(t * 1000))
    gsap.ticker.lagSmoothing(0)
  }

  // While the page scrolls, decorative CSS animations (pulse rings, blinking
  // cursors, dust) pause: each running one dirties style every frame, which the
  // scroll handlers then pay for. They resume 200 ms after the scroll stops.
  let still = 0
  const root = document.documentElement
  addEventListener(
    'scroll',
    () => {
      if (!still) root.classList.add('is-scrolling')
      clearTimeout(still)
      still = window.setTimeout(() => {
        still = 0
        root.classList.remove('is-scrolling')
      }, 200)
    },
    { passive: true }
  )

  // ScrollTrigger refreshes on load by itself; fonts may settle after that
  document.fonts?.ready.then(requestRefresh)
  window.addEventListener('load', () => setTimeout(() => void loadFlip(), 1200), { once: true })
  ;(window as unknown as { __motionReady: boolean }).__motionReady = true
}

export function headerOffset() {
  return 24
}

// Anchor / programmatic scroll. Reduced motion jumps instantly.
export function scrollToTarget(target: string | number | HTMLElement, opts: { immediate?: boolean; duration?: number } = {}) {
  const el = typeof target === 'string' ? document.querySelector<HTMLElement>(target) : target
  if (el === null) return
  if (lenis && !opts.immediate && !isReduced()) {
    lenis.scrollTo(el as HTMLElement | number, { offset: typeof el === 'number' ? 0 : -headerOffset(), duration: opts.duration ?? 1.1, easing: (t) => 1 - Math.pow(1 - t, 4) })
  } else {
    const y = typeof el === 'number' ? el : el.getBoundingClientRect().top + window.scrollY - headerOffset()
    if (lenis) lenis.scrollTo(y, { immediate: true, force: true })
    else window.scrollTo({ top: y, behavior: 'instant' as ScrollBehavior })
  }
}

let locks = 0
export function lockScroll() {
  if (locks++ > 0) return
  const gap = window.innerWidth - document.documentElement.clientWidth
  document.documentElement.style.setProperty('--scrollbar-gap', `${gap}px`)
  document.documentElement.classList.add('scroll-locked')
  lenis?.stop()
}
export function unlockScroll() {
  if (--locks > 0) return
  document.documentElement.classList.remove('scroll-locked')
  document.documentElement.style.removeProperty('--scrollbar-gap')
  lenis?.start()
}

// Many things want a re-measure around load (fonts, late-hydrated blocks).
// A refresh re-lays-out the whole page, so requests within 150 ms coalesce.
let refreshTimer = 0
export function requestRefresh() {
  clearTimeout(refreshTimer)
  refreshTimer = window.setTimeout(() => ScrollTrigger.refresh(), 150)
}

// Wait for fonts + decoded images in a container, then refresh triggers.
// Only eager images count: a lazy one below the fold never loads by itself, so
// waiting on it would hang the page transition. The wait is capped either way.
export async function refreshWhenReady(root?: HTMLElement | null, cap = 900) {
  const settle = (async () => {
    await document.fonts?.ready
    const imgs = root ? [...root.querySelectorAll('img')].filter((i) => i.loading !== 'lazy') : []
    await Promise.all(
      imgs.slice(0, 12).map((i) =>
        i.complete
          ? i.decode?.().catch(() => {})
          : new Promise((r) => {
              i.addEventListener('load', r, { once: true })
              i.addEventListener('error', r, { once: true })
            })
      )
    )
  })().catch(() => {})
  await Promise.race([settle, new Promise((r) => setTimeout(r, cap))])
  ScrollTrigger.refresh()
}
