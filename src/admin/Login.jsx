import { useState } from 'react'
import { supabase } from '../supabase'
import { inp, btn, friendly, Notice } from './shared.jsx'

export default function Login() {
  const [email, setEmail] = useState(''), [pw, setPw] = useState(''), [err, setErr] = useState(''), [show, setShow] = useState(false), [busy, setBusy] = useState(false)
  const submit = async (e) => {
    e.preventDefault(); setBusy(true); setErr('')
    const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password: pw })
    setBusy(false)
    if (error) setErr(/invalid login/i.test(error.message) ? 'Email or password is incorrect.' : friendly(error))
  }
  return (
    <form onSubmit={submit} className="mx-auto max-w-sm space-y-4 rounded-2xl bg-card p-6">
      <h2 className="text-xl font-bold">Admin login</h2>
      <div><label htmlFor="adm-email" className="mb-1 block text-sm font-semibold">Email</label>
        <input id="adm-email" required type="email" autoComplete="username" value={email} onChange={(e) => setEmail(e.target.value)} className={inp} /></div>
      <div><label htmlFor="adm-pw" className="mb-1 block text-sm font-semibold">Password</label>
        <div className="relative">
          <input id="adm-pw" required type={show ? 'text' : 'password'} autoComplete="current-password" value={pw} onChange={(e) => setPw(e.target.value)} className={inp + ' pr-20'} />
          <button type="button" aria-pressed={show} aria-label={show ? 'Hide password' : 'Show password'} onClick={() => setShow(!show)} className="absolute right-1 top-1/2 min-h-11 -translate-y-1/2 px-3 text-sm font-semibold text-white/70 hover:text-hoop">{show ? 'Hide' : 'Show'}</button>
        </div></div>
      <Notice n={err && { err: true, m: err }} />
      <button className={btn} disabled={busy}>{busy ? 'Signing in…' : 'Sign in'}</button>
    </form>
  )
}