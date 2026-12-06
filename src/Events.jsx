import { useEffect, useMemo, useRef, useState } from 'react'
import { Calendar, MapPin, Search, Bell } from 'lucide-react'
import { events } from './data'
import './Events.css'

/* Usage in App.jsx:
     import Events from './Events'
     ...and delete the old inline `function Events` in App.jsx.
   The component keeps the same props: <Events reg={setReg} /> */

/* ------------------------------ small svg pieces ------------------------------ */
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

/* ------------------------------ helpers ------------------------------ */
function useCountdown(date) {
  const [now, setNow] = useState(Date.now())
  useEffect(() => { const t = setInterval(() => setNow(Date.now()), 1000); return () => clearInterval(t) }, [])
  const s = Math.max(0, Math.floor((new Date(date) - now) / 1000))
  return [['Days', Math.floor(s / 86400)], ['Hrs', Math.floor(s / 3600) % 24], ['Min', Math.floor(s / 60) % 60], ['Sec', s % 60]]
}

const fmt = (d) => new Date(d).toLocaleString('en-PK', { dateStyle: 'medium', timeStyle: 'short' })
const daysTo = (d) => Math.ceil((new Date(d) - Date.now()) / 86400000)

// Build a Google Calendar "add event" link for a given event
function googleCalendarLink(e) {
  const start = new Date(e.date)
  // Default duration 2 hours if no end time
  const end = new Date(start.getTime() + 2 * 60 * 60 * 1000)

  // Google expects UTC format: YYYYMMDDTHHmmssZ
  const toGCal = (d) =>
    d.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '')

  const params = new URLSearchParams({
    action: 'TEMPLATE',
    text: `PBBF: ${e.name}`,
    dates: `${toGCal(start)}/${toGCal(end)}`,
    details: `${e.desc || 'Basketball event'} — Entry fee: ${e.fee || 'N/A'}`,
    location: e.venue || 'Pakistan',
  })

  return `https://calendar.google.com/calendar/render?${params.toString()}`
}

/* ------------------------------ ticket card ------------------------------ */
function Ticket({ e, onRemind }) {
  const ref = useRef(null)
  const [seen, setSeen] = useState(false)
  const [shoot, setShoot] = useState(false)
  const d = new Date(e.date)
  const left = daysTo(e.date)

  // fade-and-rise when the ticket scrolls into view
  useEffect(() => {
    if (!('IntersectionObserver' in window)) { setSeen(true); return }
    const io = new IntersectionObserver(([en]) => { if (en.isIntersecting) { setSeen(true); io.disconnect() } }, { threshold: 0.15 })
    io.observe(ref.current)
    return () => io.disconnect()
  }, [])

  // 3D tilt + spotlight that follows the cursor
  const move = (ev) => {
    const el = ev.currentTarget
    const r = el.getBoundingClientRect()
    const x = (ev.clientX - r.left) / r.width
    const y = (ev.clientY - r.top) / r.height
    el.style.setProperty('--ry', `${(x - 0.5) * 10}deg`)
    el.style.setProperty('--rx', `${(0.5 - y) * 8}deg`)
    el.style.setProperty('--mx', `${x * 100}%`)
    el.style.setProperty('--my', `${y * 100}%`)
  }
  const leave = (ev) => { ev.currentTarget.style.setProperty('--rx', '0deg'); ev.currentTarget.style.setProperty('--ry', '0deg') }

  // ball arcs into the hoop, then the Google Calendar opens
  const remind = () => {
    if (shoot) return
    setShoot(true)
    setTimeout(() => {
      setShoot(false)
      window.open(googleCalendarLink(e), '_blank', 'noopener,noreferrer')
      onRemind?.(e)
    }, 700)
  }

  return (
    <div ref={ref} className={`ev-card ${seen ? 'in' : ''}`}>
      <article className="ev-tk" onMouseMove={move} onMouseLeave={leave}>
        <div className="ev-top">
          <svg className="lines" viewBox="0 0 300 140" preserveAspectRatio="none" aria-hidden="true">
            <path d="M150 0V140" /><circle cx="150" cy="70" r="36" />
            <rect x="-2" y="40" width="64" height="60" /><rect x="238" y="40" width="64" height="60" />
          </svg>
          <span className="ev-type">{e.type}</span>
          <div className="ev-date" aria-label={fmt(e.date)}>
            <b>{String(d.getDate()).padStart(2, '0')}</b>
            <small>{d.toLocaleString('en', { month: 'short' })}</small>
          </div>
          <div className="ev-ballsm"><Ball size={62} /></div>
        </div>
        <span className={`ev-days ${left < 0 ? 'done' : ''}`}>{left < 0 ? 'Final buzzer' : left === 0 ? 'Tip-off today' : `Tip-off in ${left} d`}</span>

        <div className="ev-perf" />

        <div className="ev-body">
          <h3>{e.name}</h3>
          <p className="meta"><Calendar size={14} />{fmt(e.date)}</p>
          <p className="meta"><MapPin size={14} />{e.venue}</p>
          {!!e.divisions?.length && <div className="ev-divs">{e.divisions.map((x) => <span key={x}>{x}</span>)}</div>}
          <div className="ev-foot">
            <div className="ev-fee"><small>Entry fee</small><b>{e.fee}</b></div>
            <div className="ev-bc" aria-hidden="true" />
          </div>
          <div className="ev-acts">
            <button className="ev-btn" onClick={remind} disabled={shoot}>
              <Bell size={14} style={{ marginRight: 6, verticalAlign: '-2px' }} />
              Set reminder
            </button>
            <a className="ev-btn ghost" href={`#/events/${e.id}`}>Details</a>
          </div>
        </div>

        {shoot && (<><div className="ev-hoopsm"><Hoop /></div><span className="ev-shot"><Ball size={30} /></span><span className="ev-swish">Swish!</span></>)}
      </article>
    </div>
  )
}

/* ------------------------------ page ------------------------------ */
export default function Events() {
  const [q, setQ] = useState('')
  const [type, setType] = useState('All')
  const [order, setOrder] = useState('date')

  const sorted = useMemo(() => [...events].sort((a, b) => new Date(a.date) - new Date(b.date)), [])
  const next = sorted.find((e) => new Date(e.date) > Date.now()) || sorted[0]
  const clock = useCountdown(next?.date)

  const types = useMemo(() => ['All', ...new Set(events.map((e) => e.type))], [])
  const list = useMemo(() => {
    const l = sorted.filter((e) => (type === 'All' || e.type === type) && e.name.toLowerCase().includes(q.toLowerCase()))
    return order === 'name' ? [...l].sort((a, b) => a.name.localeCompare(b.name)) : l
  }, [sorted, type, q, order])

  const stats = [
    [events.length, 'Events'],
    [new Set(events.map((e) => e.type)).size, 'Formats'],
    [new Set(events.map((e) => e.venue)).size, 'Venues'],
    [new Set(events.flatMap((e) => e.divisions || [])).size, 'Divisions'],
  ]

  return (
    <div className="ev">
      <header className="ev-hero">
        <svg className="court-bg" viewBox="0 0 940 451" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
          <rect x="10" y="10" width="920" height="431" /><path d="M470 10V441" /><circle cx="470" cy="225" r="60" />
          <rect x="10" y="160" width="140" height="131" /><rect x="790" y="160" width="140" height="131" />
          <path d="M10 45H100A200 200 0 0 1 100 406H10M930 45H840A200 200 0 0 0 840 406H930" />
        </svg>
        <div className="ev-wrap">
          <div>
            <span className="ev-tag">Demo data · Sample listings</span>
            <h1>Game <em>Day</em> Events</h1>
            <p className="lede">Championships, leagues and tournaments across Pakistan. Pick a ticket, set a reminder, and get ready for tip-off.</p>
            {next && (
              <>
                <div className="ev-clock" role="timer" aria-label={`Countdown to ${next.name}`}>
                  <span className="lbl">Next tip-off · {next.name}</span>
                  {clock.map(([l, v]) => (<div className="cell" key={l}><b key={v}>{String(v).padStart(2, '0')}</b><small>{l}</small></div>))}
                </div>
                <div style={{ marginTop: 20 }}>
                  <button
                    className="ev-btn"
                    onClick={() => window.open(googleCalendarLink(next), '_blank', 'noopener,noreferrer')}
                  >
                    <Bell size={14} style={{ marginRight: 6, verticalAlign: '-2px' }} />
                    Set reminder for this one
                  </button>
                </div>
              </>
            )}
          </div>
          <div className="ev-arena" aria-hidden="true">
            <div className="hoop"><Hoop /></div>
            <div className="ev-floor" />
            <div className="ev-shadow" />
            <div className="ev-ball"><Ball size={112} /></div>
          </div>
        </div>
      </header>

      <div className="ev-ticker" aria-hidden="true">
        <div className="tr">
          {[0, 1].map((g) => (
            <span className="grp" key={g}>
              {sorted.map((e) => (<span key={e.id + g}><b>●</b>{e.name} · {new Date(e.date).toLocaleDateString('en', { day: 'numeric', month: 'short' })}</span>))}
            </span>
          ))}
        </div>
      </div>

      <div className="ev-wrap">
        <div className="ev-score" aria-label="Season at a glance">
          {stats.map(([n, l]) => (<div className="s" key={l}><b>{n}</b><span>{l}</span></div>))}
        </div>

        <div className="ev-controls">
          <label className="ev-search">
            <Search size={18} />
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search events" aria-label="Search events" />
          </label>
          <div className="ev-chips">
            {types.map((t) => (<button key={t} className={`ev-chip ${type === t ? 'on' : ''}`} onClick={() => setType(t)} aria-pressed={type === t}>{t}</button>))}
            <span className="sp" />
            <button className="ev-chip" onClick={() => setOrder(order === 'date' ? 'name' : 'date')}>Sort: {order === 'date' ? 'Soonest' : 'A to Z'}</button>
            <span className="ev-count" aria-live="polite">{list.length} {list.length === 1 ? 'game' : 'games'}</span>
          </div>
        </div>

        {list.length ? (
          <div className="ev-grid">{list.map((e) => <Ticket key={e.id} e={e} />)}</div>
        ) : (
          <div className="ev-empty">
            <div className="ev-ballsm"><Ball size={62} /></div>
            <h2>Air ball!</h2>
            <p>No events match that search.</p>
            <button className="ev-btn" onClick={() => { setQ(''); setType('All') }}>Clear filters</button>
          </div>
        )}
      </div>
    </div>
  )
}