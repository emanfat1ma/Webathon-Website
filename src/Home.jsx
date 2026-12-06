// Home.jsx
import { useCallback, useEffect, useMemo, useState } from 'react'
import { ArrowRight, Calendar, ChevronLeft, ChevronRight, Clock, Instagram, MapPin, Youtube } from 'lucide-react'
import { matches, teams, teamName as tn, news } from './data'
import './Home.css'

// ─── Local hero images (src/assets/images/1..5.jpeg) ──────────────────────
import hero1 from './assets/images/1.jpeg'
import hero2 from './assets/images/2.jpeg'
import hero3 from './assets/images/3.jpeg'
import hero4 from './assets/images/4.jpeg'
import hero5 from './assets/images/5.jpeg'
const HERO_IMAGES = [hero1, hero2, hero3, hero4, hero5]

// Every jpeg in the folder (1..55), sorted by number, reused in a loop for team cards
const found = import.meta.glob('./assets/images/*.jpeg', { eager: true, import: 'default' })
const num = (k) => parseInt(k.match(/(\d+)\.jpeg$/)?.[1]) || 0
const PHOTOS = Object.entries(found).sort((a, b) => num(a[0]) - num(b[0])).map(([, u]) => u)
const photo = (i) => (PHOTOS.length ? PHOTOS[((i % PHOTOS.length) + PHOTOS.length) % PHOTOS.length] : '')

// ─── helpers ──────────────────────────────────────────────────────────────
const fmt = (d) => new Date(d).toLocaleString('en-PK', { dateStyle: 'medium', timeStyle: 'short' })
const total = (q) => (q || []).reduce((a, b) => a + b, 0)

function useCountdown(date) {
  const [now, setNow] = useState(Date.now())
  useEffect(() => { const t = setInterval(() => setNow(Date.now()), 1000); return () => clearInterval(t) }, [])
  const s = Math.max(0, Math.floor((new Date(date) - now) / 1000))
  return [['Days', Math.floor(s / 86400)], ['Hrs', Math.floor(s / 3600) % 24], ['Min', Math.floor(s / 60) % 60], ['Sec', s % 60]]
}

const Section = ({ title, link, linkLabel = 'View all', children }) => (
  <section className="hm-sec hm-wrap">
    <div className="hm-sh">
      <h2>{title}</h2>
      {link && <a href={`#/${link}`} className="hm-more">{linkLabel} <ChevronRight size={16} /></a>}
    </div>
    {children}
  </section>
)

// ─── Hero slider: first 5 news items paired with the 5 local images ───────
const HERO_NEWS = news.slice(0, 5).map((n, i) => ({ ...n, image: HERO_IMAGES[i] || HERO_IMAGES[0] }))
const SLIDE_MS = 6000

function NextMatch() {
  const next = useMemo(
    () => matches.filter((m) => m.status === 'upcoming').sort((a, b) => new Date(a.date) - new Date(b.date))[0],
    []
  )
  const clock = useCountdown(next?.date)
  if (!next) return null
  return (
    <a className="hm-next" href={`#/fixtures/${next.id}`} style={{ textDecoration: 'none' }} aria-label="Next match countdown">
      <span className="vs"><small>Next match</small><b>{tn(next.home)} vs {tn(next.away)}</b></span>
      <span className="cd">{clock.map(([l, v]) => <div key={l}><b>{String(v).padStart(2, '0')}</b><small>{l}</small></div>)}</span>
    </a>
  )
}

function HeroSlider() {
  const [idx, setIdx] = useState(0)
  const count = HERO_NEWS.length || 1
  const next = useCallback(() => setIdx((i) => (i + 1) % count), [count])
  const prev = useCallback(() => setIdx((i) => (i - 1 + count) % count), [count])

  // restarts whenever the slide changes (also when a dot or arrow is used)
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
          <img src={n.image} alt={n.title} loading={i === 0 ? 'eager' : 'lazy'} />
        </div>
      ))}

      <div className="hm-wrap">
        <div className="hm-copy" key={item.id}>
          <span className="hm-cat">{item.cat || 'News'}</span>
          <h1>{item.title}</h1>
          <p>{item.body || item.excerpt || ''}</p>
          <div className="hm-actions">
            <a className="hm-btn" href={`#/news/${item.id}`}>Read more <ArrowRight size={16} /></a>
            <a className="hm-btn ghost" href="#/news">All news</a>
          </div>
        </div>
      </div>

      <NextMatch />

      <button className="hm-arrow l" onClick={prev} aria-label="Previous slide"><ChevronLeft /></button>
      <button className="hm-arrow r" onClick={next} aria-label="Next slide"><ChevronRight /></button>

      <div className="hm-bars" role="tablist" aria-label="Slides">
        {HERO_NEWS.map((n, i) => (
          <button key={n.id} role="tab" aria-selected={i === idx} aria-label={`Go to slide ${i + 1}`}
            className={i < idx ? 'done' : i === idx ? 'on' : ''} onClick={() => setIdx(i)}>
            <i key={i === idx ? `a${idx}` : `b${i}`} />
          </button>
        ))}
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

// ─── Social strip ─────────────────────────────────────────────────────────
function SocialStrip() {
  const socials = [
    { name: 'Instagram', handle: '@pbbf.connect', href: 'https://instagram.com', icon: Instagram, cls: 'ig' },
    { name: 'YouTube', handle: 'PBBF Connect TV', href: 'https://youtube.com', icon: Youtube, cls: 'yt' },
  ]
  return (
    <div className="hm-wrap hm-social">
      {socials.map((s) => {
        const Icon = s.icon
        return (
          <a key={s.name} href={s.href} target="_blank" rel="noreferrer" className={`hm-soc ${s.cls}`}>
            <span className="ic"><Icon size={26} /></span>
            <span><small>Follow on {s.name}</small><b>{s.handle}</b></span>
            <ArrowRight className="go" size={22} />
          </a>
        )
      })}
    </div>
  )
}

// ─── Upcoming matches ─────────────────────────────────────────────────────
function UpcomingMatches() {
  const upcoming = matches
    .filter((m) => m.status === 'upcoming')
    .sort((a, b) => new Date(a.date) - new Date(b.date))
    .slice(0, 4)

  return (
    <Section title="Upcoming matches" link="calendar" linkLabel="View full calendar">
      {upcoming.length === 0 ? (
        <p className="hm-empty">No upcoming matches scheduled.</p>
      ) : (
        <div className="hm-matches">
          {upcoming.map((m) => {
            const d = new Date(m.date)
            return (
              <a key={m.id} href={`#/fixtures/${m.id}`} className="hm-m">
                <div className="dt"><b>{String(d.getDate()).padStart(2, '0')}</b><small>{d.toLocaleString('en', { month: 'short' })}</small></div>
                <span className="ps" aria-hidden="true" />
                <div className="in">
                  <p className="teams" style={{ margin: 0 }}>{tn(m.home)}<i>vs</i>{tn(m.away)}</p>
                  <p className="meta" style={{ margin: 0 }}>
                    <span><Clock size={13} />{d.toLocaleTimeString('en-PK', { timeStyle: 'short' })}</span>
                    <span><MapPin size={13} />{m.venue}</span>
                  </p>
                </div>
                <ChevronRight className="ch" size={20} />
              </a>
            )
          })}
        </div>
      )}
      <div className="hm-cal">
        <a className="hm-btn" href="#/calendar"><Calendar size={16} /> View full calendar</a>
      </div>
    </Section>
  )
}

// ─── Support your team ────────────────────────────────────────────────────
function SupportYourTeam() {
  // 3D tilt + spotlight following the cursor
  const move = (e) => {
    const el = e.currentTarget
    const r = el.getBoundingClientRect()
    const x = (e.clientX - r.left) / r.width
    const y = (e.clientY - r.top) / r.height
    el.style.setProperty('--ry', `${(x - 0.5) * 9}deg`)
    el.style.setProperty('--rx', `${(0.5 - y) * 7}deg`)
    el.style.setProperty('--mx', `${x * 100}%`)
    el.style.setProperty('--my', `${y * 100}%`)
  }
  const leave = (e) => { e.currentTarget.style.setProperty('--rx', '0deg'); e.currentTarget.style.setProperty('--ry', '0deg') }

  return (
    <Section title="Support your team" link="teams">
      <div className="hm-teams">
        {teams.map((t, i) => (
          <a key={t.id} href={`#/teams/${t.id}`} className="hm-t" onMouseMove={move} onMouseLeave={leave}>
            {photo(i * 5 + 3) && <img src={photo(i * 5 + 3)} alt="" loading="lazy" />}
            <span className="n" aria-hidden="true">{String(i + 1).padStart(2, '0')}</span>
            <span className="tx">
              <h3>{t.name}</h3>
              <span className="c">{t.city}</span>
              <span className="v">View team <ChevronRight size={14} /></span>
            </span>
          </a>
        ))}
      </div>
    </Section>
  )
}

// ─── Default export ───────────────────────────────────────────────────────
export default function HomePage({ reg }) {
  return (
    <div className="hm">
      <HeroSlider />
      <ResultsTicker />
      <SocialStrip />
      <UpcomingMatches />
      <SupportYourTeam />
      <div className="hm-end" />
    </div>
  )
}