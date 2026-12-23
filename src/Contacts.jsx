import { useState } from 'react'
import { Mail, Phone, Search } from 'lucide-react'
import { contacts } from './data'
import contactVideo from './assets/videos/contact-bg.mp4'

const Badge = ({ children }) => <span className="inline-flex items-center gap-1 rounded-full bg-hoop/15 px-2.5 py-0.5 text-xs font-bold uppercase tracking-wide text-hoop">{children}</span>
const Search_ = ({ value, onChange, ph }) => (
  <div className="flex items-center gap-2 rounded-full border border-white/15 bg-card px-4 py-2">
    <Search size={16} className="text-white/50" />
    <input value={value} onChange={(e) => onChange(e.target.value)} placeholder={ph} className="w-full bg-transparent text-sm outline-none" />
  </div>
)

export default function Contacts() {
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
    <div className="mx-auto max-w-6xl space-y-8 px-4 py-8">

      {/* Heading on the left, video on the right */}
      <div className="grid items-center gap-8 md:grid-cols-2">
        <header className="space-y-3">
          <Badge>Contact Directory</Badge>
          <h1 className="font-display text-5xl uppercase tracking-wider text-white sm:text-7xl">
            Get in <span className="text-hoop">Touch</span>
          </h1>
          <p className="max-w-xl text-lg text-white/80">
            Connect with the federation, event organizers, and media desks.
            Find the right person for the right job.
          </p>
        </header>

        <div className="overflow-hidden rounded-3xl border border-white/10 bg-[#070b17]">
          <video
            src={contactVideo}
            autoPlay
            muted
            playsInline
            aria-label="Pakistan Basketball Federation logo forming over a map of Pakistan"
            className="aspect-video w-full object-contain"
          />
        </div>
      </div>

      {/* Search and filters */}
      <div className="space-y-4">
        <Search_ value={q} onChange={setQ} ph="Search by name, role, or email..." />
        <div className="flex flex-wrap items-center gap-2">
          <span className="mr-2 text-sm font-semibold uppercase tracking-widest text-white/50">Filter:</span>
          {roles.map(r => (
            <button
              key={r}
              onClick={() => setRole(r)}
              className={`rounded-full px-4 py-1.5 text-sm font-bold transition-all ${
                role === r
                  ? 'scale-105 bg-hoop text-ink shadow-[0_0_15px_rgba(255,106,19,0.5)]'
                  : 'bg-card text-white/70 hover:bg-white/10 hover:text-white'
              }`}
            >
              {r}
            </button>
          ))}
        </div>
      </div>

      {/* Contacts */}
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {filtered.map((c) => (
          <div
            key={c.email}
            onClick={() => handleCopy(c.email)}
            className="court-card group cursor-pointer rounded-xl shadow-lg hover:-translate-y-1 hover:shadow-[0_15px_30px_-10px_rgba(255,106,19,0.4)]"
          >
            <div className="court-content p-6">
              <div className="mb-4 flex items-center justify-between">
                <Badge>{c.role}</Badge>
                {bouncing === c.email && (
                  <span className="animate-bounce-ball text-2xl" role="img" aria-label="basketball">🏀</span>
                )}
              </div>

              <h3 className="text-xl font-bold text-white transition-colors group-hover:text-hoop">{c.name}</h3>

              <div className="mt-4 space-y-2 text-sm text-white/80">
                <p className="flex items-center gap-2 break-all">
                  <Mail size={16} className="shrink-0 text-hoop" /> {c.email}
                </p>
                <p className="flex items-center gap-2">
                  <Phone size={16} className="shrink-0 text-hoop" /> {c.phone}
                </p>
              </div>

              <div className="mt-6 flex items-center justify-between border-t border-white/20 pt-4 text-xs font-bold uppercase tracking-wider text-white/60">
                <span>Click to copy</span>
                <span className={`transition-colors ${copied === c.email ? 'text-green-400' : 'text-hoop'}`}>
                  {copied === c.email ? 'Copied! ✔' : 'Copy'}
                </span>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Empty state */}
      {filtered.length === 0 && (
        <div className="mx-auto max-w-md py-20 text-center">
          <div className="mb-4 text-6xl">🏀</div>
          <h3 className="text-xl font-bold text-white">No contacts found</h3>
          <p className="text-white/60">Try adjusting your search or filter.</p>
          <button onClick={() => { setQ(''); setRole('All') }} className="mt-4 text-hoop underline">Clear all filters</button>
        </div>
      )}
    </div>
  )
}