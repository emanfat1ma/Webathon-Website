// Home.jsx
import { useCallback, useEffect, useState } from 'react'
import { ArrowRight, ChevronLeft, ChevronRight, Clock, MapPin } from 'lucide-react'
import { matches, teams, teamName as tn, news } from './data'
import './Home.css'

// ─── Hero images (src/assets/images/1..5.jpeg) ────────────────────────────
import hero1 from './assets/images/1.jpeg'
import hero2 from './assets/images/2.jpeg'
import hero3 from './assets/images/3.jpeg'
import hero4 from './assets/images/4.jpeg'
import hero5 from './assets/images/5.jpeg'
const HERO_IMAGES = [hero1, hero2, hero3, hero4, hero5]

// "Support your team" images: src/assets/images/6.png, 7.png, 8.png (repeat if there are more teams)
const sec = import.meta.glob('./assets/images/{6,7,8}.png', { eager: true, import: 'default' })
const TEAM_IMGS = ['6', '7', '8'].map((n) => sec[`./assets/images/${n}.png`]).filter(Boolean)
const fallback = import.meta.glob('./assets/images/*.jpeg', { eager: true, import: 'default' })
const FALLBACK = Object.values(fallback)
const teamImg = (i) => (TEAM_IMGS.length ? TEAM_IMGS[i % TEAM_IMGS.length] : FALLBACK.length ? FALLBACK[(i * 5 + 3) % FALLBACK.length] : '')

// ─── helpers ──────────────────────────────────────────────────────────────
const total = (q) => (q || []).reduce((a, b) => a + b, 0)
const pad = (n) => String(n).padStart(2, '0')

const Section = ({ title, kicker, link, linkLabel = 'View all', children }) => (
  <section className="hm-sec hm-wrap">
    <div className="hm-sh">
      <div>
        {kicker && <span className="hm-kicker">{kicker}</span>}
        <h2>{title}</h2>
      </div>
      {link && <a href={`#/${link}`} className="hm-more">{linkLabel} <ChevronRight size={16} /></a>}
    </div>
    {children}
  </section>
)

// ─── Hero slider ──────────────────────────────────────────────────────────
const HERO_NEWS = news.slice(0, 5).map((n, i) => ({ ...n, image: HERO_IMAGES[i] || HERO_IMAGES[0] }))
const SLIDE_MS = 6000

function HeroSlider() {
  const [idx, setIdx] = useState(0)
  const count = HERO_NEWS.length || 1
  const next = useCallback(() => setIdx((i) => (i + 1) % count), [count])
  const prev = useCallback(() => setIdx((i) => (i - 1 + count) % count), [count])

  useEffect(() => {
    const t = setTimeout(next, SLIDE_MS)
    return () => clearTimeout(t)
  }, [idx, next])

  if (!HERO_NEWS.length) return null
  const item = HERO_NEWS[idx]

  return (
    <div className="hm-hero">
      {HERO_NEWS.map((n, i) => (
        <div key={n.id} className={`hm-slide ${i === idx ? 'on' : ''}`} aria-hidden={i !== idx}>
          <img src={n.image} alt="" loading={i === 0 ? 'eager' : 'lazy'} />
        </div>
      ))}

      <div className="hm-wrap hm-hero-in">
        <div className="hm-copy" key={item.id}>
          <span className="hm-cat">{item.cat || 'News'}</span>
          <h1>{item.title}</h1>
          <p>{item.body || item.excerpt || ''}</p>
          <div className="hm-actions">
            <a className="hm-btn" href={`#/news/${item.id}`}>Read story <ArrowRight size={16} /></a>
            <a className="hm-link" href="#/news">All news</a>
          </div>
        </div>
      </div>

      <div className="hm-wrap hm-ctrl">
        <div className="hm-bars" role="tablist" aria-label="Slides">
          {HERO_NEWS.map((n, i) => (
            <button key={n.id} role="tab" aria-selected={i === idx} aria-label={`Go to slide ${i + 1}`}
              className={i < idx ? 'done' : i === idx ? 'on' : ''} onClick={() => setIdx(i)}>
              <i key={i === idx ? `a${idx}` : `b${i}`} />
            </button>
          ))}
        </div>
        <span className="hm-count" aria-hidden="true">{pad(idx + 1)} / {pad(count)}</span>
        <div className="hm-arrows">
          <button onClick={prev} aria-label="Previous slide"><ChevronLeft size={20} /></button>
          <button onClick={next} aria-label="Next slide"><ChevronRight size={20} /></button>
        </div>
      </div>
    </div>
  )
}

// ─── Results ticker ───────────────────────────────────────────────────────
function ResultsTicker() {
  const done = matches.filter((m) => m.status === 'final').slice(0, 8)
  if (!done.length) return null
  return (
    <div className="hm-ticker" aria-hidden="true">
      <div className="tr">
        {[0, 1].map((g) => (
          <span className="grp" key={g}>
            {done.map((m) => (
              <span key={m.id + g}><span className="fin">Final</span> {tn(m.home)} <b>{total(m.home_q)} - {total(m.away_q)}</b> {tn(m.away)}</span>
            ))}
          </span>
        ))}
      </div>
    </div>
  )
}

// ─── Upcoming matches: horizontal timeline ────────────────────────────────
function UpcomingMatches() {
  const upcoming = matches
    .filter((m) => m.status !== 'final' && new Date(m.date) >= new Date())
    .sort((a, b) => new Date(a.date) - new Date(b.date))
    .slice(0, 6)

  return (
    <Section kicker="Fixtures" title="Upcoming matches" link="calendar" linkLabel="Full calendar">
      {upcoming.length === 0 ? (
        <p className="hm-empty">No upcoming matches scheduled.</p>
      ) : (
        <ol className="hm-tl" tabIndex={0} aria-label="Upcoming matches timeline, scrolls sideways">
          {upcoming.map((m, i) => {
            const d = new Date(m.date)
            return (
              <li key={m.id} className={i === 0 ? 'first' : ''}>
                <div className="when">
                  <b>{pad(d.getDate())}</b>
                  <span>{d.toLocaleString('en', { month: 'short' })}</span>
                  {i === 0 && <em>Next</em>}
                </div>
                <span className="dot" aria-hidden="true" />
                <a href={`#/fixtures/${m.id}`} className="card">
                  <p className="teams">{tn(m.home)}<i>vs</i>{tn(m.away)}</p>
                  <p className="meta">
                    <span><Clock size={13} />{d.toLocaleTimeString('en-PK', { timeStyle: 'short' })}</span>
                    <span><MapPin size={13} />{m.venue}</span>
                  </p>
                </a>
              </li>
            )
          })}
        </ol>
      )}
    </Section>
  )
}

// ─── Support your team (6.png, 7.png, 8.png) ──────────────────────────────
function SupportYourTeam() {
  const move = (e) => {
    const el = e.currentTarget
    const r = el.getBoundingClientRect()
    const x = (e.clientX - r.left) / r.width
    const y = (e.clientY - r.top) / r.height
    el.style.setProperty('--ry', `${(x - 0.5) * 7}deg`)
    el.style.setProperty('--rx', `${(0.5 - y) * 5}deg`)
    el.style.setProperty('--mx', `${x * 100}%`)
    el.style.setProperty('--my', `${y * 100}%`)
  }
  const leave = (e) => { e.currentTarget.style.setProperty('--rx', '0deg'); e.currentTarget.style.setProperty('--ry', '0deg') }

  return (
    <Section kicker="Pick a side" title="Support your team" link="teams">
      <div className="hm-teams">
        {teams.map((t, i) => (
          <a key={t.id} href={`#/teams/${t.id}`} className="hm-t" onMouseMove={move} onMouseLeave={leave}>
            {teamImg(i) && <img src={teamImg(i)} alt="" loading="lazy" />}
            <span className="n" aria-hidden="true">{pad(i + 1)}</span>
            <span className="tx">
              <span className="c"><MapPin size={12} />{t.city}</span>
              <h3>{t.name}</h3>
              <span className="v">View team <ChevronRight size={14} /></span>
            </span>
          </a>
        ))}
      </div>
    </Section>
  )
}

export default function HomePage() {
  return (
    <div className="hm">
      <HeroSlider />
      <ResultsTicker />
      <UpcomingMatches />
      <SupportYourTeam />
      <div className="hm-end" />
    </div>
  )
}