import { useEffect, useState, useCallback } from 'react'
import {
  ChevronRight, ChevronLeft, Calendar, Clock,
  Instagram, Youtube, Trophy, ArrowRight, MapPin, Radio
} from 'lucide-react'
import { matches, teams, teamName as tn, news } from './data'

import hero1 from './assets/images/1.jpeg'
import hero2 from './assets/images/2.jpeg'
import hero3 from './assets/images/3.jpeg'
import hero4 from './assets/images/4.jpeg'
import hero5 from './assets/images/5.jpeg'

const HERO_IMAGES = [hero1, hero2, hero3, hero4, hero5]

const fmt = (d) =>
  new Date(d).toLocaleString('en-PK', { dateStyle: 'medium', timeStyle: 'short' })

const Badge = ({ children, live }) => (
  <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-bold uppercase tracking-wide ${
    live ? 'bg-red-600 text-white' : 'bg-hoop/15 text-hoop'
  }`}>{children}</span>
)

const Btn = ({ href, onClick, children, ghost }) => {
  const c = `inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-bold transition ${
    ghost ? 'border border-white/25 hover:bg-white/10' : 'bg-hoop text-ink hover:brightness-110'
  }`
  return href ? <a href={href} className={c}>{children}</a> : <button onClick={onClick} className={c}>{children}</button>
}

const Section = ({ title, link, linkLabel = 'View all', children, tight }) => (
  <section className={`mx-auto max-w-6xl px-4 ${tight ? 'py-5' : 'py-7'}`}>
    <div className="mb-3 flex items-end justify-between gap-3">
      <h2 className="font-display text-2xl uppercase tracking-wide sm:text-3xl">{title}</h2>
      {link && (
        <a href={`#/${link}`} className="flex items-center text-xs font-semibold text-hoop">
          {linkLabel} <ChevronRight size={14} />
        </a>
      )}
    </div>
    {children}
  </section>
)

/* ── Hero ── */
const HERO_NEWS = news.slice(0, 5).map((n, i) => ({
  ...n,
  image: HERO_IMAGES[i] || HERO_IMAGES[0],
}))

function HeroSlider() {
  const [idx, setIdx] = useState(0)
  const count = HERO_NEWS.length || 1
  const next = useCallback(() => setIdx((i) => (i + 1) % count), [count])
  const prev = useCallback(() => setIdx((i) => (i - 1 + count) % count), [count])

  useEffect(() => {
    const t = setInterval(next, 6000)
    return () => clearInterval(t)
  }, [next])

  if (!HERO_NEWS.length) return null
  const item = HERO_NEWS[idx]

  return (
    <div className="relative h-[440px] w-full overflow-hidden bg-ink sm:h-[540px]">
      {HERO_NEWS.map((n, i) => (
        <div key={n.id} className={`absolute inset-0 transition-opacity duration-700 ${i === idx ? 'opacity-100' : 'opacity-0'}`}>
          <img src={n.image} alt={n.title} className="h-full w-full object-cover" loading={i === 0 ? 'eager' : 'lazy'} />
          <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/70 to-ink/20" />
          <div className="absolute inset-0 bg-gradient-to-r from-ink/80 to-transparent" />
        </div>
      ))}

      <div className="relative z-10 mx-auto flex h-full max-w-6xl flex-col justify-end px-4 pb-10 sm:pb-14">
        <div className="max-w-2xl space-y-3">
          <Badge>{item.cat || 'News'}</Badge>
          <h1 className="font-display text-3xl uppercase leading-none sm:text-5xl">{item.title}</h1>
          <p className="max-w-xl text-sm text-white/75 line-clamp-2 sm:text-base">{item.body || item.excerpt || ''}</p>
          <div className="flex flex-wrap items-center gap-2 pt-1">
            <Btn href={`#/news/${item.id}`}>Read more <ArrowRight size={14} /></Btn>
            <Btn href="#/news" ghost>All news</Btn>
          </div>
        </div>
      </div>

      <button onClick={prev} aria-label="Previous" className="absolute left-3 top-1/2 z-20 -translate-y-1/2 rounded-full bg-black/40 p-1.5 text-white backdrop-blur hover:bg-black/60"><ChevronLeft size={18} /></button>
      <button onClick={next} aria-label="Next" className="absolute right-3 top-1/2 z-20 -translate-y-1/2 rounded-full bg-black/40 p-1.5 text-white backdrop-blur hover:bg-black/60"><ChevronRight size={18} /></button>

      <div className="absolute bottom-3 left-1/2 z-20 flex -translate-x-1/2 gap-1.5">
        {HERO_NEWS.map((_, i) => (
          <button key={i} onClick={() => setIdx(i)} aria-label={`Slide ${i + 1}`}
            className={`h-1.5 rounded-full transition-all ${i === idx ? 'w-6 bg-hoop' : 'w-1.5 bg-white/40 hover:bg-white/70'}`} />
        ))}
      </div>
    </div>
  )
}

/* ── Social strip ── */
function SocialStrip() {
  const socials = [
    { name: 'Instagram', handle: '@pbbf.connect', href: 'https://instagram.com', icon: Instagram, grad: 'from-pink-600 via-red-500 to-yellow-500' },
    { name: 'YouTube', handle: 'PBBF Connect TV', href: 'https://youtube.com', icon: Youtube, grad: 'from-red-600 to-red-800' },
  ]
  return (
    <section className="mx-auto max-w-6xl px-4 py-4">
      <div className="grid gap-3 sm:grid-cols-2">
        {socials.map((s) => {
          const Icon = s.icon
          return (
            <a key={s.name} href={s.href} target="_blank" rel="noreferrer"
              className={`group flex items-center gap-3 rounded-xl bg-gradient-to-r ${s.grad} p-3 text-white transition hover:brightness-110`}>
              <div className="grid h-9 w-9 place-items-center rounded-full bg-black/25"><Icon size={18} /></div>
              <div className="min-w-0">
                <p className="text-[10px] font-bold uppercase tracking-widest opacity-80">Follow on {s.name}</p>
                <p className="truncate text-sm font-bold">{s.handle}</p>
              </div>
              <ArrowRight className="ml-auto opacity-70 transition group-hover:translate-x-1" size={16} />
            </a>
          )
        })}
      </div>
    </section>
  )
}

/* ── Upcoming matches as timeline ── */
function UpcomingTimeline() {
  const upcoming = matches
    .filter((m) => m.status === 'upcoming')
    .sort((a, b) => new Date(a.date) - new Date(b.date))
    .slice(0, 4)

  if (!upcoming.length) return null

  return (
    <Section title="Upcoming matches" link="calendar" linkLabel="Full calendar" tight>
      <div className="relative overflow-x-auto pb-3">
        <div className="absolute left-4 right-4 top-7 h-px bg-gradient-to-r from-transparent via-hoop/40 to-transparent" />
        <div className="relative flex min-w-max gap-4">
          {upcoming.map((m, i) => (
            <a key={m.id} href={`#/fixtures/${m.id}`}
              className="group flex w-52 shrink-0 flex-col items-start">
              <div className="mb-2 flex w-full items-center gap-2">
                <div className="h-3 w-3 rounded-full bg-hoop ring-4 ring-ink transition group-hover:scale-125" />
                <span className="text-[10px] font-bold uppercase tracking-widest text-hoop">
                  {new Date(m.date).toLocaleDateString('en-PK', { day: 'numeric', month: 'short' })}
                </span>
              </div>
              <div className="w-full rounded-xl border border-white/10 bg-card p-3 transition group-hover:-translate-y-0.5 group-hover:border-hoop/60">
                <p className="text-sm font-bold leading-tight">{tn(m.home)} <span className="text-white/40">vs</span> {tn(m.away)}</p>
                <p className="mt-1 flex items-center gap-1 text-[11px] text-white/55"><Clock size={11} /> {fmt(m.date)}</p>
                <p className="mt-0.5 flex items-center gap-1 text-[11px] text-white/55"><MapPin size={11} /> {m.venue}</p>
              </div>
            </a>
          ))}
        </div>
      </div>
      <div className="mt-3">
        <Btn href="#/calendar" ghost><Calendar size={14} /> View full calendar</Btn>
      </div>
    </Section>
  )
}

/* ── Support your team (cooler) ── */
function SupportYourTeam() {
  return (
    <Section title="Support your team" link="teams" tight>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-3">
        {teams.map((t, i) => (
          <a key={t.id} href={`#/teams/${t.id}`}
            className="group relative overflow-hidden rounded-2xl border border-white/10 bg-card p-4 transition hover:-translate-y-1 hover:border-hoop/60 hover:shadow-[0_10px_30px_-10px_rgba(255,106,19,0.35)]">
            {/* Glow */}
            <div className="pointer-events-none absolute -right-8 -top-8 h-24 w-24 rounded-full bg-hoop/10 blur-2xl transition group-hover:bg-hoop/30" />
            {/* Number */}
            <span className="absolute right-3 top-3 font-display text-3xl text-white/5 transition group-hover:text-hoop/20">
              {String(i + 1).padStart(2, '0')}
            </span>

            <div className="relative">
              <div className="grid h-12 w-12 place-items-center rounded-xl bg-gradient-to-br from-hoop/30 to-hoop/5 ring-1 ring-hoop/30 transition group-hover:scale-110 group-hover:rotate-3">
                <Trophy className="text-hoop" size={22} />
              </div>
              <h3 className="mt-3 text-sm font-bold leading-tight group-hover:text-hoop">{t.name}</h3>
              <p className="mt-0.5 flex items-center gap-1 text-xs text-white/55"><MapPin size={11} /> {t.city}</p>
              <span className="mt-2 inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-widest text-hoop opacity-0 transition group-hover:opacity-100">
                View team <ChevronRight size={11} />
              </span>
            </div>
          </a>
        ))}
      </div>
    </Section>
  )
}

/* ── Default export ── */
export default function HomePage() {
  return (
    <>
      <HeroSlider />
      <SocialStrip />
      <UpcomingTimeline />
      <SupportYourTeam />
    </>
  )
}