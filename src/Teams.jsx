import { useState } from 'react'
import { Search, MapPin, ChevronRight } from 'lucide-react'
import { teams } from './data'

const DemoTag = () => (
  <span className="rounded border border-white/20 px-1.5 text-[10px] font-bold uppercase text-white/60">
    Demo data
  </span>
)

export default function Teams() {
  const [q, setQ] = useState('')

  const filtered = teams.filter((t) =>
    (t.name + ' ' + t.city).toLowerCase().includes(q.toLowerCase())
  )

  return (
    <div className="mx-auto max-w-6xl space-y-6 px-4 py-10">
      <div className="flex items-center gap-3">
        <h1 className="font-display text-4xl uppercase sm:text-5xl">Teams</h1>
        <DemoTag />
      </div>

      <p className="text-sm text-white/60">
        Divisional units of the Pakistan Basketball Federation. Click any team
        to view details.
      </p>

      <div className="flex items-center gap-2 rounded-full border border-white/15 bg-card px-4 py-2">
        <Search size={16} className="text-white/50" />
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Search teams or cities"
          className="w-full bg-transparent text-sm outline-none"
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {filtered.map((t) => (
          <a
            key={t.id}
            href={`#/teams/${t.id}`}
            className="group relative flex items-center gap-4 overflow-hidden rounded-2xl border border-white/10 bg-card p-5 transition hover:-translate-y-1 hover:border-hoop/60 hover:shadow-[0_10px_30px_-10px_rgba(255,106,19,0.35)]"
          >
            <div className="min-w-0 flex-1">
              <h3 className="truncate text-base font-bold leading-tight group-hover:text-hoop">
                {t.name}
              </h3>
              <p className="mt-1 flex items-center gap-1 text-xs text-white/55">
                <MapPin size={12} /> {t.city}
              </p>
            </div>
            <ChevronRight
              size={18}
              className="shrink-0 text-white/40 transition group-hover:translate-x-0.5 group-hover:text-hoop"
            />
          </a>
        ))}
      </div>

      {filtered.length === 0 && (
        <p className="py-10 text-center text-white/50">No teams match your search.</p>
      )}
    </div>
  )
}