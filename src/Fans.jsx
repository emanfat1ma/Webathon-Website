import { useEffect, useMemo, useRef, useState } from 'react'
import { supabase } from './supabase'
import { events, matches, teamName } from './data'
import './Fans.css'

const fmtRs = (n) => 'Rs ' + n.toLocaleString('en-US')
const TIERS = [
  { n: 'General', p: 500, gate: 'B', c: '#2f4a8f', d: 'Upper bowl' },
  { n: 'Courtside', p: 2000, gate: 'A', c: '#ff9a5c', d: 'Behind the baseline' },
  { n: 'VIP lounge', p: 5000, gate: 'V', c: '#7a3ff0', d: 'Lounge + food' },
]
const VIEWS = { 0: [[20, 75, 200, 150], [180, 75, 200, 150]], 1: [[80, 60, 240, 180]], 2: [[120, 0, 160, 120]] }
const DOW = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
const dkey = (d) => { const x = new Date(d); return `${x.getFullYear()}-${x.getMonth()}-${x.getDate()}` }
const fmtDT = (d) => new Date(d).toLocaleString('en-PK', { dateStyle: 'medium', timeStyle: 'short' })
const seedOf = (id) => String(id).split('').reduce((a, c) => a + c.charCodeAt(0), 0)
const hash = (n) => { const x = Math.sin(n * 127.1) * 43758.5453; return x - Math.floor(x) }
const SEATS = (() => {
  const out = []; let k = 0
  const add = (z, x, y, row, seat) => out.push({ z, x, y, row, seat, k: k++, id: `${z}-${row}-${seat}` })
  let s = 1
  for (let x = 118; x <= 282; x += 12, s++) { add(1, x, 81.5, 'A', s); add(1, x, 87.5, 'B', s); add(1, x, 212.5, 'C', s); add(1, x, 218.5, 'D', s) }
  s = 1
  for (let y = 102; y <= 198; y += 12, s++) { add(1, 115, y, 'E', s); add(1, 121, y, 'F', s); add(1, 279, y, 'G', s); add(1, 285, y, 'H', s) }
  for (let side = 0; side < 2; side++) {
    let r = 1
    for (let y = 64; y <= 238; y += 11, r++) {
      s = 1
      for (let x = side ? 316 : 50; side ? x <= 350 : x <= 88; x += 11, s++) add(0, x, y, 'R' + r, s + (side ? 20 : 0))
    }
  }
  let r = 1
  for (let y = 19; y <= 45; y += 11, r++) { s = 1; for (let x = 146; x <= 254; x += 12, s++) add(2, x, y, 'V' + r, s) }
  return out
})()

function Booking({ ev }) {
  const matchKey = `${ev.id} · ${ev.name}`
  const seed = seedOf(ev.id)
  const TARGET = new Date(ev.date).getTime()
  const [dbTaken, setDbTaken] = useState(() => new Set())
  const reduce = typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches
  const [q, setQ] = useState([1, 0, 0])
  const [picks, setPicks] = useState([[], [], []])
  const [active, setActive] = useState(0)
  const [orderNo, setOrderNo] = useState(123)
  const [status, setStatus] = useState({ m: '', err: false })
  const [buying, setBuying] = useState('idle') // idle | processing | tearing
  const [pop, setPop] = useState(0)
  const [now, setNow] = useState(Date.now())
  const [zone, setZone] = useState(-1) // zone whose seats are mounted
  const [zoomed, setZoomed] = useState(false)
  const [vb, setVb] = useState([0, 0, 400, 300])
  const [reminders, setReminders] = useState({})
  const [email, setEmail] = useState('')
  const [nmsg, setNmsg] = useState('')
  const [drawn, setDrawn] = useState(false)
  const [checkout, setCheckout] = useState(false)
  const [form, setForm] = useState({ name: '', email: '', phone: '', pay: 'Pay at the gate', agree: false })
  const [errs, setErrs] = useState({})
  const [receipt, setReceipt] = useState(null)
  const vbRef = useRef([0, 0, 400, 300]), raf = useRef(0), timers = useRef([])
  const mapRef = useRef(null), tkRef = useRef(null), courtRef = useRef(null), cvRef = useRef(null)
  const parts = useRef([]), cfRaf = useRef(0)

  const loadTaken = async () => {
    if (!supabase) return
    const { data } = await supabase.rpc('taken_seats', { p_match: matchKey })
    if (data) setDbTaken(new Set(data.map((r) => (typeof r === 'string' ? r : r.seat))))
  }
  useEffect(() => { loadTaken() }, [])
  const isTaken = (d) => hash(d.k + 3 + seed) < 0.12 || dbTaken.has(d.id)

  const count = q.reduce((a, b) => a + b, 0)
  const total = q.reduce((a, n, i) => a + n * TIERS[i].p, 0)

  /* countdown */
  useEffect(() => { const t = setInterval(() => setNow(Date.now()), 1000); return () => clearInterval(t) }, [])
  const s = Math.max(0, Math.floor((TARGET - now) / 1000))
  const clock = [['Days', Math.floor(s / 86400)], ['Hrs', Math.floor(s % 86400 / 3600)], ['Min', Math.floor(s % 3600 / 60)], ['Sec', s % 60]]

  /* court draws when scrolled into view */
  useEffect(() => {
    if (!('IntersectionObserver' in window)) { setDrawn(true); return }
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setDrawn(true); io.disconnect() } }, { threshold: 0.3 })
    courtRef.current && io.observe(courtRef.current)
    return () => io.disconnect()
  }, [])

  useEffect(() => () => { cancelAnimationFrame(raf.current); cancelAnimationFrame(cfRaf.current); timers.current.forEach(clearTimeout) }, [])
  const later = (fn, ms) => { const t = setTimeout(fn, ms); timers.current.push(t); return t }

  /* confetti */
  const burst = () => {
    if (reduce || !cvRef.current) return
    const cv = cvRef.current, cx = cv.getContext('2d'), k = devicePixelRatio || 1
    cv.width = innerWidth * k; cv.height = innerHeight * k
    const cols = ['#ff6a13', '#ff9a5c', '#ffffff', '#7a3ff0', '#2f4a8f']
    for (let i = 0; i < 140; i++) parts.current.push({ x: innerWidth / 2, y: innerHeight * 0.45, vx: (Math.random() - 0.5) * 16, vy: -Math.random() * 14 - 4, r: Math.random() * 6 + 3, c: cols[i % 5], a: Math.random() * 6, va: (Math.random() - 0.5) * 0.4, life: 1 })
    const loop = () => {
      cx.clearRect(0, 0, cv.width, cv.height)
      parts.current = parts.current.filter((p) => p.life > 0)
      parts.current.forEach((p) => {
        p.vy += 0.35; p.x += p.vx; p.y += p.vy; p.vx *= 0.99; p.a += p.va; p.life -= 0.008
        cx.save(); cx.translate(p.x * k, p.y * k); cx.rotate(p.a); cx.globalAlpha = Math.max(0, p.life); cx.fillStyle = p.c
        cx.fillRect(-p.r * k, -p.r * k / 2, p.r * 2 * k, p.r * k); cx.restore()
      })
      if (parts.current.length) cfRaf.current = requestAnimationFrame(loop); else cx.clearRect(0, 0, cv.width, cv.height)
    }
    cancelAnimationFrame(cfRaf.current); loop()
  }

  /* tilt */
  const tiltMove = (e) => {
    if (reduce || buying === 'tearing' || !tkRef.current) return
    const r = e.currentTarget.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5
    tkRef.current.style.animation = 'none'
    tkRef.current.style.transform = `rotateY(${x * 26}deg) rotateX(${-y * 18}deg)`
  }
  const tiltLeave = () => { if (tkRef.current) { tkRef.current.style.animation = ''; tkRef.current.style.transform = '' } }
  const cardMove = (e) => {
    if (reduce) return
    const c = e.currentTarget, r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height
    c.style.transform = `perspective(700px) rotateY(${(x - 0.5) * 14}deg) rotateX(${(0.5 - y) * 10}deg) translateY(-4px)`
    c.style.setProperty('--mx', x * 100 + '%'); c.style.setProperty('--my', y * 100 + '%')
  }
  const cardLeave = (e) => { e.currentTarget.style.transform = '' }

  /* seat map zoom */
  const tween = (to) => {
    cancelAnimationFrame(raf.current)
    if (reduce) { vbRef.current = to; setVb(to); return }
    const from = vbRef.current, t0 = performance.now()
    const f = (t) => {
      const p = Math.min(1, (t - t0) / 650), e = p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2
      const v = from.map((n, i) => n + (to[i] - n) * e)
      vbRef.current = v; setVb(v)
      if (p < 1) raf.current = requestAnimationFrame(f)
    }
    raf.current = requestAnimationFrame(f)
  }
  const zoomTo = (z, e) => {
    let v = VIEWS[z][0]
    if (z === 0 && e && mapRef.current) { const r = mapRef.current.getBoundingClientRect(); v = (e.clientX - r.left) / r.width > 0.5 ? VIEWS[0][1] : VIEWS[0][0] }
    setZone(z); setActive(z); setZoomed(true); tween(v); setPop((p) => p + 1)
  }
  const unzoom = () => { setZoomed(false); tween([0, 0, 400, 300]); later(() => setZone(-1), reduce ? 0 : 400) }
  useEffect(() => {
    const f = (e) => { if (e.key !== 'Escape') return; if (checkout && buying === 'idle') setCheckout(false); else if (zoomed) unzoom() }
    addEventListener('keydown', f); return () => removeEventListener('keydown', f)
  })

  const pickSeat = (d) => {
    if (isTaken(d)) return
    const cur = picks[d.z], has = cur.includes(d.id)
    if (!has && cur.length >= 10) return
    const next = has ? cur.filter((x) => x !== d.id) : [...cur, d.id]
    setPicks(picks.map((p, i) => (i === d.z ? next : p)))
    setQ(q.map((n, i) => (i === d.z ? next.length : n)))
    setActive(d.z); setStatus({ m: '', err: false }); setPop((p) => p + 1)
  }
  const step = (i, dir) => {
    setQ(q.map((n, j) => (j === i ? Math.max(0, Math.min(10, n + dir)) : n)))
    setPicks(picks.map((p, j) => (j === i ? [] : p)))
    setActive(i); setStatus({ m: '', err: false }); setPop((p) => p + 1)
  }

  const openCheckout = () => {
    if (!total) { setStatus({ m: 'Add at least one ticket first.', err: true }); return }
    setStatus({ m: '', err: false }); setErrs({}); setReceipt(null); setCheckout(true)
  }
  const setF = (k, v) => setForm((f) => ({ ...f, [k]: v }))
  const placeOrder = async (e) => {
    e.preventDefault()
    const er = {}
    if (form.name.trim().length < 2) er.name = 'Enter your full name.'
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(form.email.trim())) er.email = 'Enter a valid email like name@example.com.'
    if (!/^[+\d][\d\s-]{8,15}$/.test(form.phone.trim())) er.phone = 'Enter a valid phone number like 0300 1234567.'
    if (!form.agree) er.agree = 'Please accept the ticket terms.'
    setErrs(er)
    if (Object.keys(er).length) return
    setBuying('processing')
    const tickets = q.map((n, i) => ({ tier: TIERS[i].n, qty: n, price: TIERS[i].p, seats: picks[i] })).filter((t) => t.qty > 0)
    let no = null
    if (supabase) {
      const { data, error } = await supabase.rpc('place_ticket_order', {
        p_match: matchKey, p_tickets: tickets, p_total: total,
        p_name: form.name.trim(), p_email: form.email.trim().toLowerCase(), p_phone: form.phone.trim(), p_payment: form.pay,
      })
      if (error) { setBuying('idle'); setErrs({ form: 'Could not save your order: ' + error.message }); loadTaken(); return }
      no = data
    } else await new Promise((r) => setTimeout(r, 700))
    setCheckout(false); loadTaken()
    if (no != null) setOrderNo(Number(no))
    setReceipt({ no, total, count, tickets, name: form.name.trim(), email: form.email.trim(), saved: no != null })
    setBuying('tearing'); burst()
    later(() => { setBuying('idle'); setOrderNo((n) => n + 1); setQ([1, 0, 0]); setPicks([[], [], []]); setPop((p) => p + 1) }, 2600)
  }

  const subscribe = (e) => {
    e.preventDefault()
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email.trim())) { setNmsg('Enter an email like name@example.com.'); return }
    setNmsg('Subscribed (demo). Nothing was sent.'); setEmail(''); burst()
  }

  const zoneSeats = useMemo(() => SEATS.filter((d) => d.z === zone), [zone])
  const zoneN = zone >= 0 ? picks[zone].length : 0
  const go = (id) => document.getElementById(id)?.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' })

  return (
    <div className="fans">
      <canvas ref={cvRef} className="fans-cf" />

      {checkout && (
        <div className="f-modal" onClick={() => buying === 'idle' && setCheckout(false)}>
          <form className="f-dialog" role="dialog" aria-modal="true" aria-labelledby="f-co-t" onClick={(e) => e.stopPropagation()} onSubmit={placeOrder} noValidate>
            <div className="hd"><h2 id="f-co-t">Checkout</h2><button type="button" className="x" aria-label="Close checkout" onClick={() => buying === 'idle' && setCheckout(false)}>×</button></div>
            <div className="sum">
              <span className="f-tag">{ev.name} · {fmtDT(ev.date)}</span>
              {q.map((n, i) => n > 0 && (
                <div className="ln" key={TIERS[i].n}><span>{n} × {TIERS[i].n}{picks[i].length ? <small>Seats {picks[i].map((x) => x.split('-').slice(1).join('')).join(', ')}</small> : <small>Best available</small>}</span><b>{fmtRs(n * TIERS[i].p)}</b></div>
              ))}
              <div className="ln tot"><span>Total</span><b>{fmtRs(total)}</b></div>
            </div>
            <label htmlFor="fans-co-name">Full name</label>
            <input id="fans-co-name" autoComplete="name" value={form.name} onChange={(e) => setF('name', e.target.value)} aria-invalid={!!errs.name} />
            {errs.name && <p className="er">{errs.name}</p>}
            <label htmlFor="fans-co-email">Email</label>
            <input id="fans-co-email" type="email" autoComplete="email" value={form.email} onChange={(e) => setF('email', e.target.value)} aria-invalid={!!errs.email} />
            {errs.email && <p className="er">{errs.email}</p>}
            <label htmlFor="fans-co-phone">Phone</label>
            <input id="fans-co-phone" type="tel" autoComplete="tel" placeholder="0300 1234567" value={form.phone} onChange={(e) => setF('phone', e.target.value)} aria-invalid={!!errs.phone} />
            {errs.phone && <p className="er">{errs.phone}</p>}
            <label htmlFor="fans-co-pay">Payment method (demo, nothing is charged)</label>
            <select id="fans-co-pay" value={form.pay} onChange={(e) => setF('pay', e.target.value)}>
              {['Pay at the gate', 'JazzCash', 'Easypaisa', 'Card'].map((m) => <option key={m}>{m}</option>)}
            </select>
            <label className="ck"><input type="checkbox" checked={form.agree} onChange={(e) => setF('agree', e.target.checked)} /> I accept the ticket terms. Tickets are non-transferable in this demo.</label>
            {errs.agree && <p className="er">{errs.agree}</p>}
            {errs.form && <p className="er">{errs.form}</p>}
            <button className="f-btn" type="submit" disabled={buying !== 'idle'}>{buying === 'processing' ? 'Placing order…' : `Confirm order · ${fmtRs(total)}`}</button>
          </form>
        </div>
      )}

      <header className="f-hero">
        <div className="f-wrap">
          <a className="f-back" href="#/fans">← All events</a>
          <Steps n={receipt ? 4 : checkout ? 3 : 2} />
          <span className="f-tag">{ev.type} · Demo data, sample prices</span>
          <h1>{ev.name}</h1>
          <p className="f-sub">{fmtDT(ev.date)} · {ev.venue}{ev.city ? `, ${ev.city}` : ''}</p>
          <div className="f-chips">
            {[['tickets', 'Tickets'], ['seats', 'Seat map'], ['matches', 'Other events'], ['venue', 'Venue']].map(([id, l], i) => (
              <button key={id} className={`f-chip ${i === 0 ? 'on' : ''}`} onClick={(e) => { e.currentTarget.parentNode.querySelectorAll('.f-chip').forEach((c) => c.classList.toggle('on', c === e.currentTarget)); go(id) }}>{l}</button>
            ))}
          </div>
          <div className="f-clock">
            <div className="lbl">Starts in</div>
            {clock.map(([l, v]) => <div className="cell" key={l}><b key={v} className="flip">{String(v).padStart(2, '0')}</b><small>{l}</small></div>)}
          </div>
        </div>
      </header>

      <section className="f-wrap f-main" id="tickets">
        <div className="f-stage" onMouseMove={tiltMove} onMouseLeave={tiltLeave}>
          <div ref={tkRef} className={`tk ${buying === 'tearing' ? 'tear' : 'idle'}`}>
            <div className="tb">
              <div className="main-part">
                <svg viewBox="0 0 260 260" role="img" aria-label="Basketball"><defs><radialGradient id="fg" cx=".4" cy=".35" r=".75"><stop offset="0" stopColor="#ff8a3d" /><stop offset=".6" stopColor="#e85d10" /><stop offset="1" stopColor="#9a3a0c" /></radialGradient></defs><circle cx="130" cy="130" r="122" fill="url(#fg)" /><g fill="none" stroke="#1a0f08" strokeWidth="6"><path d="M130 8V252M8 130H252" /><path d="M40 40Q130 130 40 220M220 40Q130 130 220 220" /></g></svg>
                <h2 className="clamp">{ev.name}</h2><div className="rule" />
                <div className="vs">
                  <div className="dt"><div className="o">{new Date(ev.date).toLocaleDateString('en-PK', { day: 'numeric', month: 'short' })}</div><div className="y">{new Date(ev.date).getFullYear()}</div></div><div className="sep" />
                  <div className="pricebox"><small>Price</small><b>{fmtRs(TIERS[active].p)}</b></div>
                </div>
                <p>{ev.venue}{ev.city ? `, ${ev.city}` : ''} · {new Date(ev.date).toLocaleTimeString('en-PK', { hour: 'numeric', minute: '2-digit' })}</p>
              </div>
              <div className="perf" /><div className="nt a" /><div className="nt b" />
              <div className="stub">
                <h2>Admit {count || 1}</h2>
                <div><div className="k">Ticket no.</div><div key={pop} className="num pop">{String(orderNo).padStart(6, '0')}</div></div>
                <div className="gate"><div className="g"><b>{TIERS[active].gate}</b><span className="k">Gate</span></div><div className="bc" /></div>
              </div>
              <div className="sheen" />
            </div>
          </div>
        </div>

        <div className="f-pn">
          <span className="f-tag">{ev.type}</span>
          <h2>{ev.name}</h2>
          <p className="sub">{fmtDT(ev.date)} · {ev.venue}</p>
          {TIERS.map((t, i) => (
            <div key={t.n} className={`row ${active === i ? 'sel' : ''}`} onClick={() => setActive(i)}>
              <span className="nm">{t.n}<small>{t.d}</small></span>
              <div className="qty"><b>{fmtRs(t.p)}</b>
                <button aria-label={`Fewer ${t.n}`} onClick={(e) => { e.stopPropagation(); step(i, -1) }}>-</button>
                <output>{q[i]}</output>
                <button aria-label={`More ${t.n}`} onClick={(e) => { e.stopPropagation(); step(i, 1) }}>+</button>
              </div>
            </div>
          ))}
          <div className="total"><h3>Total {fmtRs(total)}</h3><button className="f-btn" disabled={buying !== 'idle'} onClick={openCheckout}>{buying === 'tearing' ? 'Done ✓' : 'Checkout'}</button></div>
          <p className={`status ${status.err ? 'err' : ''}`} role="status">{status.m}</p>
          {receipt && (
            <div className="receipt" role="status">
              <b>Order {receipt.no != null ? '#' + String(receipt.no).padStart(6, '0') : '(demo)'} confirmed</b>
              <p>{receipt.name} · {receipt.email}</p>
              {receipt.tickets.map((t) => <p key={t.tier}>{t.qty} × {t.tier}{t.seats.length ? ` · seats ${t.seats.map((x) => x.split('-').slice(1).join('')).join(', ')}` : ''}</p>)}
              <p>Total {fmtRs(receipt.total)} · {receipt.saved ? 'Saved. No payment was taken (demo).' : 'Not saved (no database connected).'}</p>
              <button type="button" className="back" onClick={() => setReceipt(null)}>Book more</button>
            </div>
          )}
        </div>
      </section>

      <section className="f-wrap f-sec" id="seats">
        <h2 className="sh2">Pick your seat zone</h2>
        <div className="seatgrid">
          <div className="mapbox">
            <div className="mapbar">
              <span>{zoomed && zone >= 0 ? `${TIERS[zone].n} · ${fmtRs(TIERS[zone].p)} each · ${zoneN ? `${zoneN} seat${zoneN > 1 ? 's' : ''} picked` : 'Tap seats to pick them'}` : 'Tap a zone to zoom in, then pick seats.'}</span>
              {zoomed && <button className="back" onClick={unzoom}>Back to map</button>}
            </div>
            <svg ref={mapRef} className={zoomed ? 'zoomed' : ''} viewBox={vb.map((n) => n.toFixed(2)).join(' ')} role="group" aria-label="Arena seat map">
              <rect x="130" y="95" width="140" height="110" rx="10" fill="#1b2a52" />
              <path d="M200 95v110M130 150h140" stroke="#ffffff33" strokeWidth="1.5" fill="none" />
              <circle cx="200" cy="150" r="20" fill="none" stroke="#ffffff33" strokeWidth="1.5" />
              <rect className={`seat ${active === 1 ? 'on' : ''}`} x="112" y="78" width="176" height="144" rx="18" fill="none" stroke="#ff9a5c" strokeWidth="14" tabIndex={0} role="button" aria-label="Courtside zone" onClick={(e) => zoomTo(1, e)} onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), zoomTo(1))} />
              <path className={`seat ${active === 0 ? 'on' : ''}`} fillRule="evenodd" fill="#2f4a8f" tabIndex={0} role="button" aria-label="General zone" onClick={(e) => zoomTo(0, e)} onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), zoomTo(0))} d="M64 52h272a24 24 0 0 1 24 24v148a24 24 0 0 1-24 24H64a24 24 0 0 1-24-24V76a24 24 0 0 1 24-24zM114 64a16 16 0 0 0-16 16v140a16 16 0 0 0 16 16h172a16 16 0 0 0 16-16V80a16 16 0 0 0-16-16z" />
              <rect className={`seat ${active === 2 ? 'on' : ''}`} x="140" y="14" width="120" height="34" rx="8" fill="#7a3ff0" tabIndex={0} role="button" aria-label="VIP lounge" onClick={(e) => zoomTo(2, e)} onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), zoomTo(2))} />
              <text className="zl" x="200" y="36" textAnchor="middle" fill="#fff" fontSize="14" letterSpacing="2">VIP LOUNGE</text>
              <text className="zl" x="200" y="152" textAnchor="middle" fill="#ffffff66" fontSize="11" letterSpacing="3">COURT</text>
              <text className="zl" x="200" y="278" textAnchor="middle" fill="#ffffff88" fontSize="12" letterSpacing="3">GENERAL</text>
              {zoneSeats.map((d) => (
                <circle key={d.id} className={`st ${isTaken(d) ? 'taken' : ''} ${picks[d.z].includes(d.id) ? 'pick' : ''}`} cx={d.x} cy={d.y} r="3.6" style={{ animationDelay: Math.min(d.k * 3, 500) + 'ms' }} onClick={() => pickSeat(d)}>
                  <title>{`${TIERS[d.z].n} · Row ${d.row} · Seat ${d.seat}${isTaken(d) ? ' (taken)' : ''}`}</title>
                </circle>
              ))}
            </svg>
          </div>
          <div className="legend">
            {TIERS.map((t, i) => (
              <button key={t.n} type="button" className={`it ${active === i ? 'on' : ''}`} onClick={(e) => zoomTo(i, null)}>
                <span className="sw" style={{ background: t.c }} />
                <span><b>{t.n} · {fmtRs(t.p)}</b><small>{t.d} · Gate {t.gate}</small></span>
              </button>
            ))}
          </div>
        </div>
      </section>

      <section className="f-wrap f-sec" id="matches">
        <h2 className="sh2">Other events on sale</h2>
        <div className="cards">
          {events.filter((x) => x.id !== ev.id).slice(0, 3).map((m) => (
            <div className="cd" key={m.id} onMouseMove={cardMove} onMouseLeave={cardLeave}>
              <b>{m.name}</b><p>{fmtDT(m.date)} · {m.city || m.venue}</p>
              <div className="acts">
                <a className="f-btn" href={`#/fans/${m.id}`}>Get tickets</a>
                <button className="bell" aria-pressed={!!reminders[m.id]} onClick={() => setReminders({ ...reminders, [m.id]: !reminders[m.id] })}>{reminders[m.id] ? 'Reminder set ✓' : 'Remind me'}</button>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="f-wrap f-sec" id="venue">
        <h2 className="sh2">Find your way in</h2>
        <div ref={courtRef} className={`court ${drawn ? 'draw' : ''}`}>
          <svg viewBox="0 0 400 220" aria-label="Basketball court drawing">
            <rect x="5" y="5" width="390" height="210" rx="6" style={{ '--len': 1200 }} />
            <line x1="200" y1="5" x2="200" y2="215" style={{ '--len': 220 }} />
            <circle cx="200" cy="110" r="30" style={{ '--len': 200 }} />
            <rect x="5" y="70" width="80" height="80" style={{ '--len': 330 }} />
            <rect x="315" y="70" width="80" height="80" style={{ '--len': 330 }} />
            <path d="M5 30a110 110 0 0 1 0 160" style={{ '--len': 300 }} transform="translate(40,0)" />
            <path d="M395 30a110 110 0 0 0 0 160" style={{ '--len': 300 }} transform="translate(-40,0)" />
            <circle className="ball2" cx="60" cy="110" r="7" />
          </svg>
          <dl>
            <dt>Venue</dt><dd>{ev.venue}</dd>
            <dt>City</dt><dd>{ev.city || '-'}</dd>
            <dt>Starts</dt><dd>{fmtDT(ev.date)}</dd>
            <dt>Gate A</dt><dd>Courtside, VIP</dd>
            <dt>Gate B</dt><dd>General</dd>
            <dt>Bring</dt><dd>Phone with your ticket QR</dd>
          </dl>
        </div>
      </section>

      <section className="f-wrap" id="news">
        <div className="f-news">
          <div><h2>Fan newsletter</h2><p>Ticket drops, reminders and results.</p></div>
          <form onSubmit={subscribe} noValidate>
            <input type="email" id="fans-email" aria-label="Email" placeholder="Your email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} />
            <button className="f-btn" type="submit">Subscribe</button>
            <div className="msg" role="status">{nmsg}</div>
          </form>
        </div>
      </section>
    </div>
  )
}

const Steps = ({ n }) => (
  <ol className="f-steps" aria-label="Booking steps">
    {['Pick event', 'Seats & tickets', 'Your details', 'Confirmed'].map((l, i) => (
      <li key={l} className={i + 1 === n ? 'cur' : i + 1 < n ? 'done' : ''} aria-current={i + 1 === n ? 'step' : undefined}><b>{i + 1 < n ? '✓' : i + 1}</b>{l}</li>
    ))}
  </ol>
)

function Pick() {
  const sorted = useMemo(() => [...events].sort((a, b) => new Date(a.date) - new Date(b.date)), [])
  const first = sorted.find((e) => new Date(e.date) >= new Date()) || sorted[0]
  const start = first ? new Date(first.date) : new Date()
  const [month, setMonth] = useState(new Date(start.getFullYear(), start.getMonth(), 1))
  const [type, setType] = useState('All')
  const [sel, setSel] = useState(first ? dkey(first.date) : null)
  const types = ['All', ...new Set(events.map((e) => e.type))]
  const list = events.filter((e) => type === 'All' || e.type === type)
  const byDay = {}
  list.forEach((e) => { (byDay[dkey(e.date)] ||= []).push(e) })
  const y = month.getFullYear(), m = month.getMonth()
  const offset = (new Date(y, m, 1).getDay() + 6) % 7
  const cells = [...Array(offset).fill(null), ...Array.from({ length: new Date(y, m + 1, 0).getDate() }, (_, i) => i + 1)]
  const monthEvents = list.filter((e) => { const d = new Date(e.date); return d.getFullYear() === y && d.getMonth() === m })
  const selected = sel ? byDay[sel] || [] : []
  const today = dkey(new Date())
  const finals = matches.filter((x) => x.status === 'final').slice(0, 6)
  const tot = (a) => a.reduce((p, c) => p + c, 0)
  return (
    <div className="fans">
      <header className="f-hero"><div className="f-wrap">
        <Steps n={1} />
        <span className="f-tag">Demo data · Sample prices</span>
        <h1>For <em>fans</em></h1>
        <p className="f-sub">Pick a day on the calendar, choose your seats, then check out.</p>
      </div></header>
      {finals.length > 0 && (
        <div className="f-ticker" aria-label="Recent results"><div className="tr">
          {[0, 1].map((n) => (
            <span key={n} className="grp"><span className="live">Latest results</span>
              {finals.map((x) => <span key={x.id + n}>{teamName(x.home)}<b>{tot(x.home_q)} - {tot(x.away_q)}</b>{teamName(x.away)}</span>)}
            </span>
          ))}
        </div></div>
      )}
      <section className="f-wrap f-sec">
        <div className="fcal-top">
          <h2 className="sh2">Choose an event</h2>
          <div className="f-chips">{types.map((t) => <button key={t} className={`f-chip ${type === t ? 'on' : ''}`} onClick={() => setType(t)}>{t}</button>)}</div>
        </div>
        <div className="fcal">
          <div>
            <div className="fcal-nav">
              <button aria-label="Previous month" onClick={() => setMonth(new Date(y, m - 1, 1))}>‹</button>
              <h3>{month.toLocaleString('en-PK', { month: 'long', year: 'numeric' })}</h3>
              <button aria-label="Next month" onClick={() => setMonth(new Date(y, m + 1, 1))}>›</button>
            </div>
            <div className="fcal-grid">
              {DOW.map((d) => <div key={d} className="dow">{d.toUpperCase()}</div>)}
              {cells.map((n, i) => {
                if (!n) return <div key={i} />
                const k = `${y}-${m}-${n}`, ev = byDay[k] || []
                return (
                  <button key={i} onClick={() => setSel(k)} className={`day ${sel === k ? 'sel' : ev.length ? 'has' : ''} ${today === k ? 'today' : ''}`}>
                    <span>{n}</span>
                    {ev.slice(0, 2).map((e) => <small key={e.id}>{e.name}</small>)}
                    {ev.length > 0 && <i />}
                  </button>
                )
              })}
            </div>
          </div>
          <aside>
            <h3>{selected.length ? 'On this day' : 'No event on this day'}</h3>
            {selected.map((e) => (
              <div className="evc" key={e.id}>
                <span className="f-tag">{e.type}</span>
                <b>{e.name}</b>
                <p>{fmtDT(e.date)}</p><p>{e.venue}{e.city ? `, ${e.city}` : ''}</p>
                <a className="f-btn" href={`#/fans/${e.id}`}>Get tickets</a>
              </div>
            ))}
            <h3 className="mt">This month</h3>
            {monthEvents.length === 0 && <p className="muted">No events this month.</p>}
            {monthEvents.map((e) => <button key={e.id} className="mrow" onClick={() => setSel(dkey(e.date))}><b>{e.name}</b><small>{fmtDT(e.date)} · {e.city}</small></button>)}
          </aside>
        </div>
      </section>
    </div>
  )
}

export default function Fans({ id }) {
  const ev = id ? events.find((e) => String(e.id) === String(id)) : null
  return ev ? <Booking key={ev.id} ev={ev} /> : <Pick />
}