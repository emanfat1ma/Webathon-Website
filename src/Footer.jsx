// Footer.jsx
import { ArrowUp, Instagram, MapPin, Youtube } from 'lucide-react'

const COLS = [
  ['Explore', [['Home', '#/'], ['Events', '#/events'], ['Teams', '#/teams'], ['News', '#/news']]],
  ['For fans', [['Live centre', '#/live'], ['Fixtures', '#/fixtures'], ['Vote & predict', '#/live'], ['Support a team', '#/teams']]],
]

export default function Footer() {
  const year = new Date().getFullYear()
  return (
    <footer className="relative mt-20 overflow-hidden border-t border-white/10 bg-ink">
      <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-transparent via-hoop to-transparent" aria-hidden="true" />
      <div className="pointer-events-none absolute -bottom-10 right-0 select-none font-display text-[clamp(120px,22vw,260px)] font-bold uppercase leading-none text-white/[0.03]" aria-hidden="true">PBBF</div>

      <div className="relative mx-auto grid max-w-6xl gap-10 px-4 py-14 md:grid-cols-[1.5fr_1fr_1fr_1fr]">
        <div>
          <a href="#/" className="font-display text-3xl font-bold uppercase text-white">PBBF <span className="text-hoop">Connect</span></a>
          <p className="mt-3 max-w-xs text-sm leading-relaxed text-white/60">
            The home of Pakistan basketball. Follow fixtures, watch live and back your team.
          </p>
          <p className="mt-4 flex items-center gap-2 text-sm text-white/50"><MapPin size={14} className="text-hoop" /> Islamabad, Pakistan</p>
        </div>

        {COLS.map(([title, links]) => (
          <nav key={title} aria-label={title}>
            <h2 className="mb-4 text-xs font-bold uppercase tracking-[0.2em] text-hoop">{title}</h2>
            <ul className="space-y-1">
              {links.map(([label, href]) => (
                <li key={label}>
                  <a href={href} className="inline-flex min-h-9 items-center text-sm text-white/70 transition hover:translate-x-1 hover:text-white">{label}</a>
                </li>
              ))}
            </ul>
          </nav>
        ))}

        <div>
          <h2 className="mb-4 text-xs font-bold uppercase tracking-[0.2em] text-hoop">Follow us</h2>
          <div className="flex gap-3">
            <a href="https://instagram.com" target="_blank" rel="noreferrer" aria-label="Instagram"
              className="grid h-11 w-11 place-items-center rounded-full border border-white/15 text-white/80 transition hover:-translate-y-1 hover:border-transparent hover:bg-gradient-to-br hover:from-[#d6249f] hover:via-[#fd5949] hover:to-[#fdc468] hover:text-white"><Instagram size={18} /></a>
            <a href="https://youtube.com" target="_blank" rel="noreferrer" aria-label="YouTube"
              className="grid h-11 w-11 place-items-center rounded-full border border-white/15 text-white/80 transition hover:-translate-y-1 hover:border-transparent hover:bg-[#e5000f] hover:text-white"><Youtube size={18} /></a>
          </div>
          <button onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            className="mt-6 inline-flex min-h-11 items-center gap-2 rounded-full border border-white/15 px-4 text-sm font-semibold text-white/80 transition hover:border-hoop hover:text-hoop">
            <ArrowUp size={16} /> Back to top
          </button>
        </div>
      </div>

      <div className="relative border-t border-white/10">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2 px-4 py-5 text-xs text-white/40">
          <p>© {year} Pakistan Basketball Federation. All rights reserved.</p>
          <p>
            Demo data for a university project ·{' '}
            <a href="#/admin" className="underline transition hover:text-hoop">Admin</a>
          </p>
        </div>
      </div>
    </footer>
  )
}