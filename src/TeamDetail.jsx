import {
  Trophy, MapPin, Instagram, Calendar, Clock, ChevronLeft,
} from 'lucide-react'
import { teams, matches, teamName as tn, teamDetails } from './data'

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

export default function TeamDetail({ id }) {
  const team = teams.find((t) => t.id === id)
  const details = teamDetails[id]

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

  const images = details?.images?.length
    ? details.images
    : ['/assets/teams/placeholder-1.jpg', '/assets/teams/placeholder-2.jpg']

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <a
        href="#/teams"
        className="mb-6 inline-flex items-center gap-1 text-sm font-semibold text-hoop hover:underline"
      >
        <ChevronLeft size={16} /> All teams
      </a>

      <div className="grid gap-8 lg:grid-cols-[1fr_360px]">
        {/* LEFT */}
        <div className="space-y-6">
          <div className="flex items-start gap-4">
            <div className="grid h-20 w-20 shrink-0 place-items-center overflow-hidden rounded-2xl bg-gradient-to-br from-hoop/30 to-hoop/5 ring-1 ring-hoop/30">
              {details?.logo ? (
                <img
                  src={details.logo}
                  alt={`${team.name} logo`}
                  className="h-full w-full object-contain p-2"
                  onError={(e) => { e.currentTarget.style.display = 'none' }}
                />
              ) : (
                <Trophy className="text-hoop" size={32} />
              )}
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
              {details?.yearFounded && (
                <p className="mt-0.5 flex items-center gap-1 text-sm text-white/50">
                  <Calendar size={14} /> Founded {details.yearFounded}
                </p>
              )}
            </div>
          </div>

          {details?.about && (
            <div>
              <h2 className="mb-2 font-display text-xl uppercase">About</h2>
              <p className="text-sm leading-relaxed text-white/75">
                {details.about}
              </p>
            </div>
          )}

          {details?.instagram && (
            <div>
              <h2 className="mb-2 font-display text-xl uppercase">Social</h2>
              <a
                href={`https://instagram.com/${details.instagram.replace('@', '')}`}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-card px-4 py-2 text-sm font-semibold text-white/80 transition hover:border-hoop hover:text-hoop"
              >
                <Instagram size={16} /> {details.instagram}
              </a>
            </div>
          )}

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
        </div>

        {/* RIGHT — images */}
        <div className="space-y-3">
          <h2 className="font-display text-xl uppercase">Gallery</h2>
          <div className="space-y-3">
            {images.map((src, i) => (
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