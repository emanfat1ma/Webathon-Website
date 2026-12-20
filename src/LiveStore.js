// liveStore.js  (put next to Live.jsx / LiveFloater.jsx in src/)
// One shared live-match state. Admin writes it, LiveFloater + Live page read it.
// - Same tab/other tabs: works instantly via localStorage + the "storage" event (no setup, good for demo)
// - Other devices: syncs through Supabase table `live_state` (realtime) when ./supabase is configured
import { useEffect, useState, useSyncExternalStore } from 'react'
import { supabase } from './supabase'
import { demoLive } from './data'

const LS = 'pbbf-live-state'
export const PERIODS = ['Q1', 'Q2', 'Q3', 'Q4']
export const QUARTER_SECS = 600

const DEFAULTS = {
  home: demoLive?.home || 'Home',
  away: demoLive?.away || 'Away',
  hs: Number(demoLive?.hs ?? demoLive?.home_score ?? 0),
  as: Number(demoLive?.as ?? demoLive?.away_score ?? 0),
  period: 'Q3', secs: 312, at: Date.now(), running: false, live: true, sim: false, v: 0,
}

const read = () => {
  try {
    const raw = localStorage.getItem(LS)
    return raw ? { ...DEFAULTS, ...JSON.parse(raw), sim: false } : { ...DEFAULTS }
  } catch { return { ...DEFAULTS } }
}

let state = read()
const subs = new Set()
const emit = () => subs.forEach((f) => f())

function persist() {
  const { sim, ...data } = state
  try { localStorage.setItem(LS, JSON.stringify(data)) } catch { /* private mode */ }
  if (supabase) {
    supabase.from('live_state').upsert({ id: 1, data }).then(({ error }) => {
      if (error) console.warn('live_state sync failed:', error.message)
    })
  }
}

function update(patch) {
  state = { ...state, ...patch, v: Date.now() }
  persist(); emit()
}

function applyRemote(d) {
  if (!d || (d.v || 0) <= (state.v || 0)) return // ignore echoes / older data
  state = { ...DEFAULTS, ...d, sim: state.sim }
  emit()
}

let started = false
function startRemote() {
  if (started) return
  started = true
  window.addEventListener('storage', (e) => {
    if (e.key === LS && e.newValue) { try { applyRemote(JSON.parse(e.newValue)) } catch { /* ignore */ } }
  })
  if (!supabase) return
  supabase.from('live_state').select('data').eq('id', 1).maybeSingle()
    .then(({ data }) => { if (data?.data) applyRemote(data.data) })
  supabase.channel('live_state')
    .on('postgres_changes', { event: '*', schema: 'public', table: 'live_state' }, (p) => applyRemote(p.new?.data))
    .subscribe()
}
const subscribe = (f) => { subs.add(f); startRemote(); return () => subs.delete(f) }

export const secsNow = (s = state) => (s.running ? Math.max(0, s.secs - (Date.now() - s.at) / 1000) : s.secs)
export const fmt = (t) => `${String(Math.floor(t / 60)).padStart(2, '0')}:${String(Math.floor(t % 60)).padStart(2, '0')}`

/* ---------------- admin actions ---------------- */
let simTimer = null
function simTick() {
  if (secsNow() <= 0) {
    const i = PERIODS.indexOf(state.period)
    if (i >= PERIODS.length - 1) { update({ running: false, secs: 0, at: Date.now() }); live.stopSim(); return }
    update({ period: PERIODS[i + 1], secs: QUARTER_SECS, at: Date.now(), running: true }); return
  }
  const r = Math.random()
  const pts = r < 0.6 ? 2 : r < 0.85 ? 3 : 1
  const k = Math.random() < 0.5 ? 'hs' : 'as'
  // each tick also fast-forwards the game clock by 20s so the demo moves along
  update({ [k]: state[k] + pts, secs: Math.max(0, Math.round(secsNow()) - 20), at: Date.now(), running: true })
}

export const live = {
  patch: update,
  add: (side, n) => { const k = side === 'home' ? 'hs' : 'as'; update({ [k]: Math.max(0, state[k] + n) }) },
  start: () => { if (!state.running) update({ running: true, at: Date.now() }) },
  pause: () => update({ secs: Math.round(secsNow()), running: false, at: Date.now() }),
  setClock: (secs) => update({ secs, at: Date.now() }),
  setPeriod: (period) => update({ period, secs: QUARTER_SECS, running: false, at: Date.now() }),
  reset: () => { live.stopSim(); update({ hs: 0, as: 0, period: 'Q1', secs: QUARTER_SECS, running: false, at: Date.now(), live: true }) },
  startSim: () => { if (simTimer) return; update({ sim: true }); simTick(); simTimer = setInterval(simTick, 3500) },
  stopSim: () => { clearInterval(simTimer); simTimer = null; if (state.sim) update({ sim: false }) },
}

/* ---------------- hook for readers ---------------- */
export function useLive() {
  const s = useSyncExternalStore(subscribe, () => state)
  const [, tick] = useState(0)
  useEffect(() => {
    if (!s.running) return
    const t = setInterval(() => tick((n) => n + 1), 1000)
    return () => clearInterval(t)
  }, [s.running])
  const match = { home: s.home, away: s.away, hs: s.hs, as: s.as, period: s.period, clock: fmt(secsNow(s)) }
  return { match, state: s, source: supabase ? 'live' : 'demo' }
}