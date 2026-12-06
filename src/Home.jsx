// Home.jsx
import { useEffect, useState, useCallback } from 'react'
import {
  ChevronRight, ChevronLeft, Radio, Calendar, Clock,
  Instagram, Youtube, Trophy, ArrowRight
} from 'lucide-react'
import { matches, teams, teamName as tn, news } from './data'

// ─── Local hero images ────────────────────────────────────────────────────
import hero1 from './assets/images/1.jpeg'
import hero2 from './assets/images/2.jpeg'
import hero3 from './assets/images/3.jpeg'
import hero4 from './assets/images/4.jpeg'
import hero5 from './assets/images/5.jpeg'

const HERO_IMAGES = [hero1, hero2, hero3, hero4, hero5]

// ─── Shared tiny helpers ──────────────────────────────────────────────────
const fmt = (d) =>
  new Date(d).toLocaleString('en-PK', { dateStyle: 'medium', timeStyle: 'short' })

const Badge = ({ children, live }) => (
  <span
    className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-bold uppercase tracking-wide ${
      live ? 'bg-red-600 text-white' : 'bg-hoop/15 text-hoop'
    }`}
  >
    {children}
  </span>
)

const Btn = ({ href, onClick, children, ghost, className = '' }) => {
  const c = `inline-flex items-center gap-2 rounded-full px-5 py-2.5 font-bold transition ${
    ghost
      ? 'border border-white/25 hover:bg-white/10'
      : 'bg-hoop text-ink hover:brightness-110'
  } ${className}`
  return href ? (
    <a href={href} className={c}>{children}</a>
  ) : (
    <button onClick={onClick} className={c}>{children}</button>
  )
}

const Section = ({ title, link, linkLabel = 'View all', children }) => (
  <section className="mx-auto max-w-6xl px-4 py-10">
    <div className="mb-5 flex items-end justify-between gap-3">
      <h2 className="font-display text-3xl uppercase tracking-wide sm:text-4xl">{title}</h2>
      {link && (
        <a href={`#/${link}`} className="flex items-center text-sm font-semibold text-hoop">
          {linkLabel} <ChevronRight size={16} />
        </a>
      )}
    </div>
    {children}
  </section>
)

// ─── Hero Slider ──────────────────────────────────────────────────────────
// Pair the first 5 news items with the 5 local hero images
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
    <div className="relative h-[520px] w-full overflow-hidden bg-ink sm:h-[600px]">
      {/* Background image slider */}
      {HERO_NEWS.map((n, i) => (
        <div
          key={n.id}
          className={`absolute inset-0 transition-opacity duration-700 ${
            i === idx ? 'opacity-100' : 'opacity-0'
          }`}
        >
          <img
            src={n.image}
            alt={n.title}
            className="h-full w-full object-cover"
            loading={i === 0 ? 'eager' : 'lazy'}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/70 to-ink/20" />
          <div className="absolute inset-0 bg-gradient-to-r from-ink/80 to-transparent" />
        </div>
      ))}

      {/* Content */}
      <div className="relative z-10 mx-auto flex h-full max-w-6xl flex-col justify-end px-4 pb-14 sm:pb-20">
        <div className="max-w-2xl space-y-4">
          <Badge>{item.cat || 'News'}</Badge>
          <h1 className="font-display text-4xl uppercase leading-none sm:text-6xl">
            {item.title}
          </h1>
          <p className="max-w-xl text-white/75 line-clamp-2">
            {item.body || item.excerpt || ''}
          </p>
          <div className="flex flex-wrap items-center gap-3 pt-2">
            <Btn href={`#/news/${item.id}`}>
              Read more <ArrowRight size={16} />
            </Btn>
            <Btn href="#/news" ghost>All news</Btn>
          </div>
        </div>
      </div>

      {/* Arrows */}
      <button
        onClick={prev}
        aria-label="Previous slide"
        className="absolute left-3 top-1/2 z-20 -translate-y-1/2 rounded-full bg-black/40 p-2 text-white backdrop-blur hover:bg-black/60"
      >
        <ChevronLeft />
      </button>
      <button
        onClick={next}
        aria-label="Next slide"
        className="absolute right-3 top-1/2 z-20 -translate-y-1/2 rounded-full bg-black/40 p-2 text-white backdrop-blur hover:bg-black/60"
      >
        <ChevronRight />
      </button>

      {/* Dots */}
      <div className="absolute bottom-4 left-1/2 z-20 flex -translate-x-1/2 gap-2">
        {HERO_NEWS.map((_, i) => (
          <button
            key={i}
            onClick={() => setIdx(i)}
            aria-label={`Go to slide ${i + 1}`}
            className={`h-2 rounded-full transition-all ${
              i === idx ? 'w-6 bg-hoop' : 'w-2 bg-white/40 hover:bg-white/70'
            }`}
          />
        ))}
      </div>
    </div>
  )
}

// ─── Social Strip ─────────────────────────────────────────────────────────
function SocialStrip() {
  const socials = [
    {
      name: 'Instagram',
      handle: '@pbbf.connect',
      href: 'https://instagram.com',
      icon: Instagram,
      grad: 'from-pink-600 via-red-500 to-yellow-500',
    },
    {
      name: 'YouTube',
      handle: 'PBBF Connect TV',
      href: 'https://youtube.com',
      icon: Youtube,
      grad: 'from-red-600 to-red-800',
    },
  ]
  return (
    <section className="mx-auto max-w-6xl px-4 py-8">
      <div className="grid gap-4 sm:grid-cols-2">
        {socials.map((s) => {
          const Icon = s.icon
          return (
            <a
              key={s.name}
              href={s.href}
              target="_blank"
              rel="noreferrer"
              className={`group relative flex items-center gap-4 overflow-hidden rounded-2xl bg-gradient-to-r ${s.grad} p-5 text-white transition hover:brightness-110`}
            >
              <div className="grid h-12 w-12 place-items-center rounded-full bg-black/25">
                <Icon size={24} />
              </div>
              <div>
                <p className="text-xs font-bold uppercase tracking-widest opacity-80">
                  Follow on {s.name}
                </p>
                <p className="text-lg font-bold">{s.handle}</p>
              </div>
              <ArrowRight
                className="ml-auto opacity-70 transition group-hover:translate-x-1"
                size={20}
              />
            </a>
          )
        })}
      </div>
    </section>
  )
}

// ─── Upcoming Matches ─────────────────────────────────────────────────────
function UpcomingMatches() {
  const upcoming = matches
    .filter((m) => m.status === 'upcoming')
    .sort((a, b) => new Date(a.date) - new Date(b.date))
    .slice(0, 4)

  return (
    <Section
      title="Upcoming matches"
      link="calendar"
      linkLabel="View full calendar"
    >
      {upcoming.length === 0 ? (
        <p className="text-white/60">No upcoming matches scheduled.</p>
      ) : (
        <div className="grid gap-3 md:grid-cols-2">
          {upcoming.map((m) => (
            <a
              key={m.id}
              href={`#/fixtures/${m.id}`}
              className="group flex items-center justify-between gap-3 rounded-xl border border-white/10 bg-card p-4 transition hover:border-hoop"
            >
              <div className="flex items-center gap-3">
                <div className="grid h-11 w-11 place-items-center rounded-full bg-hoop/15 text-hoop">
                  <Clock size={18} />
                </div>
                <div>
                  <p className="font-bold">
                    {tn(m.home)} <span className="text-white/40">vs</span> {tn(m.away)}
                  </p>
                  <p className="text-xs text-white/60">
                    {fmt(m.date)} · {m.venue}
                  </p>
                </div>
              </div>
              <ChevronRight
                size={18}
                className="text-white/40 transition group-hover:translate-x-0.5 group-hover:text-hoop"
              />
            </a>
          ))}
        </div>
      )}
      <div className="mt-5">
        <Btn href="#/calendar" ghost>
          <Calendar size={16} /> View full calendar
        </Btn>
      </div>
    </Section>
  )
}

// ─── Support Your Team ────────────────────────────────────────────────────
function SupportYourTeam() {
  return (
    <Section title="Support your team" link="teams">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
        {teams.map((t) => (
          <a
            key={t.id}
            href={`#/teams/${t.id}`}
            className="group relative flex flex-col items-center overflow-hidden rounded-2xl border border-white/10 bg-card p-5 text-center transition hover:-translate-y-1 hover:border-hoop/60 hover:shadow-[0_10px_30px_-10px_rgba(255,106,19,0.35)]"
          >
            <div className="grid h-16 w-16 place-items-center rounded-full bg-gradient-to-br from-hoop/30 to-hoop/5 ring-1 ring-hoop/30 transition group-hover:scale-110">
              <Trophy className="text-hoop" size={26} />
            </div>
            <h3 className="mt-3 text-sm font-bold leading-tight">{t.name}</h3>
            <p className="mt-0.5 text-xs text-white/55">{t.city}</p>
            <p className="mt-2 font-display text-lg">
              {t.w}W <span className="text-white/30">-</span> {t.l}L
            </p>
            <span className="mt-3 inline-flex items-center gap-1 text-xs font-bold uppercase tracking-wider text-hoop opacity-0 transition group-hover:opacity-100">
              View team <ChevronRight size={12} />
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
    <>
      <HeroSlider />
      <SocialStrip />
      <UpcomingMatches />
      <SupportYourTeam />
    </>
  )
}