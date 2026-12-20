import { useEffect, useState } from 'react'
import { supabase } from './supabase'
import { CONFIGS } from './admin/configs.js'
import Login from './admin/Login.jsx'
import Manager from './admin/Manager.jsx'
import Tournament from './admin/Matches.jsx'
import LiveControl from './admin/LiveControl.jsx'

const STEPS = [['events', 'Create the event or tournament'], ['teams', 'Add the teams'], ['matches', 'Generate fixtures'], ['matches', 'Enter final scores (standings update automatically)'], ['live', 'Run the live scoreboard (floater + Live page)']]

export default function Admin() {
  const [session, setSession] = useState(null), [ready, setReady] = useState(false), [tab, setTab] = useState('events')

  useEffect(() => {
    if (!supabase) return setReady(true)
    supabase.auth.getSession().then(({ data }) => { setSession(data.session); setReady(true) })
    const { data } = supabase.auth.onAuthStateChange((_e, s) => setSession(s))
    return () => data.subscription.unsubscribe()
  }, [])

  const tabs = [...Object.keys(CONFIGS), 'matches', 'live']

  return (
    <div className="mx-auto max-w-6xl space-y-6 px-4 py-10">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-display text-4xl uppercase sm:text-5xl">Admin panel</h1>
        {session && <button onClick={() => supabase.auth.signOut()} className="min-h-11 px-2 text-sm text-white/70 underline hover:text-hoop">Sign out ({session.user.email})</button>}
      </div>

      {!ready ? <p role="status">Loading…</p>
        : !supabase ? <p className="rounded-2xl bg-card p-5">Supabase is not configured. Add your keys to .env.local.</p>
        : !session ? <Login />
        : (
          <>
            <details open className="rounded-2xl bg-card p-4">
              <summary className="min-h-11 cursor-pointer py-2 font-bold">Start here: running a tournament</summary>
              <ol className="mt-2 space-y-2">
                {STEPS.map(([t, label], i) => (
                  <li key={label}><button onClick={() => setTab(t)} className="flex min-h-11 w-full items-center gap-3 rounded-lg px-2 text-left hover:bg-white/5">
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-hoop font-bold text-ink">{i + 1}</span><span>{label}</span></button></li>
                ))}
              </ol>
            </details>

            <div className="flex flex-wrap gap-2" role="tablist" aria-label="Admin sections">
              {tabs.map((t) => (
                <button key={t} role="tab" aria-selected={tab === t} onClick={() => setTab(t)}
                  className={`min-h-11 cursor-pointer rounded-lg border-2 px-5 text-sm font-bold uppercase tracking-wide transition hover:-translate-y-0.5 hover:border-hoop active:translate-y-0 ${tab === t ? 'border-hoop bg-hoop text-ink shadow-lg shadow-hoop/30' : 'border-white/20 bg-card text-white hover:text-hoop'}`}>
                  {t === 'matches' ? 'Matches & scores' : t === 'live' ? 'Live control' : CONFIGS[t].label}
                </button>
              ))}
            </div>

            <div role="tabpanel">{tab === 'matches' ? <Tournament /> : tab === 'live' ? <LiveControl /> : <Manager table={tab} />}</div>
          </>
        )}
    </div>
  )
}