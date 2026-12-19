import { useEffect, useState } from 'react'
import { supabase } from '../supabase'
import { inp, btn, btn2, friendly, Notice } from './shared.jsx'

const QL = ['Q1', 'Q2', 'Q3', 'Q4', 'OT']
const initQ = (q) => Array.from({ length: 5 }, (_, i) => (q?.[i] != null ? String(q[i]) : ''))

function ScoreRow({ m, name, reload }) {
  const [h, setH] = useState(initQ(m.home_q)), [a, setA] = useState(initQ(m.away_q)), [note, setNote] = useState(null)
  const [ask, setAsk] = useState(null), [askDel, setAskDel] = useState(false), [busy, setBusy] = useState(false)
  const final = m.status === 'final'
  const set = (arr, setter, i, v) => { const n = [...arr]; n[i] = v; setter(n); setAsk(null) }

  const check = () => {
    for (const [lbl, arr] of [[name(m.home), h], [name(m.away), a]])
      for (let i = 0; i < 4; i++) if (arr[i] === '' || !/^\d{1,3}$/.test(arr[i])) return { err: `${lbl}: enter a whole number for ${QL[i]}.` }
    if ((h[4] === '') !== (a[4] === '')) return { err: 'Enter overtime points for both teams, or leave both empty.' }
    const hq = h.filter((x) => x !== '').map(Number), aq = a.filter((x) => x !== '').map(Number)
    const th = hq.reduce((x, y) => x + y, 0), ta = aq.reduce((x, y) => x + y, 0)
    if (th === ta) return { err: 'A game cannot end level. Enter the overtime period.' }
    return { hq, aq, th, ta }
  }
  const review = () => { const r = check(); if (r.err) { setNote({ err: true, m: r.err }); setAsk(null) } else { setNote(null); setAsk(r) } }
  const publish = async () => {
    setBusy(true)
    const { error } = await supabase.from('matches').update({ status: 'final', home_q: ask.hq, away_q: ask.aq }).eq('id', m.id)
    setBusy(false)
    if (error) setNote({ err: true, m: friendly(error) }); else { setAsk(null); setNote({ m: 'Final score published. Standings will update.' }); reload() }
  }
  const remove = async () => {
    const { error } = await supabase.from('matches').delete().eq('id', m.id)
    if (error) setNote({ err: true, m: friendly(error) }); else reload()
  }
  const cell = 'min-h-11 w-full rounded-lg border border-white/20 bg-card px-2 text-center outline-none focus:border-hoop focus:ring-2 focus:ring-hoop/40'

  return (
    <div className="space-y-3 rounded-xl bg-ink p-4 text-sm">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <b className="text-base">{name(m.home)} vs {name(m.away)}</b>
        <span className={`rounded-full px-3 py-1 text-xs font-bold ${final ? 'bg-green-500/15 text-green-300' : 'bg-white/10 text-white/70'}`}>{final ? '✓ Final' : 'Upcoming'}</span>
      </div>
      <p className="text-xs text-white/60">{new Date(m.date).toLocaleString('en-PK', { dateStyle: 'medium', timeStyle: 'short' })}{m.venue ? ` · ${m.venue}` : ''}</p>
      <div className="grid grid-cols-[minmax(0,1fr)_repeat(5,3.25rem)] items-center gap-2">
        <span className="text-xs text-white/50">Points per period</span>
        {QL.map((l) => <span key={l} className="text-center text-xs font-bold text-white/60">{l}</span>)}
        <span className="truncate font-semibold">{name(m.home)}</span>
        {h.map((v, i) => <input key={i} type="number" inputMode="numeric" min="0" max="200" aria-label={`${name(m.home)} ${QL[i]}`} value={v} onChange={(e) => set(h, setH, i, e.target.value)} className={cell} />)}
        <span className="truncate font-semibold">{name(m.away)}</span>
        {a.map((v, i) => <input key={i} type="number" inputMode="numeric" min="0" max="200" aria-label={`${name(m.away)} ${QL[i]}`} value={v} onChange={(e) => set(a, setA, i, e.target.value)} className={cell} />)}
      </div>
      <p className="text-xs text-white/50">OT is only for games tied after Q4.</p>
      <Notice n={note} />
      {ask ? (
        <div role="alertdialog" aria-label="Confirm publish" className="space-y-2 rounded-lg bg-hoop/10 p-3">
          <p>Publish final score <b>{name(m.home)} {ask.th} - {ask.ta} {name(m.away)}</b>? It goes live on the public site.</p>
          <div className="flex gap-2"><button onClick={publish} disabled={busy} className={btn}>{busy ? 'Publishing…' : 'Yes, publish'}</button><button onClick={() => setAsk(null)} className={btn2}>Go back</button></div>
        </div>
      ) : askDel ? (
        <div role="alertdialog" aria-label="Confirm delete match" className="space-y-2 rounded-lg bg-red-500/10 p-3">
          <p>Delete this match? Its score will also be removed from the standings.</p>
          <div className="flex gap-2"><button onClick={remove} className="min-h-11 rounded-lg bg-red-600 px-4 font-bold text-white">Yes, delete</button><button onClick={() => setAskDel(false)} className={btn2}>Keep it</button></div>
        </div>
      ) : (
        <div className="flex flex-wrap items-center gap-3">
          <button onClick={review} className={btn}>{final ? 'Update final score' : 'Review and publish'}</button>
          <button onClick={() => setAskDel(true)} className="min-h-11 rounded-lg border border-red-400/50 px-4 font-bold text-red-300 hover:bg-red-500/10">Delete match</button>
        </div>
      )}
    </div>
  )
}

export default function Tournament() {
  const [evs, setEvs] = useState([]), [tms, setTms] = useState([]), [ms, setMs] = useState([])
  const [ev, setEv] = useState(''), [pick, setPick] = useState([]), [start, setStart] = useState(''), [venue, setVenue] = useState('')
  const [note, setNote] = useState(null), [busy, setBusy] = useState(false)
  const [made, setMade] = useState([])

  const load = async () => {
    const [e, t, m] = await Promise.all([
      supabase.from('events').select('id,name').order('date'),
      supabase.from('teams').select('id,name').order('name'),
      supabase.from('matches').select('*').order('date'),
    ])
    if (e.error || t.error || m.error) setNote({ err: true, m: friendly(e.error || t.error || m.error) })
    setEvs(e.data || []); setTms(t.data || []); setMs(m.data || [])
  }
  useEffect(() => { load() }, [])
  const name = (id) => tms.find((t) => t.id === id)?.name || id
  const mine = ms.filter((m) => m.event === ev)
  const toggle = (id) => { setPick(pick.includes(id) ? pick.filter((x) => x !== id) : [...pick, id]); setMade([]) }
  const n = pick.length, count = (n * (n - 1)) / 2

  const generate = async () => {
    if (!ev) return setNote({ err: true, m: 'Choose an event first.' })
    if (n < 2) return setNote({ err: true, m: 'Select at least 2 teams.' })
    if (!start) return setNote({ err: true, m: 'Choose the first match start time, including AM or PM.' })
    setBusy(true); setNote(null)
    const rows = []
    pick.forEach((h, i) => pick.slice(i + 1).forEach((a) => rows.push({
      id: `${ev}-${h}-${a}`, event: ev, home: h, away: a, venue: venue.trim(), status: 'upcoming',
      date: new Date(new Date(start).getTime() + rows.length * 2 * 3600000).toISOString(),
    })))
    const { error } = await supabase.from('matches').upsert(rows, { onConflict: 'id', ignoreDuplicates: true })
    setBusy(false)
    setNote(error ? { err: true, m: friendly(error) } : { m: `${rows.length} fixtures generated (existing ones kept). Refresh the public site to see them.` })
    if (!error) setMade(rows)
    load()
  }

  const list = made.length ? made.map((r) => [r.home, r.away, r.date]) : pick.flatMap((h, i) => pick.slice(i + 1).map((a) => [h, a, null]))

  return (
    <div className="space-y-6">
      <div className="space-y-4 rounded-2xl bg-card p-5">
        <h3 className="text-lg font-bold">1. Generate round-robin fixtures</h3>
        <p className="text-sm text-white/60">Every selected team plays every other team once, two hours apart. Create the event in the Events tab and add teams in the Teams tab first.</p>
        <div><label htmlFor="t-ev" className="mb-1 block text-sm font-semibold">Event or tournament <span aria-hidden="true" className="text-hoop">*</span></label>
          <select id="t-ev" value={ev} onChange={(e) => { setEv(e.target.value); setMade([]) }} className={inp}><option value="">Choose…</option>{evs.map((e) => <option key={e.id} value={e.id}>{e.name}</option>)}</select>
          {evs.length === 0 && <p className="mt-1 text-xs text-white/60">No events yet. Add one in the Events tab.</p>}</div>
        <fieldset><legend className="mb-1 text-sm font-semibold">Teams taking part ({n} selected)</legend>
          <div className="flex flex-wrap gap-2">
            {tms.map((t) => <button key={t.id} type="button" aria-pressed={pick.includes(t.id)} onClick={() => toggle(t.id)} className={`min-h-11 rounded-lg border-2 px-4 text-sm font-bold ${pick.includes(t.id) ? 'border-hoop bg-hoop text-ink' : 'border-white/20 bg-ink text-white/90 hover:border-hoop'}`}>{pick.includes(t.id) ? '✓ ' : ''}{t.name}</button>)}
          </div>
          {tms.length === 0 && <p className="mt-1 text-xs text-white/60">No teams yet. Add some in the Teams tab.</p>}</fieldset>
        <div><label htmlFor="t-start" className="mb-1 block text-sm font-semibold">First match starts <span aria-hidden="true" className="text-hoop">*</span></label>
          <input id="t-start" type="datetime-local" value={start} onChange={(e) => setStart(e.target.value)} onClick={(e) => e.currentTarget.showPicker?.()} style={{ colorScheme: 'dark' }} className={inp} /></div>
        <div><label htmlFor="t-venue" className="mb-1 block text-sm font-semibold">Venue or court</label>
          <input id="t-venue" value={venue} onChange={(e) => setVenue(e.target.value)} className={inp} /></div>
        <Notice n={note} />
        {list.length > 0 && (
          <div className="rounded-lg bg-ink p-3 text-sm">
            <p className="mb-2 font-bold">{made.length ? 'Generated fixtures' : 'Preview: fixtures that will be created'}</p>
            <ol className="space-y-1">
              {list.map(([h, a, d], i) => (
                <li key={h + a} className="flex justify-between gap-2"><span>{i + 1}. {name(h)} vs {name(a)}</span><span className="text-white/60">{d ? new Date(d).toLocaleString('en-PK', { dateStyle: 'medium', timeStyle: 'short' }) : ''}</span></li>
              ))}
            </ol>
          </div>
        )}
        <button onClick={generate} disabled={busy} className={btn}>{busy ? 'Generating…' : count > 0 ? `Generate ${count} fixture${count > 1 ? 's' : ''}` : 'Generate fixtures'}</button>
      </div>
      <div className="space-y-3 rounded-2xl bg-card p-5">
        <h3 className="text-lg font-bold">2. Enter scores {ev && `(${mine.length} matches)`}</h3>
        {!ev && <p className="text-sm text-white/60">Choose an event above to see its matches.</p>}
        {ev && mine.length === 0 && <p className="text-sm text-white/60">No matches for this event yet. Generate fixtures first.</p>}
        {mine.map((m) => <ScoreRow key={m.id + m.status} m={m} name={name} reload={load} />)}
      </div>
    </div>
  )
}