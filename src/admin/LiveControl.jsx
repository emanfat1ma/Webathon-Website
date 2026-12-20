// admin/LiveControl.jsx
import { useState } from 'react'
import { live, useLive, PERIODS, fmt, secsNow } from '../LiveStore'

const btn = 'min-h-11 rounded-lg border-2 border-white/20 bg-card px-4 text-sm font-bold transition hover:-translate-y-0.5 hover:border-hoop hover:text-hoop active:translate-y-0'

function parseClock(v) {
  const [m, s = '0'] = v.split(':')
  const t = Number(m) * 60 + Number(s)
  return Number.isFinite(t) && t >= 0 ? t : null
}

export default function LiveControl() {
  const { state: s, match } = useLive()
  const [clockIn, setClockIn] = useState('')

  const Team = ({ side, name, score }) => (
    <div className="space-y-3 rounded-2xl bg-card p-4">
      <p className="text-xs uppercase tracking-widest text-white/50">{side}</p>
      <input key={name} defaultValue={name} aria-label={`${side} team name`}
        onBlur={(e) => e.target.value.trim() && live.patch({ [side]: e.target.value.trim() })}
        className="min-h-11 w-full rounded-lg border border-white/20 bg-ink px-3 font-bold" />
      <div className="text-center font-mono text-6xl font-black tabular-nums text-hoop">{score}</div>
      <div className="grid grid-cols-4 gap-2">
        {[-1, 1, 2, 3].map((n) => (
          <button key={n} onClick={() => live.add(side, n)} className={btn}>{n > 0 ? `+${n}` : n}</button>
        ))}
      </div>
    </div>
  )

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center gap-3 rounded-2xl bg-card p-4">
        <span className={`rounded-full px-3 py-1 text-xs font-black uppercase tracking-widest ${s.live ? 'bg-red-600' : 'bg-white/20'}`}>{s.live ? 'On air' : 'Off air'}</span>
        <span className="font-mono text-2xl font-black tabular-nums">{match.period} {match.clock}</span>
        <button className={`${btn} ml-auto`} onClick={() => live.patch({ live: !s.live })}>{s.live ? 'End broadcast' : 'Go live'}</button>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <Team side="home" name={s.home} score={s.hs} />
        <Team side="away" name={s.away} score={s.as} />
      </div>

      <div className="grid gap-4 rounded-2xl bg-card p-4 md:grid-cols-2">
        <div className="space-y-2">
          <p className="font-bold">Game clock</p>
          <div className="flex flex-wrap gap-2">
            <button className={btn} onClick={s.running ? live.pause : live.start}>{s.running ? 'Pause' : 'Start'}</button>
            <input value={clockIn} onChange={(e) => setClockIn(e.target.value)} placeholder={fmt(secsNow(s))} aria-label="Set clock mm:ss"
              className="min-h-11 w-24 rounded-lg border border-white/20 bg-ink px-3 text-center font-mono" />
            <button className={btn} onClick={() => { const t = parseClock(clockIn); if (t !== null) { live.setClock(t); setClockIn('') } }}>Set mm:ss</button>
          </div>
        </div>
        <div className="space-y-2">
          <p className="font-bold">Period</p>
          <div className="flex flex-wrap gap-2">
            {PERIODS.map((p) => (
              <button key={p} onClick={() => live.setPeriod(p)} aria-pressed={s.period === p}
                className={`${btn} ${s.period === p ? '!border-hoop !bg-hoop text-ink hover:!text-ink' : ''}`}>{p}</button>
            ))}
          </div>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-3 rounded-2xl bg-card p-4">
        <div className="mr-auto">
          <p className="font-bold">Auto score (demo)</p>
          <p className="text-sm text-white/60">Adds random baskets and speeds up the clock. Keep this admin tab open while it runs.</p>
        </div>
        <button className={`${btn} ${s.sim ? '!border-red-500 !bg-red-600' : ''}`} onClick={s.sim ? live.stopSim : live.startSim}>
          {s.sim ? 'Stop auto score' : 'Start auto score'}
        </button>
        <button className={btn} onClick={() => confirm('Reset score and clock?') && live.reset()}>Reset game</button>
      </div>
    </div>
  )
}