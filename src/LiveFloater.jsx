// LiveFloater.jsx
import { useState } from 'react'
import { Radio, ChevronUp, ChevronDown, X } from 'lucide-react'
import { matches, teamName as tn, demoLive } from './data'

const total = (q) => (q || []).reduce((a, b) => a + b, 0)

export default function LiveFloater() {
  const [open, setOpen] = useState(true)   // expanded by default
  const [hidden, setHidden] = useState(false)

  if (hidden) return null

  const liveMatch = matches.find((m) => m.status === 'live')
  const isDemo = !liveMatch

  // Normalise both real and demo shapes
  const game = liveMatch
    ? {
        home: tn(liveMatch.home),
        away: tn(liveMatch.away),
        hs: total(liveMatch.home_q),
        as: total(liveMatch.away_q),
        period: liveMatch.period || 'In progress',
        venue: liveMatch.venue,
      }
    : {
        home: demoLive.home,
        away: demoLive.away,
        hs: demoLive.hs ?? demoLive.home_score ?? 0,
        as: demoLive.as ?? demoLive.away_score ?? 0,
        period: demoLive.period || 'Demo',
        venue: null,
      }

  // Collapsed pill
  if (!open) {
    return (
      <button
        onClick={() => setOpen(true)}
        className="fixed bottom-5 right-5 z-50 flex items-center gap-2 rounded-full border border-red-500/60 bg-ink/95 px-4 py-2.5 text-sm font-bold text-white shadow-[0_8px_30px_-8px_rgba(239,68,68,0.6)] backdrop-blur transition hover:border-red-400 hover:bg-ink"
        aria-label="Expand live scoreboard"
      >
        <span className="relative flex h-2.5 w-2.5">
          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-red-500 opacity-75" />
          <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-red-500" />
        </span>
        LIVE
        <span className="text-hoop">
          {game.hs}–{game.as}
        </span>
        <ChevronUp size={14} />
      </button>
    )
  }

  // Expanded scoreboard
  return (
    <div className="fixed bottom-5 right-5 z-50 w-[280px] overflow-hidden rounded-2xl border border-red-500/50 bg-ink/95 shadow-[0_20px_50px_-15px_rgba(0,0,0,0.8)] backdrop-blur-xl">
      {/* Header bar */}
      <div className="flex items-center justify-between bg-red-600 px-3 py-1.5">
        <div className="flex items-center gap-1.5 text-[10px] font-black uppercase tracking-widest text-white">
          <Radio size={11} className="animate-pulse" />
          {isDemo ? 'Demo Live' : 'Live'}
        </div>
        <div className="flex items-center gap-1">
          <button
            onClick={() => setOpen(false)}
            className="rounded p-0.5 text-white/80 hover:bg-white/20 hover:text-white"
            aria-label="Collapse"
          >
            <ChevronDown size={14} />
          </button>
          <button
            onClick={() => setHidden(true)}
            className="rounded p-0.5 text-white/80 hover:bg-white/20 hover:text-white"
            aria-label="Hide scoreboard"
          >
            <X size={14} />
          </button>
        </div>
      </div>

      {/* Scoreboard body — digital scoreboard look */}
      <a href="#/live" className="block p-3 transition hover:bg-white/5">
        <div className="grid grid-cols-[1fr_auto] gap-2">
          {/* Home team */}
          <div className="space-y-0.5">
            <p className="truncate text-[11px] uppercase tracking-wider text-white/50">
              Home
            </p>
            <p className="truncate text-sm font-bold leading-tight text-white">
              {game.home}
            </p>
          </div>
          {/* Score */}
          <div className="rounded-lg bg-black/50 px-2.5 py-1 font-mono text-2xl font-black tabular-nums text-hoop ring-1 ring-white/10">
            {String(game.hs).padStart(2, '0')}
          </div>

          {/* Away team */}
          <div className="space-y-0.5">
            <p className="truncate text-[11px] uppercase tracking-wider text-white/50">
              Away
            </p>
            <p className="truncate text-sm font-bold leading-tight text-white">
              {game.away}
            </p>
          </div>
          <div className="rounded-lg bg-black/50 px-2.5 py-1 font-mono text-2xl font-black tabular-nums text-white/90 ring-1 ring-white/10">
            {String(game.as).padStart(2, '0')}
          </div>
        </div>

        {/* Period + venue */}
        <div className="mt-2 flex items-center justify-between border-t border-white/10 pt-2 text-[11px]">
          <span className="font-bold uppercase tracking-widest text-hoop">
            {game.period}
          </span>
          {game.venue && (
            <span className="truncate text-white/50">{game.venue}</span>
          )}
        </div>

        <p className="mt-1.5 text-center text-[10px] font-bold uppercase tracking-widest text-white/40">
          Tap to watch live →
        </p>
      </a>
    </div>
  )
}