import Reveal from '../../../components/motion/Reveal'
import { useBydText } from '../../../content/pages/byd'
import home from '../Home.module.css'
import Spin from './Spin'
import Trailer from './v/Trailer'
import s from './Byd.module.css'

// Case 03 on the home page: the car on a turntable, rendered frame by frame in
// Blender and turned by scroll, then the 43-second film.
export default function BydHome() {
  const t = useBydText()
  return (
    <section id="case-03" className={s.byd} aria-label={t.title}>
      <div className={`wrap ${s.head}`}>
        <div className={`mono ${home.caseMeta} muted`}>
          <span>{t.index}</span>
          <span>{t.meta}</span>
        </div>
        <Reveal as="h2" variant="track" className={`${home.caseTitle} ${s.title}`}>
          {t.title}
        </Reveal>
        <Reveal as="p" variant="mask" className={home.caseLead}>
          {t.lead}
        </Reveal>
        <Reveal as="dl" className={`${home.facts} ${s.facts}`} stagger={0.08}>
          {t.facts.map(([a, b]) => (
            <div key={a}>
              <dt className="mono muted">{a}</dt>
              <dd>{b}</dd>
            </div>
          ))}
        </Reveal>
      </div>

      <Spin />
      <div className={s.filmBlock}>
        <Trailer />
      </div>
      <div className="wrap">
        <p className={`mono muted ${s.credit}`}>{t.credit}</p>
      </div>
    </section>
  )
}
