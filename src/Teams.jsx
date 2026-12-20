import { useEffect, useMemo, useRef, useState } from 'react'
import { ChevronRight, MapPin, Search } from 'lucide-react'
import { teams } from './data'
import './Teams.css'
import './TeamsLogos.css'
import './TeamsHero.css'

/* Loads src/assets/images/1.jpeg ... 55.jpeg automatically, sorted by number. */
const found = import.meta.glob('./assets/images/*.jpeg', { eager: true, import: 'default' })
const PHOTOS = Object.entries(found)
  .sort((a, b) => (parseInt(a[0].match(/(\d+)\.jpeg$/)?.[1]) || 0) - (parseInt(b[0].match(/(\d+)\.jpeg$/)?.[1]) || 0))
  .map(([, url]) => url)
const photo = (i) => (PHOTOS.length ? PHOTOS[((i % PHOTOS.length) + PHOTOS.length) % PHOTOS.length] : '')

/* Section images: src/assets/images/6.png, 7.png, 8.png (used in the hero collage and the "Pick your squad" banner) */
const sec = import.meta.glob('./assets/images/{6,7,8}.png', { eager: true, import: 'default' })
const SECTION_IMGS = ['6', '7', '8'].map((n) => sec[`./assets/images/${n}.png`]).filter(Boolean)

/* Team logos: edit this list. [file name in src/assets/images, label shown on the slider].
   A file that does not exist is skipped, so you can add names before the images arrive. */
const LOGO_FILES = [
  ['airforce.png', 'Air Force'], ['army.jpg', 'Army'], ['balochistan.png', 'Balochistan'],
  ['faislabad.jpg', 'Faisalabad'], ['hydrabad.png', 'Hyderabad'], ['islamabad.png', 'Islamabad'],
  ['karachi.png', 'Karachi'], ['kp.png', 'KP'], ['lahore.jpg', 'Lahore'], ['multan.png', 'Multan'],
  ['navy.png', 'Navy'], ['ord.jpg', 'ORD'], ['peshawar.png', 'Peshawar'], ['police.jpg', 'Police'],
  ['punjab.jpg', 'Punjab'], ['quetta.png', 'Quetta'], ['railways.png', 'Railways'],
  ['rawalpindi.png', 'Rawalpindi'], ['wapda.png', 'WAPDA'],
]
const norm = (s) => String(s || '').toLowerCase().replace(/[^a-z0-9]/g, '')
const logoFiles = import.meta.glob('./assets/images/*.{png,jpg,jpeg,webp,svg}', { eager: true, import: 'default' })
const LOGOS = LOGO_FILES
  .map(([file, label]) => ({ file, label, key: norm(label), fkey: norm(file.replace(/\.\w+$/, '')), url: logoFiles[`./assets/images/${file}`] }))
  .filter((l) => {
    if (!l.url) console.warn(`Teams logo not found: src/assets/images/${l.file}`)
    return !!l.url
  })

const cardImg = (i) => (SECTION_IMGS.length ? SECTION_IMGS[i % SECTION_IMGS.length] : photo(i * 5 + 3))


function TeamCard({ t, i, big }) {
  const ref = useRef(null)
  const [seen, setSeen] = useState(false)

  useEffect(() => {
    if (!('IntersectionObserver' in window)) { setSeen(true); return }
    const io = new IntersectionObserver(([en]) => { if (en.isIntersecting) { setSeen(true); io.disconnect() } }, { threshold: 0.12 })
    io.observe(ref.current)
    return () => io.disconnect()
  }, [])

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
        {cardImg(i) && <img src={cardImg(i)} alt="" loading="lazy" />}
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

/* Moving slider: two counter-rotating rows of team logos. Pauses on hover/focus. */
function LogoReel() {
  const items = useMemo(() => {
    const base = LOGOS.map((l) => ({ name: l.label, logo: l.url }))
    let a = [...base]
    while (a.length && a.length < 10) a = [...a, ...base]
    return a
  }, [])
  if (!items.length) return null
  const rows = [items, [...items].reverse()]

  return (
    <section className="lg-reel" aria-label="Team logos">
      <p className="lg-title">The squads <span>· hover to pause</span></p>
      {rows.map((row, r) => (
        <div className="lg-row" key={r}>
          <div className={`lg-track ${r ? 'rev' : ''}`}>
            {[...row, ...row].map((it, k) => {
              const dup = k >= row.length
              const inner = <><img src={it.logo} alt="" loading="lazy" /><span>{it.name}</span></>
              return <div key={k} className="lg-item" aria-hidden={dup || undefined}>{inner}</div>
            })}
          </div>
        </div>
      ))}
    </section>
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

  return (
    <div className="tm">
      <header className="th">
        <div className="th-bg" style={photo(3) ? { backgroundImage: `url(${photo(3)})` } : undefined} aria-hidden="true" />
        <div className="tm-wrap th-grid">
          <div className="th-copy">
            <span className="th-tag"><i aria-hidden="true" /> Pakistan Basketball Federation</span>
            <h1><span>Meet the</span> <em>Teams</em></h1>
            <p className="lede">Every divisional unit in one place. Pick a squad, see who they are, and follow the roster.</p>
            <div className="th-stats">
              <div className="s"><b>{teams.length}</b><span>Teams</span></div>
              <div className="s"><b>{cityCount}</b><span>Cities</span></div>
              <div className="s"><b>{LOGOS.length || '–'}</b><span>Logos</span></div>
            </div>
            <button className="tm-btn th-cta" onClick={() => document.getElementById('squads')?.scrollIntoView({ behavior: 'smooth' })}>
              Pick your squad <ChevronRight size={16} style={{ transform: 'rotate(90deg)' }} />
            </button>
          </div>
          <div className="th-collage" aria-hidden="true">
            {['a', 'b', 'c'].map((c, k) => SECTION_IMGS[k] && (
              <figure key={c} className={c}><img src={SECTION_IMGS[k]} alt="" /></figure>
            ))}
            <div className="th-chip"><b>{teams.length}</b><span>squads<br />competing</span></div>
          </div>
        </div>
      </header>

      <LogoReel />

      <div className="tm-wrap">
        <div className="tm-controls" id="squads">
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