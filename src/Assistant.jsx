import { useEffect, useRef, useState } from 'react'
import { Mic, X, Send, Volume2, VolumeX, MessageCircle } from 'lucide-react'
import { events, matches, teams, teamName as tn, contacts } from './data'
import { standings } from './standings'

const SUGG = ['When is the next tournament?', 'When is the next match?', 'What was the latest result?', 'Who is leading the standings?', 'How do I buy tickets?', 'How do I contact the media team?']
const fmt = (d) => new Date(d).toLocaleString('en-PK', { dateStyle: 'full', timeStyle: 'short' })
const sum = (q) => (q || []).reduce((a, b) => a + b, 0)
const has = (s, ...w) => w.some((x) => s.includes(x))
const SKIP = ['basketball', 'team', 'division', 'association']

function answer(raw) {
  const q = raw.toLowerCase().replace(/[?.!,]/g, ' ')
  const now = Date.now()
  const byDate = (a, b) => new Date(a.date) - new Date(b.date)
  const upEv = events.filter((e) => new Date(e.date) >= now).sort(byDate)
  const team = teams.find((t) => t.name.toLowerCase().split(' ').filter((w) => w.length >= 3 && !SKIP.includes(w)).some((w) => q.includes(w)))
  const mine = (m) => !team || m.home === team.id || m.away === team.id
  const upM = matches.filter((m) => m.status !== 'final' && new Date(m.date) >= now && mine(m)).sort(byDate)
  const fin = matches.filter((m) => m.status === 'final' && m.home_q?.length && mine(m)).sort((a, b) => byDate(b, a))
  const ev = upEv[0]

  if (has(q, 'contact', 'email', 'phone', 'media', 'call')) {
    const c = contacts.find((x) => /media/i.test(`${x.role} ${x.name}`)) || contacts[0]
    return c ? { t: `You can reach ${c.name}${c.email ? ' at ' + c.email : ''}${c.phone ? ' or ' + c.phone : ''}.`, l: [['Contact directory', '#/contacts']] } : { t: 'No contacts are listed yet.', l: [] }
  }
  if (has(q, 'ticket', 'seat', 'buy', 'book')) return { t: `Open the For fans page, pick an event, choose your seats on the map and check out.${ev ? ' The next event is ' + ev.name + ' on ' + fmt(ev.date) + '.' : ''}`, l: [['Buy tickets', '#/fans']] }
  if (has(q, 'register', 'registration', 'sign up', 'enter a team')) return { t: `Open Events, choose an event and press Register.${ev ? ' The next event is ' + ev.name + '.' : ''}`, l: [['Events', '#/events']] }
  if (has(q, 'standing', 'table', 'rank', 'leading', 'top team')) {
    for (const e of events) { const t = standings(e.id); if (t.length && t[0].p > 0) return { t: `In ${e.name}, ${t[0].name} lead with ${t[0].w} wins and ${t[0].l} losses, ${t[0].pts} points.`, l: [['See standings', '#/teams/fixtures']] } }
    return { t: 'There are no finished matches yet, so there are no standings.', l: [] }
  }
  if (has(q, 'result', 'score', 'won', 'win', 'latest', 'last game', 'last match')) {
    const m = fin[0]
    return m ? { t: `${tn(m.home)} ${sum(m.home_q)}, ${tn(m.away)} ${sum(m.away_q)}. ${sum(m.home_q) > sum(m.away_q) ? tn(m.home) : tn(m.away)} won.`, l: [['Match details', `#/fixtures/${m.id}`]] } : { t: 'No finished matches found yet.', l: [] }
  }
  if (has(q, 'match', 'game', 'fixture', 'play')) {
    const m = upM[0]
    return m ? { t: `${tn(m.home)} play ${tn(m.away)} on ${fmt(m.date)}${m.venue ? ' at ' + m.venue : ''}.`, l: [['Fixtures', '#/teams/fixtures']] } : { t: 'No upcoming matches are scheduled.', l: [] }
  }
  if (has(q, 'venue', 'where', 'court', 'arena', 'map')) return ev ? { t: `${ev.name} is at ${ev.venue}${ev.city ? ', ' + ev.city : ''}.`, l: [['Map', '#/explore/map']] } : { t: 'No upcoming events found.', l: [] }
  if (has(q, 'tournament', 'event', 'championship', 'league', 'when', 'calendar', 'next')) return ev ? { t: `The next event is ${ev.name} on ${fmt(ev.date)} at ${ev.venue}.`, l: [['Event details', `#/events/${ev.id}`], ['Calendar', '#/events/calendar']] } : { t: 'There are no upcoming events yet.', l: [] }
  return { t: 'Sorry, I can answer questions about events, matches, results, standings, tickets and contacts. Try one of the suggestions.', l: [] }
}

const SR = typeof window !== 'undefined' ? window.SpeechRecognition || window.webkitSpeechRecognition : null
const speak = (t) => {
  if (!('speechSynthesis' in window)) return
  speechSynthesis.cancel()
  const u = new SpeechSynthesisUtterance(t); u.lang = 'en-US'; u.rate = 0.95
  speechSynthesis.speak(u)
}

export default function Assistant() {
  const [open, setOpen] = useState(false), [text, setText] = useState(''), [res, setRes] = useState(null)
  const [listening, setListening] = useState(false), [aloud, setAloud] = useState(true), [err, setErr] = useState('')
  const recRef = useRef(null), inRef = useRef(null)

  const ask = (q) => {
    if (!q.trim()) return
    const a = answer(q)
    setRes({ q, ...a }); setText(''); setErr('')
    if (aloud) speak(a.t)
  }
  const close = () => { window.speechSynthesis?.cancel(); recRef.current?.abort?.(); setListening(false); setOpen(false) }
  useEffect(() => { if (open) inRef.current?.focus({ preventScroll: true }) }, [open])
  useEffect(() => { const f = (e) => e.key === 'Escape' && open && close(); addEventListener('keydown', f); return () => removeEventListener('keydown', f) })

  const listen = () => {
    if (listening) { recRef.current?.stop(); return }
    const r = new SR(); recRef.current = r
    r.lang = 'en-US'; r.interimResults = false
    r.onresult = (e) => ask(e.results[0][0].transcript)
    r.onerror = (e) => { setListening(false); setErr(e.error === 'not-allowed' ? 'Microphone is blocked. Allow it in the browser, or type your question.' : 'I could not hear that. Try again or type your question.') }
    r.onend = () => setListening(false)
    setErr(''); setListening(true); r.start()
  }

  return (
    <>
      <button onClick={() => (open ? close() : setOpen(true))} aria-expanded={open} aria-label="Open basketball assistant" className="fixed bottom-32 left-4 z-40 flex min-h-12 items-center gap-2 rounded-full bg-hoop px-5 font-bold text-ink shadow-lg hover:brightness-110">
        <MessageCircle size={20} /> Ask
      </button>
      {open && (
            <section role="dialog" aria-label="Basketball assistant" className="fixed bottom-4 left-4 z-50 max-h-[calc(100dvh-6rem)] w-[calc(100vw-2rem)] max-w-sm space-y-3 overflow-y-auto rounded-2xl border border-white/15 bg-card p-4 shadow-2xl">              <div className="sticky -top-4 z-10 -mt-4 flex items-center justify-between bg-card pt-4">
            <h2 className="font-display text-xl uppercase">Basketball assistant</h2>
            <div className="flex gap-1">
              <button onClick={() => { setAloud(!aloud); window.speechSynthesis?.cancel() }} aria-pressed={aloud} aria-label={aloud ? 'Turn off reading aloud' : 'Turn on reading aloud'} className="flex h-11 w-11 items-center justify-center rounded-full hover:bg-white/10">{aloud ? <Volume2 size={20} /> : <VolumeX size={20} />}</button>
              <button onClick={close} aria-label="Close assistant" className="flex h-11 w-11 items-center justify-center rounded-full hover:bg-white/10"><X size={20} /></button>
            </div>
          </div>
          <div aria-live="polite" className="min-h-20 rounded-xl bg-ink p-3 text-sm">
            {res ? (<>
              <p className="text-white/60">You asked: “{res.q}”</p>
              <p className="mt-2 text-base font-semibold">{res.t}</p>
              <div className="mt-2 flex flex-wrap gap-2">{res.l.map(([l, h]) => <a key={h} href={h} onClick={close} className="rounded-full border border-hoop px-3 py-1.5 text-hoop hover:bg-hoop/10">{l}</a>)}
                <button onClick={() => speak(res.t)} className="rounded-full border border-white/25 px-3 py-1.5 hover:bg-white/10">Read aloud</button></div>
            </>) : <p className="text-white/70">Ask by voice, type, or tap a suggestion. Answers use the data on this site (demo data until real data is added).</p>}
          </div>
          {err && <p role="alert" className="text-sm font-semibold text-red-300">✕ {err}</p>}
          <div className="flex flex-wrap gap-2">{SUGG.map((s) => <button key={s} onClick={() => ask(s)} className="min-h-11 rounded-full bg-ink px-3 text-left text-xs font-semibold hover:ring-1 hover:ring-hoop">{s}</button>)}</div>
          <form onSubmit={(e) => { e.preventDefault(); ask(text) }} className="flex gap-2">
            <label htmlFor="asst-q" className="sr-only">Type your question</label>
            <input id="asst-q" ref={inRef} value={text} onChange={(e) => setText(e.target.value)} placeholder="Type a question" className="min-h-11 w-full rounded-lg border border-white/20 bg-ink px-3 outline-none focus:border-hoop" />
            {SR && <button type="button" onClick={listen} aria-pressed={listening} aria-label={listening ? 'Stop listening' : 'Ask by voice'} className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full ${listening ? 'animate-pulse bg-red-600' : 'bg-white/10 hover:bg-white/20'}`}><Mic size={20} /></button>}
            <button aria-label="Send question" className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-hoop text-ink"><Send size={18} /></button>
          </form>
          {!SR && <p className="text-xs text-white/60">Voice input needs Chrome or Edge. Typing and the suggestions still work.</p>}
        </section>
      )}
    </>
  )
}