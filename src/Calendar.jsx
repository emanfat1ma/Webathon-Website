import { useState } from 'react'
import { ChevronLeft, ChevronRight, MapPin, Calendar as CalIcon } from 'lucide-react'
import { events } from './data'

const DOW = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
const key = (d) => { const x = new Date(d); return `${x.getFullYear()}-${x.getMonth()}-${x.getDate()}` }
const fmt = (d) => new Date(d).toLocaleString('en-PK', { dateStyle: 'medium', timeStyle: 'short' })

export default function Calendar({ reg }) {
  const sorted = [...events].sort((a, b) => new Date(a.date) - new Date(b.date))
  const first = sorted.find((e) => new Date(e.date) >= new Date()) || sorted[0]
  const start = first ? new Date(first.date) : new Date()
  const [month, setMonth] = useState(new Date(start.getFullYear(), start.getMonth(), 1))
  const [type, setType] = useState('All')
  const [sel, setSel] = useState(first ? key(first.date) : null)

  const types = ['All', ...new Set(events.map((e) => e.type))]
  const list = events.filter((e) => type === 'All' || e.type === type)
  const byDay = {}
  list.forEach((e) => { (byDay[key(e.date)] ||= []).push(e) })

  const y = month.getFullYear(), m = month.getMonth()
  const offset = (new Date(y, m, 1).getDay() + 6) % 7
  const days = new Date(y, m + 1, 0).getDate()
  const cells = [...Array(offset).fill(null), ...Array.from({ length: days }, (_, i) => i + 1)]
  const monthEvents = list.filter((e) => { const d = new Date(e.date); return d.getFullYear() === y && d.getMonth() === m })
  const selected = sel ? byDay[sel] || [] : []
  const today = key(new Date())
  const go = (n) => setMonth(new Date(y, m + n, 1))

  return (
    <div className="mx-auto max-w-6xl space-y-6 px-4 py-10">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-widest text-hoop">Demo data until real events are added</p>
          <h1 className="font-display text-4xl uppercase sm:text-5xl">Event calendar</h1>
        </div>
        <div className="flex flex-wrap gap-2">
          {types.map((t) => (
            <button key={t} onClick={() => setType(t)} className={`rounded-full px-3 py-1.5 text-sm ${type === t ? 'bg-hoop font-bold text-ink' : 'bg-card text-white/80 hover:bg-white/10'}`}>{t}</button>
          ))}
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-3 lg:col-span-2">
          <div className="flex items-center justify-between">
            <button onClick={() => go(-1)} aria-label="Previous month" className="rounded-full bg-card p-2 hover:bg-white/10"><ChevronLeft /></button>
            <h2 className="font-display text-2xl uppercase">{month.toLocaleString('en-PK', { month: 'long', year: 'numeric' })}</h2>
            <button onClick={() => go(1)} aria-label="Next month" className="rounded-full bg-card p-2 hover:bg-white/10"><ChevronRight /></button>
          </div>
          <div className="grid grid-cols-7 gap-1.5">
            {DOW.map((d) => <div key={d} className="py-1 text-center text-xs tracking-widest text-white/50">{d.toUpperCase()}</div>)}
            {cells.map((n, i) => {
              if (!n) return <div key={i} />
              const k = `${y}-${m}-${n}`
              const ev = byDay[k] || []
              const isSel = sel === k
              return (
                <button key={i} onClick={() => setSel(k)} className={`min-h-16 rounded-lg p-1.5 text-left text-sm transition sm:min-h-20 sm:p-2 ${isSel ? 'bg-hoop text-ink' : ev.length ? 'bg-hoop/15 ring-1 ring-hoop/40 hover:bg-hoop/25' : 'bg-card hover:bg-white/10'} ${today === k && !isSel ? 'outline outline-2 outline-white/60' : ''}`}>
                  <span className="font-bold">{n}</span>
                  {ev.slice(0, 2).map((e) => <span key={e.id} className={`mt-1 hidden truncate text-[11px] font-semibold leading-tight sm:block ${isSel ? 'text-ink' : 'text-hoop'}`}>{e.name}</span>)}
                  {ev.length > 0 && <span className={`mt-1 block h-1.5 w-1.5 rounded-full sm:hidden ${isSel ? 'bg-ink' : 'bg-hoop'}`} />}
                </button>
              )
            })}
          </div>
        </div>

        <aside className="space-y-3">
          <h3 className="font-display text-xl uppercase">{selected.length ? 'Selected day' : 'No event on this day'}</h3>
          {selected.map((e) => (
            <div key={e.id} className="overflow-hidden rounded-2xl border border-white/10 bg-card">
              <div className="court h-20 p-3"><span className="rounded-full bg-hoop/15 px-2.5 py-0.5 text-xs font-bold uppercase text-hoop">{e.type}</span></div>
              <div className="space-y-2 p-4">
                <h4 className="text-lg font-bold leading-tight">{e.name}</h4>
                <p className="flex items-center gap-1 text-sm text-white/70"><CalIcon size={14} />{fmt(e.date)}</p>
                <p className="flex items-center gap-1 text-sm text-white/70"><MapPin size={14} />{e.venue}</p>
                <div className="flex gap-2 pt-2">
                  <button onClick={() => reg(e)} className="rounded-full bg-hoop px-4 py-2 font-bold text-ink hover:brightness-110">Register</button>
                  <a href={`#/events/${e.id}`} className="rounded-full border border-white/25 px-4 py-2 font-bold hover:bg-white/10">Details</a>
                </div>
              </div>
            </div>
          ))}
          <h3 className="pt-4 font-display text-xl uppercase">This month</h3>
          {monthEvents.length === 0 && <p className="text-sm text-white/60">No events this month.</p>}
          {monthEvents.map((e) => (
            <button key={e.id} onClick={() => setSel(key(e.date))} className="block w-full rounded-xl bg-card p-3 text-left hover:ring-1 hover:ring-hoop">
              <p className="font-semibold">{e.name}</p>
              <p className="text-xs text-white/60">{fmt(e.date)} · {e.city}</p>
            </button>
          ))}
        </aside>
      </div>
    </div>
  )
}
