import { useEffect, useState } from 'react'
import { MapPin, Instagram, Calendar, Clock, ChevronLeft, ChevronRight, Trophy, Medal, CalendarCheck, X } from 'lucide-react'
import { teams, matches, teamName as tn, events } from './data'

/* ---------- images (all from src/assets/images) ---------- */
const imgs = import.meta.glob('./assets/images/*.{png,jpg,jpeg,webp}', { eager: true, import: 'default' })
const asset = (name) => imgs[`./assets/images/${name}`]

const TEAM_LOGO = asset('islamabad.png')
const GALLERY = [1, 2, 3, 4, 5].map((n) => asset(`${n}.jpeg`) || asset(`${n}.jpg`) || asset(`${n}.png`)).filter(Boolean)

// logos used as the little pictures in the timeline
const LOGO_FILES = ['airforce.png', 'army.jpg', 'balochistan.png', 'faislabad.jpg', 'hydrabad.png', 'karachi.png', 'kp.png', 'lahore.jpg',
  'multan.png', 'navy.png', 'ord.jpg', 'peshawar.png', 'police.jpg', 'punjab.jpg', 'quetta.png', 'railways.png', 'rawalpindi.png', 'wapda.png']
const LOGOS = LOGO_FILES.map(asset).filter(Boolean)
const hash = (s) => [...String(s)].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7)

const fmt = (d) => new Date(d).toLocaleString('en-PK', { dateStyle: 'medium', timeStyle: 'short' })

const Badge = ({ children }) => (
  <span className="inline-flex items-center gap-1 rounded-full bg-hoop/15 px-2.5 py-0.5 text-xs font-bold uppercase tracking-wide text-hoop">{children}</span>
)
const DemoTag = () => (
  <span className="rounded border border-white/20 px-1.5 py-0.5 text-[10px] font-bold uppercase text-white/60">Demo data</span>
)
const Heading = ({ children }) => (
  <h2 className="mb-3 flex items-center gap-2 font-display text-2xl uppercase">
    <span className="h-5 w-1 rounded bg-hoop" aria-hidden="true" />{children}
  </h2>
)

/* ---------- timeline data (demo, same for every team) ---------- */
function getTimeline(id) {
  const ev = events.slice(0, 5)
  const base = [
    ['2025-11-15', 'Won National Championship Final', 'win'],
    ['2025-09-02', 'Played in Inter-Divisional Cup', 'participation'],
    ['2025-06-20', 'Won Regional Qualifier', 'win'],
    ['2025-03-10', 'Played in Provincial League', 'participation'],
    ['2024-12-05', 'Won Winter Invitational', 'win'],
  ]
  const start = hash(id)
  return base.map(([date, label, type], i) => ({
    date, label, type, eventId: ev[i]?.id,
    logo: LOGOS.length ? LOGOS[(start + i * 3) % LOGOS.length] : null, // different logo per item
  }))
}

export default function TeamDetail({ id }) {
  const team = teams.find((t) => t.id === id)
  const [lb, setLb] = useState(null) // lightbox index

  useEffect(() => {
    if (lb === null) return
    const k = (e) => {
      if (e.key === 'Escape') setLb(null)
      if (e.key === 'ArrowRight') setLb((i) => (i + 1) % GALLERY.length)
      if (e.key === 'ArrowLeft') setLb((i) => (i - 1 + GALLERY.length) % GALLERY.length)
    }
    window.addEventListener('keydown', k)
    return () => window.removeEventListener('keydown', k)
  }, [lb])

  if (!team) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-10">
        <h1 className="font-display text-4xl uppercase">Team not found</h1>
        <a href="#/teams" className="mt-4 inline-block text-hoop underline">← Back to teams</a>
      </div>
    )
  }

  const upcoming = matches
    .filter((m) => m.status === 'upcoming' && (m.home === id || m.away === id))
    .sort((a, b) => new Date(a.date) - new Date(b.date))

  const timeline = getTimeline(id)
  const wins = timeline.filter((t) => t.type === 'win').length
  const stats = [
    [Trophy, wins, 'Recent wins'],
    [CalendarCheck, timeline.length - wins, 'Tournaments played'],
    [Medal, upcoming.length, 'Upcoming matches'],
  ]

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <a href="#/teams" className="mb-5 inline-flex min-h-11 items-center gap-1 text-sm font-semibold text-hoop hover:underline">
        <ChevronLeft size={16} /> All teams
      </a>

      {/* ---------- HERO ---------- */}
      <section className="relative overflow-hidden rounded-3xl border border-white/10 bg-card">
        {GALLERY[0] && <img src={GALLERY[0]} alt="" aria-hidden="true" className="absolute inset-0 h-full w-full object-cover opacity-30" />}
        <div className="absolute inset-0 bg-gradient-to-r from-ink via-ink/85 to-ink/30" aria-hidden="true" />
        <div className="absolute -right-10 -top-10 h-64 w-64 rounded-full bg-hoop/20 blur-3xl" aria-hidden="true" />

        <div className="relative flex flex-wrap items-center gap-6 p-6 sm:p-10">
          <div className="grid h-28 w-28 shrink-0 place-items-center overflow-hidden rounded-3xl bg-white p-3 shadow-xl ring-4 ring-hoop/40 sm:h-36 sm:w-36">
            {TEAM_LOGO && <img src={TEAM_LOGO} alt={`${team.name} logo`} className="h-full w-full object-contain" />}
          </div>

          <div className="min-w-0 flex-1">
            <div className="mb-2 flex flex-wrap items-center gap-2">
              <Badge><Trophy size={12} /> Divisional unit</Badge>
              <DemoTag />
            </div>
            <h1 className="font-display text-4xl uppercase leading-none sm:text-6xl">{team.name}</h1>
            <p className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-1 text-sm text-white/70">
              <span className="flex items-center gap-1"><MapPin size={14} className="text-hoop" /> {team.city}</span>
              <span className="flex items-center gap-1"><Calendar size={14} className="text-hoop" /> Founded 1960</span>
            </p>
          </div>

          <dl className="grid w-full grid-cols-3 gap-3 sm:w-auto">
            {stats.map(([Icon, n, label]) => (
              <div key={label} className="rounded-2xl border border-white/10 bg-ink/70 px-4 py-3 text-center backdrop-blur">
                <Icon size={16} className="mx-auto mb-1 text-hoop" aria-hidden="true" />
                <dd className="font-display text-3xl leading-none tabular-nums">{n}</dd>
                <dt className="mt-1 text-[10px] font-bold uppercase tracking-wider text-white/50">{label}</dt>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_380px]">
        {/* ---------- LEFT ---------- */}
        <div className="min-w-0 space-y-8">
          <section>
            <Heading>About</Heading>
            <p className="text-sm leading-relaxed text-white/75">
              {team.name} is a divisional unit of the Pakistan Basketball Federation, developing talent and competing in national and regional basketball events.
            </p>
            <a href={`https://instagram.com/${id}basketball`} target="_blank" rel="noreferrer"
              className="mt-4 inline-flex min-h-11 items-center gap-2 rounded-full border border-white/15 bg-card px-4 text-sm font-semibold text-white/80 transition hover:-translate-y-0.5 hover:border-hoop hover:text-hoop">
              <Instagram size={16} /> @{id}basketball
            </a>
          </section>

          <section>
            <Heading>Upcoming matches</Heading>
            {upcoming.length === 0 ? (
              <p className="rounded-2xl border border-dashed border-white/15 bg-card p-5 text-sm text-white/50">No upcoming matches scheduled for this team.</p>
            ) : (
              <div className="space-y-2">
                {upcoming.map((m) => (
                  <a key={m.id} href={`#/fixtures/${m.id}`}
                    className="flex items-center justify-between gap-3 rounded-2xl border border-white/10 bg-card p-4 transition hover:-translate-y-0.5 hover:border-hoop">
                    <div>
                      <p className="font-bold">{tn(m.home)} <span className="text-white/40">vs</span> {tn(m.away)}</p>
                      <p className="mt-0.5 flex items-center gap-1 text-xs text-white/60"><Clock size={12} /> {fmt(m.date)} · {m.venue}</p>
                    </div>
                    <Badge>Upcoming</Badge>
                  </a>
                ))}
              </div>
            )}
          </section>

          <section>
            <Heading>Recent wins &amp; participation</Heading>
            <div className="overflow-x-auto pb-4" style={{ scrollSnapType: 'x proximity' }}>
              <ol className="relative flex min-w-max gap-4 pt-1">
                <div className="absolute left-0 right-0 top-9 h-0.5 bg-gradient-to-r from-hoop/60 via-white/15 to-transparent" aria-hidden="true" />
                {timeline.map((t, i) => (
                  <li key={i} className="w-52 shrink-0" style={{ scrollSnapAlign: 'start' }}>
                    <a href={t.eventId ? `#/events/${t.eventId}` : '#/events'} className="group flex flex-col items-center">
                      <span className={`relative z-10 grid h-[72px] w-[72px] place-items-center overflow-hidden rounded-full bg-white p-2 shadow-lg ring-4 transition group-hover:scale-110 ${t.type === 'win' ? 'ring-hoop' : 'ring-white/25'}`}>
                        {t.logo && <img src={t.logo} alt="" className="h-full w-full object-contain" />}
                      </span>
                      <span className="mt-3 w-full rounded-2xl border border-white/10 bg-card p-3 text-center transition group-hover:-translate-y-0.5 group-hover:border-hoop">
                        <span className="block text-[10px] font-bold uppercase tracking-widest text-white/40">
                          {new Date(t.date).toLocaleDateString('en-PK', { month: 'short', year: 'numeric' })}
                        </span>
                        <span className="mt-1 block text-sm font-semibold leading-snug text-white/85 group-hover:text-hoop">{t.label}</span>
                        <span className={`mt-2 inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${t.type === 'win' ? 'bg-hoop/20 text-hoop' : 'bg-white/10 text-white/60'}`}>
                          {t.type === 'win' && <Trophy size={10} />}{t.type === 'win' ? 'Win' : 'Participation'}
                        </span>
                      </span>
                    </a>
                  </li>
                ))}
              </ol>
            </div>
          </section>
        </div>

        {/* ---------- RIGHT: gallery ---------- */}
        <aside className="lg:sticky lg:top-24 lg:self-start">
          <Heading>Gallery</Heading>
          {GALLERY.length ? (
            <div className="grid grid-cols-2 gap-3">
              {GALLERY.map((src, i) => (
                <button key={i} onClick={() => setLb(i)} aria-label={`Open photo ${i + 1} of ${GALLERY.length}`}
                  className={`group relative overflow-hidden rounded-2xl border border-white/10 bg-card ${i === 0 ? 'col-span-2 aspect-video' : 'aspect-square'}`}>
                  <img src={src} alt={`${team.name} photo ${i + 1}`} loading="lazy" className="h-full w-full object-cover transition duration-500 group-hover:scale-110" />
                  <span className="absolute inset-0 bg-gradient-to-t from-ink/60 to-transparent opacity-0 transition group-hover:opacity-100" aria-hidden="true" />
                </button>
              ))}
            </div>
          ) : (
            <p className="rounded-2xl bg-card p-5 text-sm text-white/50">No photos yet.</p>
          )}
        </aside>
      </div>

      {/* ---------- LIGHTBOX ---------- */}
      {lb !== null && (
        <div className="fixed inset-0 z-[70] grid place-items-center bg-black/90 p-4" role="dialog" aria-modal="true" aria-label="Photo viewer" onClick={() => setLb(null)}>
          <button onClick={() => setLb(null)} aria-label="Close" className="absolute right-4 top-4 grid h-11 w-11 place-items-center rounded-full bg-white/10 hover:bg-white/20"><X size={20} /></button>
          <button onClick={(e) => { e.stopPropagation(); setLb((lb - 1 + GALLERY.length) % GALLERY.length) }} aria-label="Previous photo"
            className="absolute left-3 grid h-11 w-11 place-items-center rounded-full bg-white/10 hover:bg-white/20"><ChevronLeft size={22} /></button>
          <img src={GALLERY[lb]} alt={`${team.name} photo ${lb + 1}`} onClick={(e) => e.stopPropagation()} className="max-h-[85vh] max-w-full rounded-2xl object-contain shadow-2xl" />
          <button onClick={(e) => { e.stopPropagation(); setLb((lb + 1) % GALLERY.length) }} aria-label="Next photo"
            className="absolute right-3 grid h-11 w-11 place-items-center rounded-full bg-white/10 hover:bg-white/20"><ChevronRight size={22} /></button>
          <p className="absolute bottom-4 text-xs font-bold tracking-widest text-white/60">{lb + 1} / {GALLERY.length}</p>
        </div>
      )}
    </div>
  )
}