import { useEffect, useMemo, useRef, useState } from 'react'
import { ChevronRight, MapPin, Search } from 'lucide-react'
import { teams } from './data'
import './Teams.css'

/* Loads src/assets/images/1.jpeg ... 55.jpeg automatically, sorted by number.
   If fewer images exist than teams, they are reused in a loop. */
const found = import.meta.glob('./assets/images/*.jpeg', { eager: true, import: 'default' })
const PHOTOS = Object.entries(found)
  .sort((a, b) => (parseInt(a[0].match(/(\d+)\.jpeg$/)?.[1]) || 0) - (parseInt(b[0].match(/(\d+)\.jpeg$/)?.[1]) || 0))
  .map(([, url]) => url)
const photo = (i) => (PHOTOS.length ? PHOTOS[((i % PHOTOS.length) + PHOTOS.length) % PHOTOS.length] : '')

function Ball({ size = 92 }) {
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

function TeamCard({ t, i, big }) {
  const ref = useRef(null)
  const [seen, setSeen] = useState(false)

  // rise into view when scrolled to
  useEffect(() => {
    if (!('IntersectionObserver' in window)) { setSeen(true); return }
    const io = new IntersectionObserver(([en]) => { if (en.isIntersecting) { setSeen(true); io.disconnect() } }, { threshold: 0.12 })
    io.observe(ref.current)
    return () => io.disconnect()
  }, [])

  // 3D tilt + spotlight that follows the cursor
  const move = (e) => {
    const el = e.currentTarget
    const r = el.getBoundingClientRect()
    const x = (e.clientX - r.left) / r.width
    const y = (e.clientY - r.top) / r.height
    el.style.setProperty('--ry', `${(x - 0.5) * 9}deg`)
    el.style.setProperty('--rx', `${(0.5 - y) * 7}deg`)
    el.style.setProperty('--mx', `${x * 100}%`)
    el.style.setProperty('--my', `${y * 100}%`)
  }
  const leave = (e) => { e.currentTarget.style.setProperty('--rx', '0deg'); e.currentTarget.style.setProperty('--ry', '0deg') }

  const name = t.name || t.title || 'Team'
  return (
    <div ref={ref} className={`tm-card ${big ? 'big' : ''} ${seen ? 'in' : ''}`} style={{ transitionDelay: `${(i % 3) * 70}ms` }}>
      <a className="tm-link" href={`#/teams/${t.id}`} onMouseMove={move} onMouseLeave={leave} aria-label={`${name}, view details`}>
        {photo(i * 5 + 3) && <img src={photo(i * 5 + 3)} alt="" loading="lazy" />}
        <span className="tm-slash" aria-hidden="true" />
        <span className="tm-no" aria-hidden="true">{String(i + 1).padStart(2, '0')}</span>
        <div className="tm-info">
          {t.city && <span className="tm-city"><MapPin size={12} />{t.city}</span>}
          <h3>{name}</h3>
          <span className="tm-cta">View team <ChevronRight size={16} /></span>
        </div>
      </a>
    </div>
  )
}

export default function Teams() {
  const [q, setQ] = useState('')
  const [city, setCity] = useState('All')

  const cities = useMemo(() => ['All', ...new Set(teams.map((t) => t.city).filter(Boolean))], [])
  const list = useMemo(() => teams.filter((t) =>
    (city === 'All' || t.city === city) &&
    `${t.name || ''} ${t.city || ''}`.toLowerCase().includes(q.toLowerCase())
  ), [q, city])

  const cityCount = new Set(teams.map((t) => t.city).filter(Boolean)).size
  // photo rows for the reel (doubled so the loop is seamless)
  const reel = (offset) => Array.from({ length: 14 }, (_, k) => photo(offset + k * 2))
  const row1 = reel(0), row2 = reel(1)

  return (
    <div className="tm">
      <header className="tm-hero">
        <div className="tm-wrap">
          <div>
            <span className="tm-tag">Demo data · Pakistan Basketball Federation</span>
            <h1>Teams</h1>
            <p className="lede">Every divisional unit in one place. Pick a squad, see who they are, and follow the roster.</p>
            <div className="tm-stats">
              <div className="s"><b>{teams.length}</b><span>Teams</span></div>
              <div className="s"><b>{cityCount}</b><span>Cities</span></div>
              <div className="s"><b>{PHOTOS.length || '–'}</b><span>Photos</span></div>
            </div>
          </div>
          <div style={{ position: 'relative' }} aria-hidden="true">
            <div className="tm-mosaic">
              {Array.from({ length: 9 }, (_, k) => (
                <figure key={k}>{photo(k * 6 + 2) && <img src={photo(k * 6 + 2)} alt="" />}</figure>
              ))}
            </div>
            <div className="tm-ball"><Ball /></div>
          </div>
        </div>
      </header>

      <div className="tm-reel" aria-hidden="true">
        {[row1, row2].map((row, r) => (
          <div key={r} className={`tm-track ${r ? 'rev' : ''}`}>
            {[...row, ...row].map((src, k) => src && <img key={k} src={src} alt="" loading="lazy" />)}
          </div>
        ))}
      </div>

      <div className="tm-wrap">
        <div className="tm-controls">
          <div className="tm-head">
            <h2>Pick your squad</h2>
            <span className="tm-count" aria-live="polite">{list.length} {list.length === 1 ? 'team' : 'teams'}</span>
          </div>
          <label className="tm-search">
            <Search size={18} />
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search teams or cities" aria-label="Search teams or cities" />
          </label>
          <div className="tm-chips">
            {cities.map((c) => (
              <button key={c} className={`tm-chip ${city === c ? 'on' : ''}`} onClick={() => setCity(c)} aria-pressed={city === c}>{c}</button>
            ))}
          </div>
        </div>

        {list.length ? (
          <div className="tm-grid">
            {list.map((t, i) => <TeamCard key={t.id ?? i} t={t} i={teams.indexOf(t)} big={i === 0 && list.length > 3} />)}
          </div>
        ) : (
          <div className="tm-empty">
            <div className="b"><Ball size={64} /></div>
            <h2>Air ball!</h2>
            <p>No team matches that search.</p>
            <button className="tm-btn" onClick={() => { setQ(''); setCity('All') }}>Clear filters</button>
          </div>
        )}
      </div>
    </div>
  )
}