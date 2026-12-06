import { useEffect, useState } from 'react'
import { MapContainer, TileLayer, CircleMarker, Popup } from 'react-leaflet'
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Legend } from 'recharts'
import { Menu, X, Radio, Calendar, MapPin, Search, Phone, Mail, Trophy, ChevronRight } from 'lucide-react'
import 'leaflet/dist/leaflet.css'
import { events, matches, teams, teamName as tn, demoLive, players, news, venues, contacts, faqs, gallery } from './data'
import CalendarPage from './Calendar'
import HomePage from './Home'
import LiveFloater from './LiveFloater'      // ← new

const NAV = [['', 'Home'], ['events', 'Events'], ['calendar', 'Calendar'], ['fixtures', 'Fixtures'], ['teams', 'Teams'], ['news', 'News'], ['map', 'Map']]
const MORE = [['live', 'Live'], ['players', 'Players'], ['contacts', 'Contacts']]
const fmt = (d) => new Date(d).toLocaleString('en-PK', { dateStyle: 'medium', timeStyle: 'short' })
const total = (q) => q.reduce((a, b) => a + b, 0)

function useRoute() {
  const get = () => location.hash.replace(/^#\/?/, '').split('/')
  const [r, setR] = useState(get)
  useEffect(() => {
    const f = () => { setR(get()); window.scrollTo(0, 0) }
    addEventListener('hashchange', f)
    return () => removeEventListener('hashchange', f)
  }, [])
  return r
}

const Badge = ({ children, live }) => <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-bold uppercase tracking-wide ${live ? 'bg-red-600 text-white' : 'bg-hoop/15 text-hoop'}`}>{children}</span>
const DemoTag = () => <span className="rounded border border-white/20 px-1.5 text-[10px] font-bold uppercase text-white/60">Demo data</span>
const Btn = ({ href, onClick, children, ghost }) => {
  const c = `inline-flex items-center gap-2 rounded-full px-5 py-2.5 font-bold transition ${ghost ? 'border border-white/25 hover:bg-white/10' : 'bg-hoop text-ink hover:brightness-110'}`
  return href ? <a href={href} className={c}>{children}</a> : <button onClick={onClick} className={c}>{children}</button>
}
const Section = ({ title, link, children }) => (
  <section className="mx-auto max-w-6xl px-4 py-10">
    <div className="mb-5 flex items-end justify-between gap-3">
      <h2 className="font-display text-3xl uppercase tracking-wide sm:text-4xl">{title}</h2>
      {link && <a href={`#/${link}`} className="flex items-center text-sm font-semibold text-hoop">View all <ChevronRight size={16} /></a>}
    </div>
    {children}
  </section>
)
const Search_ = ({ value, onChange, ph }) => (
  <div className="flex items-center gap-2 rounded-full border border-white/15 bg-card px-4 py-2">
    <Search size={16} className="text-white/50" />
    <input value={value} onChange={(e) => onChange(e.target.value)} placeholder={ph} className="w-full bg-transparent text-sm outline-none" />
  </div>
)
const Chips = ({ opts, value, onChange }) => (
  <div className="flex flex-wrap gap-2">
    {opts.map((o) => <button key={o} onClick={() => onChange(o)} className={`rounded-full px-3 py-1 text-sm ${value === o ? 'bg-hoop font-bold text-ink' : 'bg-card text-white/80 hover:bg-white/10'}`}>{o}</button>)}
  </div>
)

function useCountdown(date) {
  const [now, setNow] = useState(Date.now())
  useEffect(() => { const t = setInterval(() => setNow(Date.now()), 1000); return () => clearInterval(t) }, [])
  const s = Math.max(0, Math.floor((new Date(date) - now) / 1000))
  return [['Days', Math.floor(s / 86400)], ['Hrs', Math.floor(s / 3600) % 24], ['Min', Math.floor(s / 60) % 60], ['Sec', s % 60]]
}
const Countdown = ({ date }) => (
  <div className="flex gap-3">
    {useCountdown(date).map(([l, v]) => (
      <div key={l} className="w-16 rounded-xl bg-white/5 py-2 text-center ring-1 ring-white/10">
        <div className="font-display text-3xl text-hoop">{String(v).padStart(2, '0')}</div>
        <div className="text-[10px] uppercase tracking-widest text-white/60">{l}</div>
      </div>
    ))}
  </div>
)

function Register({ event, onClose }) {
  const [sent, setSent] = useState(null)
  const submit = (e) => { e.preventDefault(); setSent('DEMO-' + Math.random().toString(36).slice(2, 8).toUpperCase()) }
  const f = 'w-full rounded-lg border border-white/15 bg-ink px-3 py-2 outline-none focus:border-hoop'
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4" onClick={onClose}>
      <div className="w-full max-w-md rounded-2xl bg-card p-6" onClick={(e) => e.stopPropagation()}>
        <div className="mb-3 flex justify-between"><h3 className="text-xl font-bold">Register: {event.name}</h3><button onClick={onClose}><X /></button></div>
        {sent ? (
          <div className="space-y-3"><p>Demo registration received. Nothing was saved or sent.</p><p className="font-mono text-hoop">Reference: {sent}</p><Btn onClick={onClose}>Close</Btn></div>
        ) : (
          <form onSubmit={submit} className="space-y-3">
            <input required placeholder="Team name" className={f} />
            <input required placeholder="Captain name" className={f} />
            <input required type="email" placeholder="Email" className={f} />
            <select className={f}>{event.divisions.map((d) => <option key={d}>{d}</option>)}</select>
            <p className="text-xs text-white/50">Demo flow only. Fee shown: {event.fee}.</p>
            <Btn onClick={() => {}}>Submit demo registration</Btn>
          </form>
        )}
      </div>
    </div>
  )
}

function EventCard({ e, onReg }) {
  return (
    <div className="flex flex-col overflow-hidden rounded-2xl border border-white/10 bg-card">
      <div className="court h-28 p-4"><Badge>{e.type}</Badge></div>
      <div className="flex flex-1 flex-col gap-2 p-4">
        <h3 className="text-lg font-bold leading-tight">{e.name}</h3>
        <p className="flex items-center gap-1 text-sm text-white/70"><Calendar size={14} />{fmt(e.date)}</p>
        <p className="flex items-center gap-1 text-sm text-white/70"><MapPin size={14} />{e.venue}</p>
        <div className="mt-auto flex gap-2 pt-3"><Btn onClick={onReg}>Register</Btn><Btn href={`#/events/${e.id}`} ghost>Details</Btn></div>
      </div>
    </div>
  )
}

function MatchRow({ m }) {
  const fin = m.status === 'final'
  return (
    <a href={`#/fixtures/${m.id}`} className="flex items-center justify-between gap-3 rounded-xl border border-white/10 bg-card p-4 hover:border-hoop">
      <div>
        <p className="font-bold">{tn(m.home)} <span className="text-white/40">vs</span> {tn(m.away)}</p>
        <p className="text-xs text-white/60">{fmt(m.date)} · {m.venue}</p>
      </div>
      {fin ? <p className="font-display text-2xl">{total(m.home_q)}-{total(m.away_q)}</p> : <Badge>Upcoming</Badge>}
    </a>
  )
}

function LiveBox() {
  const [demo, setDemo] = useState(false)
  return (
    <div className="rounded-2xl border border-red-500/40 bg-card p-5">
      <div className="mb-3 flex items-center gap-2"><Badge live><Radio size={12} />Live</Badge></div>
      <p className="text-white/80">No matches are live right now. Live scoring will appear here once connected to real data.</p>
      {!demo ? <button onClick={() => setDemo(true)} className="mt-3 text-sm text-hoop underline">Preview a demo live scoreboard</button> : (
        <div className="mt-4 rounded-xl bg-ink p-4 ring-1 ring-white/10">
          <div className="mb-2 flex gap-2"><Badge live>Demo only</Badge><DemoTag /></div>
          <p className="font-display text-3xl">{demoLive.home} {demoLive.hs} - {demoLive.as} {demoLive.away}</p>
          <p className="text-sm text-white/60">{demoLive.period} · This is not a real match.</p>
          <button onClick={() => setDemo(false)} className="mt-2 text-xs text-white/60 underline">Hide demo</button>
        </div>
      )}
    </div>
  )
}

function Home({ reg }) {
  const next = [...events].sort((a, b) => new Date(a.date) - new Date(b.date))[0]
  const up = matches.filter((m) => m.status === 'upcoming').slice(0, 3)
  const res = matches.filter((m) => m.status === 'final').slice(0, 3)
  return (
    <>
      <header className="court">
        <div className="mx-auto grid max-w-6xl gap-8 px-4 py-16 md:grid-cols-2 md:py-24">
          <div className="space-y-5">
            <Badge>Featured championship · Demo listing</Badge>
            <h1 className="font-display text-5xl uppercase leading-none sm:text-7xl">Pakistan <span className="text-hoop">basketball</span>, all in one place.</h1>
            <p className="max-w-md text-white/75">Championships, fixtures, results, teams and venues from across the country.</p>
            <div className="flex flex-wrap gap-3"><Btn onClick={() => reg(next)}>Register a team</Btn><Btn href="#/events" ghost>See all events</Btn></div>
          </div>
          <div className="space-y-4 rounded-2xl bg-ink/70 p-6 ring-1 ring-white/10 backdrop-blur">
            <p className="text-xs uppercase tracking-widest text-white/60">Next event</p>
            <h2 className="text-2xl font-bold">{next.name}</h2>
            <p className="text-white/70">{fmt(next.date)} · {next.venue}</p>
            <Countdown date={next.date} />
            <Btn onClick={() => reg(next)}>Register now</Btn>
          </div>
        </div>
      </header>
      <Section title="Live now"><LiveBox /></Section>
      <Section title="Upcoming matches" link="fixtures"><div className="grid gap-3 md:grid-cols-3">{up.map((m) => <MatchRow key={m.id} m={m} />)}</div></Section>
      <Section title="Latest results" link="fixtures"><div className="grid gap-3 md:grid-cols-3">{res.map((m) => <MatchRow key={m.id} m={m} />)}</div></Section>
      <Section title="Featured tournaments" link="events"><div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{events.slice(0, 3).map((e) => <EventCard key={e.id} e={e} onReg={() => reg(e)} />)}</div></Section>
      <Section title="Basketball news" link="news"><div className="grid gap-4 md:grid-cols-3">{news.map((n) => <NewsCard key={n.id} n={n} />)}</div></Section>
      <Section title="Explore associations & venues" link="map">
        <a href="#/map" className="court flex h-40 items-center justify-center rounded-2xl border border-white/10 text-lg font-bold hover:border-hoop"><MapPin className="mr-2 text-hoop" />Open the interactive basketball map</a>
      </Section>
      <Section title="Photo gallery"><p className="mb-3 text-sm text-white/60">Placeholder tiles. Add real photos later.</p><div className="grid grid-cols-2 gap-3 md:grid-cols-3">{gallery.map((g, i) => <div key={g} className="court flex h-32 items-end rounded-xl p-3 text-sm font-bold" style={{ filter: `hue-rotate(${i * 8}deg)` }}>{g}</div>)}</div></Section>
      <FAQ />
    </>
  )
}

function FAQ() {
  return (
    <Section title="FAQs & contact">
      <div className="grid gap-6 md:grid-cols-2">
        <div className="space-y-2">{faqs.map(([q, a]) => <details key={q} className="rounded-xl bg-card p-4"><summary className="cursor-pointer font-semibold">{q}</summary><p className="mt-2 text-sm text-white/70">{a}</p></details>)}</div>
        <div className="rounded-2xl bg-card p-6"><h3 className="mb-3 text-xl font-bold">Get in touch</h3><p className="flex items-center gap-2"><Mail size={16} className="text-hoop" />info@example.com <DemoTag /></p><p className="mt-2 flex items-center gap-2"><Phone size={16} className="text-hoop" />+92 300 0000000</p><div className="mt-4"><Btn href="#/contacts" ghost>Full directory</Btn></div></div>
      </div>
    </Section>
  )
}

const NewsCard = ({ n }) => <a href="#/news" className="rounded-2xl bg-card p-5 hover:ring-1 hover:ring-hoop"><Badge>{n.cat}</Badge><h3 className="mt-3 font-bold">{n.title}</h3><p className="mt-1 text-xs text-white/50">{n.date}</p></a>
const Page = ({ title, children }) => <div className="mx-auto max-w-6xl space-y-6 px-4 py-10"><h1 className="font-display text-4xl uppercase sm:text-5xl">{title}</h1>{children}</div>

function Events({ reg }) {
  const [q, setQ] = useState(''), [t, setT] = useState('All')
  const list = events.filter((e) => (t === 'All' || e.type === t) && e.name.toLowerCase().includes(q.toLowerCase()))
  return (
    <Page title="Events & championships">
      <p className="text-sm text-white/60">All listings are demo data.</p>
      <Search_ value={q} onChange={setQ} ph="Search events" />
      <Chips opts={['All', ...new Set(events.map((e) => e.type))]} value={t} onChange={setT} />
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{list.map((e) => <EventCard key={e.id} e={e} onReg={() => reg(e)} />)}</div>
      {!list.length && <p>No events match.</p>}
    </Page>
  )
}

function EventDetail({ id, reg }) {
  const e = events.find((x) => x.id === id)
  if (!e) return <Page title="Event not found"><Btn href="#/events">Back</Btn></Page>
  return (
    <Page title={e.name}>
      <DemoTag />
      <div className="grid gap-6 md:grid-cols-3">
        <div className="space-y-4 md:col-span-2"><p className="text-lg text-white/80">{e.desc}</p><Countdown date={e.date} /><h3 className="pt-2 text-xl font-bold">Matches</h3>{matches.filter((m) => m.event === id).map((m) => <MatchRow key={m.id} m={m} />)}</div>
        <div className="space-y-3 rounded-2xl bg-card p-5"><p><b>Date:</b> {fmt(e.date)}</p><p><b>Venue:</b> {e.venue}</p><p><b>Fee:</b> {e.fee}</p><p><b>Divisions:</b> {e.divisions.join(', ')}</p><Btn onClick={() => reg(e)}>Register</Btn></div>
      </div>
    </Page>
  )
}

function Fixtures() {
  const [q, setQ] = useState(''), [s, setS] = useState('All')
  const list = matches.filter((m) => (s === 'All' || m.status === s.toLowerCase()) && (tn(m.home) + tn(m.away)).toLowerCase().includes(q.toLowerCase()))
  return (
    <Page title="Fixtures & results">
      <p className="text-sm text-white/60">Sample matches only.</p>
      <Search_ value={q} onChange={setQ} ph="Search by team" />
      <Chips opts={['All', 'Upcoming', 'Final']} value={s} onChange={setS} />
      <div className="grid gap-3 md:grid-cols-2">{list.map((m) => <MatchRow key={m.id} m={m} />)}</div>
    </Page>
  )
}

function MatchDetail({ id }) {
  const m = matches.find((x) => x.id === id)
  if (!m) return <Page title="Match not found"><Btn href="#/fixtures">Back</Btn></Page>
  const fin = m.status === 'final'
  const data = fin ? m.home_q.map((v, i) => ({ q: 'Q' + (i + 1), [tn(m.home)]: v, [tn(m.away)]: m.away_q[i] })) : []
  return (
    <Page title={`${tn(m.home)} vs ${tn(m.away)}`}>
      <DemoTag />
      <p className="text-white/70">{fmt(m.date)} · {m.venue}</p>
      {fin ? (
        <>
          <p className="font-display text-6xl text-hoop">{total(m.home_q)} - {total(m.away_q)}</p>
          <div className="overflow-x-auto rounded-2xl bg-card p-4"><table className="w-full text-left"><thead className="text-xs uppercase text-white/50"><tr><th>Team</th>{m.home_q.map((_, i) => <th key={i}>Q{i + 1}</th>)}<th>Total</th></tr></thead><tbody>{[['home', m.home_q], ['away', m.away_q]].map(([k, q]) => <tr key={k} className="border-t border-white/10"><td className="py-2 font-bold">{tn(m[k])}</td>{q.map((v, i) => <td key={i}>{v}</td>)}<td className="font-bold text-hoop">{total(q)}</td></tr>)}</tbody></table></div>
          <div className="h-64 rounded-2xl bg-card p-4"><ResponsiveContainer><BarChart data={data}><XAxis dataKey="q" stroke="#8892b0" /><YAxis stroke="#8892b0" /><Tooltip contentStyle={{ background: '#0d1630', border: 0 }} /><Legend /><Bar dataKey={tn(m.home)} fill="#ff6a13" /><Bar dataKey={tn(m.away)} fill="#5b7bd5" /></BarChart></ResponsiveContainer></div>
        </>
      ) : <p className="rounded-2xl bg-card p-5">This match has not started. No score is available.</p>}
    </Page>
  )
}

const Live = () => <Page title="Live scores"><LiveBox /></Page>

function Teams() {
  const [q, setQ] = useState('')
  return (
    <Page title="Teams"><DemoTag /><Search_ value={q} onChange={setQ} ph="Search teams or cities" />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{teams.filter((t) => (t.name + t.city).toLowerCase().includes(q.toLowerCase())).map((t) => <div key={t.id} className="rounded-2xl bg-card p-5"><Trophy className="text-hoop" /><h3 className="mt-2 text-lg font-bold">{t.name}</h3><p className="text-sm text-white/60">{t.city}</p><p className="mt-2 font-display text-2xl">{t.w}W - {t.l}L</p></div>)}</div>
    </Page>
  )
}

function Players() {
  const [q, setQ] = useState(''), [p, setP] = useState('All')
  return (
    <Page title="Players"><p className="text-sm text-white/60">Placeholder names and stats.</p><Search_ value={q} onChange={setQ} ph="Search players" /><Chips opts={['All', 'Guard', 'Forward', 'Center']} value={p} onChange={setP} />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{players.filter((x) => (p === 'All' || x.pos === p) && x.name.toLowerCase().includes(q.toLowerCase())).map((x) => <div key={x.id} className="rounded-2xl bg-card p-5"><h3 className="font-bold">{x.name}</h3><p className="text-sm text-white/60">{tn(x.team)} · {x.pos}</p><p className="mt-2 text-hoop">{x.ppg} PPG · {x.apg} APG</p></div>)}</div>
    </Page>
  )
}

function News() {
  const [c, setC] = useState('All')
  return <Page title="News & updates"><p className="text-sm text-white/60">Sample articles.</p><Chips opts={['All', ...new Set(news.map((n) => n.cat))]} value={c} onChange={setC} /><div className="space-y-4">{news.filter((n) => c === 'All' || n.cat === c).map((n) => <article key={n.id} className="rounded-2xl bg-card p-5"><Badge>{n.cat}</Badge><h2 className="mt-2 text-xl font-bold">{n.title}</h2><p className="text-xs text-white/50">{n.date}</p><p className="mt-2 text-white/75">{n.body}</p></article>)}</div></Page>
}

function MapPage() {
  const [k, setK] = useState('All')
  return (
    <Page title="Basketball map"><DemoTag /><Chips opts={['All', 'Venue', 'Association']} value={k} onChange={setK} />
      <div className="h-[480px] overflow-hidden rounded-2xl border border-white/10"><MapContainer center={[30.4, 69.3]} zoom={5} scrollWheelZoom={false}>
        <TileLayer attribution="&copy; OpenStreetMap contributors" url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
        {venues.filter((v) => k === 'All' || v.kind === k).map((v) => <CircleMarker key={v.id} center={v.pos} radius={10} pathOptions={{ color: '#ff6a13', fillColor: '#ff6a13', fillOpacity: 0.8 }}><Popup><b>{v.name}</b><br />{v.kind} · {v.city}</Popup></CircleMarker>)}
      </MapContainer></div>
    </Page>
  )
}

function Contacts() {
  const [q, setQ] = useState('')
  const [role, setRole] = useState('All')
  const [copied, setCopied] = useState(null)
  const [bouncing, setBouncing] = useState(null)

  const roles = ['All', ...new Set(contacts.map(c => c.role))]

  const filtered = contacts.filter(c => 
    (role === 'All' || c.role === role) && 
    (c.name + c.role + c.email).toLowerCase().includes(q.toLowerCase())
  )

  const handleCopy = (email) => {
    navigator.clipboard.writeText(email)
    setCopied(email)
    setBouncing(email)
    setTimeout(() => setCopied(null), 2000)
    setTimeout(() => setBouncing(null), 600)
  }

  return (
    <Page title="">
      {/* Hero Section */}
      <div className="court relative -mx-4 -mt-10 mb-10 flex flex-col items-center justify-center overflow-hidden rounded-b-3xl px-4 py-20 text-center sm:mx-0 sm:rounded-3xl">
        <div className="absolute inset-0 bg-black/40 backdrop-blur-sm"></div>
        <div className="relative z-10 space-y-4">
          <Badge>Contact Directory</Badge>
          <h1 className="font-display text-5xl uppercase tracking-wider text-white sm:text-7xl">
            Get in <span className="text-hoop">Touch</span>
          </h1>
          <p className="mx-auto max-w-xl text-lg text-white/80">
            Connect with the federation, event organizers, and media desks. 
            Find the right person for the right job.
          </p>
        </div>
      </div>

      {/* Controls */}
      <div className="mx-auto mb-8 max-w-4xl space-y-4">
        <Search_ value={q} onChange={setQ} ph="Search by name, role, or email..." />
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-sm font-semibold text-white/50 uppercase tracking-widest mr-2">Filter:</span>
          {roles.map(r => (
            <button 
              key={r} 
              onClick={() => setRole(r)} 
              className={`rounded-full px-4 py-1.5 text-sm font-bold transition-all ${
                role === r 
                  ? 'bg-hoop text-ink shadow-[0_0_15px_rgba(255,106,19,0.5)] scale-105' 
                  : 'bg-card text-white/70 hover:bg-white/10 hover:text-white'
              }`}
            >
              {r}
            </button>
          ))}
        </div>
      </div>

      {/* Contact Grid */}
      <div className="mx-auto grid max-w-4xl gap-6 sm:grid-cols-2">
        {filtered.map((c) => (
          <div 
            key={c.email} 
            onClick={() => handleCopy(c.email)}
            className="group relative cursor-pointer overflow-hidden rounded-2xl border border-white/5 bg-card p-6 transition-all duration-300 hover:-translate-y-1 hover:border-hoop/50 hover:shadow-[0_10px_30px_-10px_rgba(255,106,19,0.3)]"
          >
            {/* Decorative background circle */}
            <div className="absolute -right-6 -top-6 h-24 w-24 rounded-full bg-white/5 transition-transform duration-500 group-hover:scale-150 group-hover:bg-hoop/10"></div>
            
            <div className="relative z-10">
              <div className="flex items-center justify-between mb-4">
                <Badge>{c.role}</Badge>
                {bouncing === c.email && (
                  <span className="animate-bounce-ball text-2xl" role="img" aria-label="basketball">🏀</span>
                )}
              </div>
              
              <h3 className="text-xl font-bold text-white group-hover:text-hoop transition-colors">{c.name}</h3>
              
              <div className="mt-4 space-y-2 text-sm text-white/60">
                <p className="flex items-center gap-2 group-hover:text-white/90">
                  <Mail size={16} className="text-hoop" /> 
                  {c.email}
                </p>
                <p className="flex items-center gap-2 group-hover:text-white/90">
                  <Phone size={16} className="text-hoop" /> 
                  {c.phone}
                </p>
              </div>

              <div className="mt-6 flex items-center justify-between border-t border-white/10 pt-4 text-xs font-bold uppercase tracking-wider text-white/40">
                <span>Click to copy email</span>
                <span className={`transition-colors ${copied === c.email ? 'text-green-400' : 'text-hoop'}`}>
                  {copied === c.email ? 'Copied! ✔' : 'Copy'}
                </span>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Empty State */}
      {filtered.length === 0 && (
        <div className="mx-auto max-w-md py-20 text-center">
          <div className="mb-4 text-6xl">🏀</div>
          <h3 className="text-xl font-bold text-white">No contacts found</h3>
          <p className="text-white/60">Try adjusting your search or filter to find who you're looking for.</p>
          <button onClick={() => { setQ(''); setRole('All'); }} className="mt-4 text-hoop underline">Clear all filters</button>
        </div>
      )}
    </Page>
  )
}

const Admin = () => <Page title="Admin panel"><div className="rounded-2xl border border-dashed border-white/25 p-8 text-white/70">Placeholder. Event, match and news management will be added with Supabase authentication in a later stage.</div></Page>

export default function App() {
  const [r0, r1] = useRoute()
  const [open, setOpen] = useState(false)
  const [regEvent, setReg] = useState(null)
  let page
  if (r0 === 'events') page = r1 ? <EventDetail id={r1} reg={setReg} /> : <Events reg={setReg} />
  else if (r0 === 'fixtures') page = r1 ? <MatchDetail id={r1} /> : <Fixtures />
  else if (r0 === 'calendar') page = <CalendarPage reg={setReg} />
  else if (r0 === 'live') page = <Live />
  else if (r0 === 'teams') page = <Teams />
  else if (r0 === 'players') page = <Players />
  else if (r0 === 'news') page = <News />
  else if (r0 === 'map') page = <MapPage />
  else if (r0 === 'contacts') page = <Contacts />
  else if (r0 === 'admin') page = <Admin />
  else page = <HomePage reg={setReg} />
  return (
    <div className="min-h-screen">
      <nav className="sticky top-0 z-40 border-b border-white/10 bg-ink/90 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
          <a href="#/" className="font-display text-2xl tracking-wide">PBBF <span className="text-hoop">CONNECT</span></a>
          <div className="hidden items-center gap-4 text-sm lg:flex">{NAV.map(([h, l]) => <a key={l} href={`#/${h}`} className="text-white/75 hover:text-hoop">{l}</a>)}<details className="relative"><summary className="cursor-pointer list-none text-white/75 hover:text-hoop">More ▾</summary><div className="absolute right-0 mt-2 w-36 space-y-1 rounded-xl bg-card p-2 shadow-lg">{MORE.map(([h, l]) => <a key={l} href={`#/${h}`} className="block rounded-lg px-3 py-1.5 hover:bg-white/10">{l}</a>)}</div></details></div>
          <button className="lg:hidden" onClick={() => setOpen(!open)} aria-label="Menu">{open ? <X /> : <Menu />}</button>
        </div>
        {open && <div className="grid grid-cols-2 gap-2 px-4 pb-4 lg:hidden" onClick={() => setOpen(false)}>{[...NAV, ...MORE].map(([h, l]) => <a key={l} href={`#/${h}`} className="rounded-lg bg-card px-3 py-2">{l}</a>)}</div>}
      </nav>
      <div className="bg-hoop py-1 text-center text-xs font-bold text-ink">DEMO SITE · All data shown is sample data</div>
      <main>{page}</main>
      <footer className="mt-10 border-t border-white/10 py-8 text-center text-sm text-white/50">PBBF Connect (demo) · <a href="#/admin" className="underline">Admin</a> · Inspired by community sports sites; original branding.</footer>
      {regEvent && <Register event={regEvent} onClose={() => setReg(null)} />}
      <LiveFloater/>
    </div>
  )
}
