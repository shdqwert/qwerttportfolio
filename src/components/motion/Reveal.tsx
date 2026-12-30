import { useGSAP } from '../../motion/useMotion'
import { createElement, useRef, type CSSProperties, type ReactNode } from 'react'
import { gsap, MQ, SplitText } from '../../motion/engine'
import { rnd } from '../../motion/hooks'

type Variant = 'rise' | 'clip' | 'rule' | 'mask' | 'track' | 'side' | 'fade'

type Props = {
  as?: string
  variant?: Variant
  children?: ReactNode
  className?: string
  style?: CSSProperties
  /** CSS selector of the pieces to animate inside; default: direct children (or the element itself for mask/track/clip) */
  targets?: string
  stagger?: number
  delay?: number
  start?: string
  id?: string
  'aria-label'?: string
  'aria-labelledby'?: string
  role?: string
}

// Triggered once at `top 82%`, never replays. Content is in the DOM and
// visible without JS; GSAP only sets the from-state when motion is allowed.
export default function Reveal({ as = 'div', variant = 'rise', children, className, style, targets, stagger = 0.07, delay = 0, start = 'top 82%', ...rest }: Props) {
  const ref = useRef<HTMLElement>(null)

  useGSAP(
    () => {
      const el = ref.current
      if (!el) return
      const mm = gsap.matchMedia()
      mm.add(MQ.motion, (ctx) => {
        const st = { trigger: el, start, once: true }
        const kids = targets ? gsap.utils.toArray<HTMLElement>(targets, el) : (Array.from(el.children) as HTMLElement[])
        switch (variant) {
          case 'rise':
            gsap.from(kids.length ? kids : el, { y: 24, autoAlpha: 0, duration: 0.8, stagger, delay, ease: 'qw.out', scrollTrigger: st })
            break
          case 'fade':
            gsap.from(kids.length ? kids : el, { autoAlpha: 0, duration: 0.8, stagger, delay, scrollTrigger: st })
            break
          case 'side':
            gsap.from(kids.length ? kids : el, { x: (i: number) => (i % 2 ? 60 : -60), autoAlpha: 0, duration: 0.9, stagger, delay, ease: 'qw.out', scrollTrigger: st })
            break
          case 'clip': {
            const t = kids.length && targets ? kids : [el]
            gsap.fromTo(t, { clipPath: 'inset(100% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1, stagger, delay, ease: 'qw.inOut', scrollTrigger: st, clearProps: 'clipPath' })
            break
          }
          case 'rule': {
            const rules = gsap.utils.toArray<HTMLElement>('[data-rule]', el)
            const rises = gsap.utils.toArray<HTMLElement>('[data-rise]', el)
            const tl = gsap.timeline({ scrollTrigger: st, delay })
            tl.from(rules, { scaleX: 0, transformOrigin: '0 50%', duration: 0.8, stagger: 0.09, ease: 'qw.out' })
            if (rises.length) tl.from(rises, { y: 16, autoAlpha: 0, duration: 0.7, stagger: 0.09 }, 0.25)
            break
          }
          case 'mask': {
            // Line splitting measures layout, so it waits until the heading is
            // about a screen away — keeps it out of the load-time work.
            const split = () =>
              SplitText.create(el, {
                type: 'lines',
                mask: 'lines',
                aria: 'none',
                autoSplit: true,
                linesClass: 'split-line',
                onSplit(self) {
                  return gsap.from(self.lines, { yPercent: 105, duration: 0.9, stagger: 0.08, delay, ease: 'qw.out', scrollTrigger: st })
                }
              })
            const io = new IntersectionObserver(
              (es) => {
                if (!es.some((e) => e.isIntersecting)) return
                io.disconnect()
                ctx.add(split)
              },
              { rootMargin: '100% 0px' }
            )
            io.observe(el)
            return () => io.disconnect()
          }
          case 'track': {
            // phones: the letters come in from all over the screen, spinning,
            // and lock into the word as it scrolls up (scrubbed, so it can be
            // played back and forth with the thumb)
            if (el.tagName === 'H2' && window.matchMedia(MQ.phone).matches) {
              const sp = SplitText.create(el, { type: 'chars', aria: 'auto' })
              const W = innerWidth
              gsap.fromTo(
                sp.chars,
                {
                  x: (i: number) => (rnd(i, 3) - 0.5) * W * 1.1,
                  y: (i: number) => 90 + rnd(i, 7) * 160,
                  rotate: (i: number) => (rnd(i, 5) - 0.5) * 220,
                  scale: (i: number) => 0.4 + rnd(i, 9) * 1.4,
                  autoAlpha: 0
                },
                { x: 0, y: 0, rotate: 0, scale: 1, autoAlpha: 1, ease: 'power3.out', stagger: { each: 0.04, from: 'random' }, scrollTrigger: { trigger: el, start: 'top 100%', end: 'top 45%', scrub: 0.6 } }
              )
              return () => sp.revert()
            }
            gsap.from(el, { letterSpacing: '0.03em', y: 24, autoAlpha: 0, duration: 1, delay, ease: 'qw.out', scrollTrigger: st })
            break
          }
        }
      })
    },
    { scope: ref }
  )

  // eslint-disable-next-line react/refs
  return createElement(as, { ref, className, style, ...rest }, children)
}
