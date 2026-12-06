import {
  Trophy, MapPin, Instagram, Calendar, Clock, ChevronLeft,
} from 'lucide-react'
import { teams, matches, teamName as tn, events } from './data'

const fmt = (d) =>
  new Date(d).toLocaleString('en-PK', { dateStyle: 'medium', timeStyle: 'short' })

const Badge = ({ children }) => (
  <span className="inline-flex items-center gap-1 rounded-full bg-hoop/15 px-2.5 py-0.5 text-xs font-bold uppercase tracking-wide text-hoop">
    {children}
  </span>
)

const DemoTag = () => (
  <span className="rounded border border-white/20 px-1.5 text-[10px] font-bold uppercase text-white/60">
    Demo data
  </span>
)

// ── Timeline data (per team, but currently shared for demo) ───────────────
// Each item: { date, label, type: 'win' | 'participation', eventId, image }
function getTimeline(id) {
  // Pick events the team could have participated in
  const ev = events.slice(0, 5)
  return [
    {
      date: '2025-11-15',
      label: 'Won National Championship — Final',
      type: 'win',
      eventId: ev[0]?.id,
      image: '/assets/images/1.jpg',
    },
    {
      date: '2025-09-02',
      label: 'Participated in Inter-Divisional Cup',
      type: 'participation',
      eventId: ev[1]?.id,
      image: '/assets/images/2.jpg',
    },
    {
      date: '2025-06-20',
      label: 'Won Regional Qualifier',
      type: 'win',
      eventId: ev[2]?.id,
      image: '/assets/images/3.jpg',
    },
    {
      date: '2025-03-10',
      label: 'Participated in Provincial League',
      type: 'participation',
      eventId: ev[3]?.id,
      image: '/assets/images/4.jpg',
    },
    {
      date: '2024-12-05',
      label: 'Won Winter Invitational',
      type: 'win',
      eventId: ev[4]?.id,
      image: '/assets/images/5.jpg',
    },
  ]
}

export default function TeamDetail({ id }) {
  const team = teams.find((t) => t.id === id)

  if (!team) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-10">
        <h1 className="font-display text-4xl uppercase">Team not found</h1>
        <a href="#/teams" className="mt-4 inline-block text-hoop underline">
          ← Back to teams
        </a>
      </div>
    )
  }

  const upcoming = matches
    .filter(
      (m) =>
        m.status === 'upcoming' &&
        (m.home === id || m.away === id)
    )
    .sort((a, b) => new Date(a.date) - new Date(b.date))

  // Gallery: always 1–5
  const gallery = [1, 2, 3, 4, 5].map((n) => `/assets/images/${n}.jpg`)

  const timeline = getTimeline(id)

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <a
        href="#/teams"
        className="mb-6 inline-flex items-center gap-1 text-sm font-semibold text-hoop hover:underline"
      >
        <ChevronLeft size={16} /> All teams
      </a>

      <div className="grid gap-8 lg:grid-cols-[1fr_360px]">
        {/* ── LEFT ─────────────────────────────────────────────────── */}
        <div className="space-y-6">
          {/* Header with PBBF logo */}
          <div className="flex items-start gap-4">
            <div className="grid h-20 w-20 shrink-0 place-items-center overflow-hidden rounded-2xl bg-gradient-to-br from-hoop/30 to-hoop/5 ring-1 ring-hoop/30">
              <img
                src="/assets/images/pbbf.png"
                alt="PBBF logo"
                className="h-full w-full object-contain p-2"
                onError={(e) => { e.currentTarget.style.display = 'none' }}
              />
            </div>

            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="font-display text-3xl uppercase sm:text-4xl">
                  {team.name}
                </h1>
                <DemoTag />
              </div>
              <p className="mt-1 flex items-center gap-1 text-sm text-white/60">
                <MapPin size={14} /> {team.city}
              </p>
              <p className="mt-0.5 flex items-center gap-1 text-sm text-white/50">
                <Calendar size={14} /> Founded 1960
              </p>
            </div>
          </div>

          {/* About */}
          <div>
            <h2 className="mb-2 font-display text-xl uppercase">About</h2>
            <p className="text-sm leading-relaxed text-white/75">
              {team.name} is a divisional unit of the Pakistan Basketball
              Federation, developing talent and competing in national and
              regional basketball events.
            </p>
          </div>

          {/* Instagram */}
          <div>
            <h2 className="mb-2 font-display text-xl uppercase">Social</h2>
            <a
              href={`https://instagram.com/${id}basketball`}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-card px-4 py-2 text-sm font-semibold text-white/80 transition hover:border-hoop hover:text-hoop"
            >
              <Instagram size={16} /> @{id}basketball
            </a>
          </div>

          {/* Upcoming matches */}
          <div>
            <h2 className="mb-3 font-display text-xl uppercase">
              Upcoming matches
            </h2>
            {upcoming.length === 0 ? (
              <p className="rounded-xl bg-card p-4 text-sm text-white/50">
                No upcoming matches scheduled for this team.
              </p>
            ) : (
              <div className="space-y-2">
                {upcoming.map((m) => (
                  <a
                    key={m.id}
                    href={`#/fixtures/${m.id}`}
                    className="flex items-center justify-between gap-3 rounded-xl border border-white/10 bg-card p-4 transition hover:border-hoop"
                  >
                    <div>
                      <p className="font-bold">
                        {tn(m.home)}{' '}
                        <span className="text-white/40">vs</span>{' '}
                        {tn(m.away)}
                      </p>
                      <p className="flex items-center gap-1 text-xs text-white/60">
                        <Clock size={12} /> {fmt(m.date)} · {m.venue}
                      </p>
                    </div>
                    <Badge>Upcoming</Badge>
                  </a>
                ))}
              </div>
            )}
          </div>

          {/* ── TIMELINE ──────────────────────────────────────────── */}
          <div>
            <h2 className="mb-3 font-display text-xl uppercase">
              Recent wins & participation
            </h2>
            <div className="relative overflow-x-auto pb-4">
              {/* Horizontal line */}
              <div className="absolute left-0 right-0 top-[68px] h-px bg-white/15" />

              <div className="relative flex min-w-max gap-6 pt-2">
                {timeline.map((t, i) => (
                  <a
                    key={i}
                    href={t.eventId ? `#/events/${t.eventId}` : '#/events'}
                    className="group flex w-40 flex-col items-center text-center"
                  >
                    {/* Image */}
                    <div className="h-14 w-14 overflow-hidden rounded-full border-2 border-white/20 bg-card transition group-hover:border-hoop group-hover:scale-105">
                      <img
                        src={t.image}
                        alt={t.label}
                        className="h-full w-full object-cover"
                        onError={(e) => { e.currentTarget.style.display = 'none' }}
                      />
                    </div>

                    {/* Dot */}
                    <div
                      className={`mt-1 h-3 w-3 rounded-full ring-2 ring-ink ${
                        t.type === 'win' ? 'bg-hoop' : 'bg-white/40'
                      }`}
                    />

                    {/* Text */}
                    <p className="mt-2 text-[10px] font-bold uppercase tracking-widest text-white/40">
                      {new Date(t.date).toLocaleDateString('en-PK', {
                        month: 'short',
                        year: 'numeric',
                      })}
                    </p>
                    <p className="mt-1 text-xs font-semibold leading-tight text-white/80 group-hover:text-hoop">
                      {t.label}
                    </p>
                    <span
                      className={`mt-1 inline-block rounded px-1.5 py-0.5 text-[9px] font-bold uppercase ${
                        t.type === 'win'
                          ? 'bg-hoop/20 text-hoop'
                          : 'bg-white/10 text-white/60'
                      }`}
                    >
                      {t.type === 'win' ? 'Win' : 'Participation'}
                    </span>
                  </a>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* ── RIGHT: Gallery ───────────────────────────────────────── */}
        <div className="space-y-3">
          <h2 className="font-display text-xl uppercase">Gallery</h2>
          <div className="space-y-3">
            {gallery.map((src, i) => (
              <div
                key={i}
                className="aspect-[4/3] overflow-hidden rounded-2xl border border-white/10 bg-card"
              >
                <img
                  src={src}
                  alt={`${team.name} photo ${i + 1}`}
                  className="h-full w-full object-cover"
                  loading="lazy"
                  onError={(e) => {
                    e.currentTarget.style.display = 'none'
                    e.currentTarget.parentElement.classList.add(
                      'grid', 'place-items-center'
                    )
                  }}
                />
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}