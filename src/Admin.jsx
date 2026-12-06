import { useEffect, useState } from 'react'
import { supabase } from './supabase'

const inp = 'w-full rounded-lg border border-white/15 bg-ink px-3 py-2 outline-none focus:border-hoop'
const btn = 'rounded-full bg-hoop px-5 py-2 font-bold text-ink hover:brightness-110'
const slug = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')

const CONFIGS = {
  events: {
    label: 'Events', order: ['date', true],
    fields: [['name', 'Event name', 'text'], ['type', 'Type (Championship, League, Community...)', 'text'], ['date', '', 'datetime-local'], ['city', 'City', 'text'], ['venue', 'Venue', 'text'], ['fee', 'Fee (e.g. PKR 5,000 / team)', 'text'], ['divisions', 'Divisions (comma separated)', 'text'], ['descr', 'Description', 'textarea']],
    toRow: (f) => ({ id: slug(f.name), name: f.name, type: f.type, date: new Date(f.date).toISOString(), city: f.city, venue: f.venue, fee: f.fee, divisions: (f.divisions || '').split(',').map((s) => s.trim()).filter(Boolean), descr: f.descr }),
    show: (r) => `${r.name} · ${new Date(r.date).toLocaleDateString('en-PK')}`,
    key: 'id',
  },
  news: {
    label: 'News', order: ['date', false],
    fields: [['title', 'Headline', 'text'], ['cat', 'Category (Championships, Results, Community...)', 'text'], ['date', '', 'date'], ['body', 'Article text', 'textarea']],
    toRow: (f) => ({ title: f.title, cat: f.cat, body: f.body, date: f.date || new Date().toISOString().slice(0, 10) }),
    show: (r) => `${r.title} · ${r.date}`,
    key: 'id',
  },
}

function Login() {
  const [email, setEmail] = useState(''), [pw, setPw] = useState(''), [err, setErr] = useState('')
  const submit = async (e) => {
    e.preventDefault()
    const { error } = await supabase.auth.signInWithPassword({ email, password: pw })
    if (error) setErr(error.message)
  }
  return (
    <form onSubmit={submit} className="mx-auto max-w-sm space-y-3 rounded-2xl bg-card p-6">
      <h2 className="text-xl font-bold">Admin login</h2>
      <input required type="email" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} className={inp} />
      <input required type="password" placeholder="Password" value={pw} onChange={(e) => setPw(e.target.value)} className={inp} />
      {err && <p className="text-sm text-red-400">{err}</p>}
      <button className={btn}>Sign in</button>
    </form>
  )
}

function Manager({ table }) {
  const c = CONFIGS[table]
  const [rows, setRows] = useState([]), [form, setForm] = useState({}), [msg, setMsg] = useState('')
  const load = async () => {
    const { data, error } = await supabase.from(table).select('*').order(c.order[0], { ascending: c.order[1] })
    if (error) setMsg(error.message); else setRows(data)
  }
  useEffect(() => { setForm({}); setMsg(''); load() }, [table])

  const add = async (e) => {
    e.preventDefault()
    const { error } = await supabase.from(table).insert(c.toRow(form))
    if (error) return setMsg('Error: ' + error.message)
    setForm({}); setMsg('Saved. Refresh the public pages to see it.'); load()
  }
  const del = async (r) => {
    if (!window.confirm('Delete this item?')) return
    const { error } = await supabase.from(table).delete().eq(c.key, r[c.key])
    if (error) setMsg('Error: ' + error.message); else load()
  }

  return (
    <div className="grid gap-6 md:grid-cols-2">
      <form onSubmit={add} className="space-y-3 rounded-2xl bg-card p-5">
        <h3 className="text-lg font-bold">Add {c.label.toLowerCase()}</h3>
        {c.fields.map(([k, ph, type]) =>
          type === 'textarea'
            ? <textarea key={k} rows={3} placeholder={ph} value={form[k] || ''} onChange={(e) => setForm({ ...form, [k]: e.target.value })} className={inp} />
            : <input key={k} required={k !== 'divisions' && k !== 'descr' && k !== 'date' || type === 'datetime-local'} type={type} placeholder={ph} value={form[k] || ''} onChange={(e) => setForm({ ...form, [k]: e.target.value })} className={inp} />
        )}
        {msg && <p className="text-sm text-hoop">{msg}</p>}
        <button className={btn}>Save</button>
      </form>
      <div className="space-y-2">
        <h3 className="text-lg font-bold">Existing ({rows.length})</h3>
        {rows.length === 0 && <p className="text-sm text-white/60">Nothing in the database yet. The public site shows demo data until you add rows.</p>}
        {rows.map((r) => (
          <div key={r[c.key]} className="flex items-center justify-between gap-3 rounded-xl bg-card p-3">
            <span className="text-sm">{c.show(r)}</span>
            <button onClick={() => del(r)} className="text-sm text-red-400 hover:underline">Delete</button>
          </div>
        ))}
      </div>
    </div>
  )
}

export default function Admin() {
  const [session, setSession] = useState(null), [ready, setReady] = useState(false), [tab, setTab] = useState('events')
  useEffect(() => {
    if (!supabase) return setReady(true)
    supabase.auth.getSession().then(({ data }) => { setSession(data.session); setReady(true) })
    const { data } = supabase.auth.onAuthStateChange((_e, s) => setSession(s))
    return () => data.subscription.unsubscribe()
  }, [])

  return (
    <div className="mx-auto max-w-6xl space-y-6 px-4 py-10">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-display text-4xl uppercase sm:text-5xl">Admin panel</h1>
        {session && <button onClick={() => supabase.auth.signOut()} className="text-sm text-white/70 underline">Sign out ({session.user.email})</button>}
      </div>
      {!ready ? <p>Loading...</p>
        : !supabase ? <p className="rounded-2xl bg-card p-5">Supabase is not configured. Add your keys to .env.local.</p>
        : !session ? <Login />
        : (
          <>
            <div className="flex gap-2">
              {Object.keys(CONFIGS).map((t) => (
                <button key={t} onClick={() => setTab(t)} className={`rounded-full px-4 py-1.5 text-sm ${tab === t ? 'bg-hoop font-bold text-ink' : 'bg-card text-white/80'}`}>{CONFIGS[t].label}</button>
              ))}
            </div>
            <Manager table={tab} />
          </>
        )}
    </div>
  )
}