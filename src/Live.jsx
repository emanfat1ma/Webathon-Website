import { Fragment, useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { GoogleGenAI } from '@google/genai'
import { Radio, RefreshCw, Sparkles } from 'lucide-react'
import { useLive } from './LiveStore'
import bgVideo from './assets/videos/contact_page.mp4' // src/assets/videos/contact_page.mp4
import './Live.css'

/* ------------------------------------------------------------------
   CONFIG
   - VITE_GEMINI_API_KEY : read from your .env (already created)
   - VITE_API_URL        : optional backend base URL, e.g. http://localhost:4000/api
   Backend contract (all JSON):
     GET  {API}/live                -> { home, away, hs, as, period, clock?, ...any extra stats }
     GET  {API}/poll/{MATCH_ID}     -> { home: 450, away: 380 }
     POST {API}/poll/{MATCH_ID}/vote  body { side: "home" | "away" } -> { home, away }
   If VITE_API_URL is missing or unreachable, the page falls back to
   demoLive + a localStorage poll so it keeps working in demo mode.
------------------------------------------------------------------- */
const YOUTUBE_ID = 'a_Zes30k7jc'
const MATCH_ID = 'live-main'
const API = import.meta.env.VITE_API_URL?.replace(/\/$/, '')
const SEED = { home: 450, away: 380 }
const LS_VOTES = `pbbf-poll-${MATCH_ID}`
const LS_MINE = `pbbf-poll-mine-${MATCH_ID}`

const store = {
  get: (k) => { try { return localStorage.getItem(k) } catch { return null } },
  set: (k, v) => { try { localStorage.setItem(k, v) } catch { /* private mode */ } },
}

/* ------------------------------ UI bits ------------------------------ */
function Ball({ size }) {
  return (
    <svg viewBox="0 0 100 100" width={size} height={size} aria-hidden="true">
      <circle cx="50" cy="50" r="47" fill="#e8651a" stroke="#2a1206" strokeWidth="4" />
      <g fill="none" stroke="#2a1206" strokeWidth="3.5">
        <path d="M3 50h94M50 3v94" />
        <path d="M17 17c22 20 22 46 0 66M83 17c-22 20-22 46 0 66" />
      </g>
    </svg>
  )
}

function Hoop() {
  return (
    <svg viewBox="0 0 64 64" aria-hidden="true">
      <rect x="10" y="4" width="44" height="30" rx="3" fill="#ffffff14" stroke="#fff" strokeWidth="2" />
      <rect x="23" y="14" width="18" height="12" fill="none" stroke="#ff6a13" strokeWidth="2" />
      <ellipse cx="32" cy="38" rx="14" ry="4" fill="none" stroke="#ff6a13" strokeWidth="3.5" />
      <path d="M19 40l5 18M26 42l3 17M38 42l-3 17M45 40l-5 18M22 49h20" stroke="#ffffffaa" strokeWidth="1.3" fill="none" />
    </svg>
  )
}

/* ------------------------------ Data hooks ------------------------------ */
const readVotes = (d) => ({ home: Number(d?.home) || 0, away: Number(d?.away) || 0 })

function usePoll() {
  const [votes, setVotes] = useState(() => {
    try { return { ...SEED, ...JSON.parse(store.get(LS_VOTES) || '{}') } } catch { return SEED }
  })
  const [mine, setMine] = useState(() => store.get(LS_MINE))
  const [msg, setMsg] = useState({ text: '', err: false })
  const [shot, setShot] = useState(null)
  const [online, setOnline] = useState(false)

  // pull results from the backend and keep them fresh
  useEffect(() => {
    if (!API) return
    let stop = false
    const load = async () => {
      try {
        const r = await fetch(`${API}/poll/${MATCH_ID}`)
        if (!r.ok) throw new Error(r.status)
        const d = readVotes(await r.json())
        if (!stop) { setVotes(d); setOnline(true) }
      } catch { if (!stop) setOnline(false) }
    }
    load()
    const t = setInterval(load, 6000)
    return () => { stop = true; clearInterval(t) }
  }, [])

  const vote = useCallback(async (side) => {
    if (mine) return
    const before = votes
    const next = { ...votes, [side]: votes[side] + 1 }
    setVotes(next)       // optimistic update so the line moves instantly
    setMine(side)
    setShot({ side, id: Date.now() })
    setTimeout(() => setShot(null), 1000)
    setMsg({ text: 'Vote counted. Thanks for backing your team!', err: false })

    if (API) {
      try {
        const r = await fetch(`${API}/poll/${MATCH_ID}/vote`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ side }),
        })
        if (!r.ok) throw new Error(r.status)
        setVotes(readVotes(await r.json()))
        store.set(LS_MINE, side)
      } catch {
        setVotes(before); setMine(null)
        setMsg({ text: 'Could not reach the server. Your vote was not saved, try again.', err: true })
      }
    } else {
      store.set(LS_VOTES, JSON.stringify(next))
      store.set(LS_MINE, side)
    }
  }, [mine, votes])

  return { votes, mine, vote, msg, shot, online }
}

/* ------------------------------ Court + stream ------------------------------ */
function CourtStream() {
  const L = { pathLength: 1000 }
  return (
    <div className="lv-court" role="group" aria-label="Live stream on a basketball court">
      <svg viewBox="0 0 940 451" preserveAspectRatio="none" style={{ '--len': 1000 }} aria-hidden="true">
        <rect className="paint" x="10" y="160" width="120" height="131" />
        <rect className="paint" x="810" y="160" width="120" height="131" />
        <rect className="ln" {...L} x="10" y="10" width="920" height="431" />
        <path className="ln" {...L} d="M470 10V441" />
        <circle className="ln" {...L} cx="470" cy="225.5" r="60" />
        {/* left half */}
        <rect className="ln" {...L} x="10" y="160" width="120" height="131" />
        <path className="ln" {...L} d="M130 180.5A45 45 0 0 1 130 270.5" />
        <path className="ln" {...L} d="M10 45H100A200 200 0 0 1 100 406H10" />
        <path className="ln" {...L} d="M32 205V246" />
        <circle className="rim" cx="46" cy="225.5" r="8" />
        {/* right half */}
        <rect className="ln" {...L} x="810" y="160" width="120" height="131" />
        <path className="ln" {...L} d="M810 180.5A45 45 0 0 0 810 270.5" />
        <path className="ln" {...L} d="M930 45H840A200 200 0 0 0 840 406H930" />
        <path className="ln" {...L} d="M908 205V246" />
        <circle className="rim" cx="894" cy="225.5" r="8" />
      </svg>
      <div className="screen">
        <iframe
          src={`https://www.youtube.com/embed/${YOUTUBE_ID}?rel=0&modestbranding=1`}
          title="Live match stream"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
        />
      </div>
      <span className="cap">Centre court</span>
    </div>
  )
}

/* ------------------------------ Community poll ------------------------------ */
function Poll({ match, poll }) {
  const { votes, mine, vote, msg, shot, online } = poll
  const total = votes.home + votes.away
  const hp = total ? Math.round((votes.home / total) * 100) : 50
  const ap = 100 - hp
  const ballLeft = Math.min(94, Math.max(6, hp))

  return (
    <section className="lv-panel" aria-labelledby="poll-h">
      <div className="lv-hoop"><Hoop /></div>
      <span className="lv-tag">Community poll · {online ? 'synced' : API ? 'reconnecting' : 'demo mode'}</span>
      <h2 id="poll-h">Who takes the win?</h2>
      <p className="lv-sub">{total.toLocaleString()} fans have voted. The ball sits where the crowd stands.</p>

      <div className="lv-line" role="img" aria-label={`${match.home} ${hp} percent, ${match.away} ${ap} percent`}>
        <span className="pct h">{hp}%</span>
        <span className="pct a">{ap}%</span>
        <div className="track">
          <div className="fill" style={{ width: `${hp}%` }} />
          <div className="away" style={{ width: `${ap}%` }} />
          <div className="half" />
        </div>
        <div className="ball" style={{ left: `${ballLeft}%` }}><Ball size={38} /></div>
      </div>

      <div className="lv-teams">
        {[['home', match.home, 'h'], ['away', match.away, 'a']].map(([side, name, c]) => (
          <button
            key={side}
            className={`lv-team ${c} ${mine === side ? 'mine' : ''}`}
            onClick={() => vote(side)}
            disabled={!!mine}
            aria-pressed={mine === side}
          >
            <span className="nm">{name}</span>
            <span className="ct">{votes[side].toLocaleString()} votes</span>
            <span className="cta">{mine === side ? 'Your pick' : mine ? '' : `Vote ${name}`}</span>
          </button>
        ))}
      </div>

      {shot && <span key={shot.id} className={`lv-shot ${shot.side === 'home' ? 'h' : 'a'}`}><Ball size={34} /></span>}
      <p className={`lv-note ${msg.err ? 'err' : ''}`} role="status" aria-live="polite">{msg.text}</p>
    </section>
  )
}

/* Offline "AI coach": a simple win-probability model so the demo works with no key / no internet */
function localPredict(m, crowd) {
  const hs = Number(m.hs) || 0, as = Number(m.as) || 0
  const q = parseInt(String(m.period).replace(/\D/g, ''), 10) || 4
  const [mm, ss] = String(m.clock || '0:0').split(':').map(Number)
  const left = Math.max(0.5, Math.max(0, 4 - q) * 10 + (mm || 0) + (ss || 0) / 60)
  const lead = hs - as
  const z = lead / (1.1 * Math.sqrt(left)) + ((crowd - 50) / 100) * 0.4
  const hp = Math.min(97, Math.max(3, Math.round(100 / (1 + Math.exp(-1.6 * z)))))
  const winner = hp >= 50 ? m.home : m.away
  const leader = lead >= 0 ? m.home : m.away
  const gap = Math.abs(lead)
  return {
    winner, homeWinPct: hp,
    reasoning: gap === 0
      ? `It is dead level at ${hs}-${as} in ${m.period}, so every possession matters. The crowd is leaning ${crowd >= 50 ? m.home : m.away}, but this one is anyone's game.`
      : `${leader} lead ${Math.max(hs, as)}-${Math.min(hs, as)} with ${m.clock || 'time'} left in ${m.period}. ${winner} have the edge, but a quick run could flip it.`,
    keyFactor: gap >= 8 ? `${leader} up by ${gap} points` : gap === 0 ? 'Level score, momentum decides' : `${leader} lead by only ${gap}`,
  }
}

/* ------------------------------ AI predictor ------------------------------ */
function Predictor({ match, poll }) {
  const [state, setState] = useState({ status: 'idle', data: null, error: '' })
  const [cool, setCool] = useState(false)
  const timer = useRef(null)
  useEffect(() => () => clearTimeout(timer.current), [])

  const total = poll.votes.home + poll.votes.away
  const crowd = total ? Math.round((poll.votes.home / total) * 100) : 50

  // everything the model sees comes from the live feed, nothing is hard-coded
  const feed = useMemo(() => Object.entries(match).filter(([, v]) => v !== null && typeof v !== 'object'), [match])

  const run = async () => {
    setState({ status: 'loading', data: null, error: '' })
    setCool(true); timer.current = setTimeout(() => setCool(false), 6000)

    const key = import.meta.env.VITE_GEMINI_API_KEY
    let d = null
    if (key) {
      const prompt = `You are a basketball analyst. Here is the live match data as JSON:
${JSON.stringify(match)}
Fan poll: ${match.home} ${crowd}% vs ${match.away} ${100 - crowd}% (${total} votes).
Use only this data. Do not invent stats. Reply with JSON only:
{"winner": "<exact team name from the data>", "homeWinPct": <integer 0-100>, "reasoning": "<two exciting sentences>", "keyFactor": "<max 10 words>"}`
      try {
        const ai = new GoogleGenAI({ apiKey: key })
        const res = await ai.models.generateContent({
          model: 'gemini-2.5-flash',
          contents: prompt,
          config: { responseMimeType: 'application/json' },
        })
        d = JSON.parse(res.text.replace(/```json|```/g, '').trim())
        if (Number.isNaN(Math.round(Number(d.homeWinPct)))) d = null
      } catch (e) { console.warn('Gemini failed, using offline coach:', e); d = null }
    }
    if (!d) { await new Promise((r) => setTimeout(r, 900)); d = localPredict(match, crowd) }
    const hp = Math.min(100, Math.max(0, Math.round(Number(d.homeWinPct))))
    setState({ status: 'done', data: { ...d, hp }, error: '' })
  }

  const { status, data, error } = state

  return (
    <section className="lv-panel lv-ai" aria-labelledby="ai-h">
      <div className="top">
        <Sparkles size={34} />
        <div>
          <span className="lv-tag">Live AI predictor</span>
          <h2 id="ai-h">AI Coach</h2>
        </div>
      </div>
      <p className="lv-sub">Reads the current match feed and the fan poll, then calls the winner.</p>

      <dl className="feed" aria-label="Data sent to the AI">
        {feed.map(([k, v]) => (<Fragment key={k}><dt>{k}</dt><dd>{String(v)}</dd></Fragment>))}
        <dt>fan poll</dt><dd>{crowd}% / {100 - crowd}%</dd>
      </dl>

      <button className="lv-btn" onClick={run} disabled={status === 'loading' || cool}>
        {status === 'loading' ? <><RefreshCw size={16} className="lv-spin" /> Analysing…</> : <><Sparkles size={16} /> Predict the winner</>}
      </button>

      {status === 'loading' && <div className="lv-result" aria-hidden="true"><div className="lv-skel" /><div className="lv-skel" style={{ width: '80%' }} /><div className="lv-skel" style={{ width: '60%' }} /></div>}
      {status === 'error' && <p className="lv-note err" role="alert">{error}</p>}
      {status === 'done' && (
        <div className="lv-result" role="status">
          <div className="who">{data.winner} to win</div>
          <div className="prob" aria-hidden="true"><i className="h" style={{ width: `${data.hp}%` }} /><i className="a" style={{ width: `${100 - data.hp}%` }} /></div>
          <div className="pl"><span>{match.home} {data.hp}%</span><span>{match.away} {100 - data.hp}%</span></div>
          <p>{data.reasoning}</p>
          <div className="key">Key factor: {data.keyFactor}</div>
        </div>
      )}
    </section>
  )
}

/* ------------------------------ Page ------------------------------ */
export default function Live() {
  const { match, source } = useLive()
  const poll = usePoll()
  const clock = match.clock || match.time || ''

  return (
    <div className="live">
      <header className="lv-hero">
        <video src={bgVideo} autoPlay muted loop playsInline preload="auto" aria-hidden="true" />
        <div className="lv-wrap">
          <div className="lv-hero-row">
            <span className="lv-pill red"><span className="lv-dot" /> Live</span>
            {source === 'demo' && <span className="lv-pill ghost">Demo data</span>}
          </div>
          <h1>Live <em>Center</em></h1>
          <div className="lv-board" aria-label="Scoreboard">
            <div className="side"><small>Home</small><b>{match.home}</b></div>
            <div className="sc h">{match.hs}</div>
            <div className="mid"><span>{match.period}</span>{clock && <span>{clock}</span>}</div>
            <div className="sc">{match.as}</div>
            <div className="side"><small>Away</small><b>{match.away}</b></div>
          </div>
        </div>
      </header>

      <main className="lv-wrap lv-sec">
        <div className="lv-court-wrap">
          <div className="head">
            <h2><Radio size={22} color="#e5000f" /> Live stream</h2>
            <span className="lv-pill red"><span className="lv-dot" /> On air</span>
          </div>
          <CourtStream />
        </div>
        <div className="lv-grid lv-below">
          <Poll match={match} poll={poll} />
          <Predictor match={match} poll={poll} />
        </div>
      </main>
    </div>
  )
}