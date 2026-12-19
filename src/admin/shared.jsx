import { useId, useState } from 'react'

export const inp = 'min-h-11 w-full rounded-lg border border-white/20 bg-ink px-3 py-2 outline-none focus:border-hoop focus:ring-2 focus:ring-hoop/40 aria-invalid:border-red-400'
export const btn = 'min-h-11 rounded-full bg-hoop px-6 py-2 font-bold text-ink hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-50'
export const btn2 = 'min-h-11 rounded-full border-2 border-white/25 px-5 py-2 font-bold hover:border-hoop hover:text-hoop'

export const slug = (s) => (s || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
export const toLocal = (iso) => { const d = new Date(iso); d.setMinutes(d.getMinutes() - d.getTimezoneOffset()); return d.toISOString().slice(0, 16) }

export const friendly = (e) => {
  const m = e?.message || ''
  if (/row-level security|permission/i.test(m)) return 'You do not have permission. Sign in with an admin email.'
  if (/duplicate key/i.test(m)) return 'That item already exists. Change the name and try again.'
  if (/fetch|network/i.test(m)) return 'Network problem. Check your connection and try again.'
  return 'Something went wrong. Please try again.'
}

export const Notice = ({ n }) => n ? (
  <p role={n.err ? 'alert' : 'status'} className={`rounded-lg px-3 py-2 text-sm font-semibold ${n.err ? 'bg-red-500/15 text-red-300' : 'bg-green-500/15 text-green-300'}`}>
    {n.err ? '✕ ' : '✓ '}{n.m}
  </p>
) : null

export function Field({ f, value, onChange, error }) {
  const id = useId(), hid = id + 'h', eid = id + 'e'
  const [other, setOther] = useState(false)
  const desc = [f.hint && hid, error && eid].filter(Boolean).join(' ') || undefined
  const common = { id, 'aria-describedby': desc, 'aria-invalid': !!error, required: !!f.req, className: inp }
  const label = <>{f.label}{f.req && <span aria-hidden="true" className="text-hoop"> *</span>}</>
  const foot = (<>
    {f.hint && <p id={hid} className="mt-1 text-xs text-white/60">{f.hint}</p>}
    {error && <p id={eid} className="mt-1 text-sm font-semibold text-red-300">✕ {error}</p>}
  </>)

  if (f.type === 'checks') {
    const cur = value || []
    return (
      <fieldset>
        <legend className="mb-1 text-sm font-semibold">{label}</legend>
        <div className="flex flex-wrap gap-2">
          {f.options.map((o) => (
            <label key={o} className={`flex min-h-11 cursor-pointer items-center gap-2 rounded-lg border-2 px-3 text-sm font-semibold ${cur.includes(o) ? 'border-hoop bg-hoop/15' : 'border-white/20'}`}>
              <input type="checkbox" checked={cur.includes(o)} onChange={() => onChange(cur.includes(o) ? cur.filter((x) => x !== o) : [...cur, o])} /> {o}
            </label>
          ))}
        </div>
        {foot}
      </fieldset>
    )
  }
  let control
  if (f.type === 'textarea') control = <textarea rows={3} {...common} value={value ?? ''} onChange={(e) => onChange(e.target.value)} />
    else if (f.type === 'select') {
    const hasOther = f.options.includes('Other')
    const isOther = hasOther && (other || (value && !f.options.includes(value)))
    control = (
      <>
        <select {...common} value={isOther ? 'Other' : value ?? ''} onChange={(e) => {
          if (e.target.value === 'Other') { setOther(true); onChange('') } else { setOther(false); onChange(e.target.value) }
        }}>
          <option value="">Choose…</option>
          {f.options.map((o) => <option key={o}>{o}</option>)}
        </select>
        {isOther && <input type="text" aria-label={`${f.label}, type it here`} placeholder={`Type the ${f.label.toLowerCase()}`} value={value ?? ''} onChange={(e) => onChange(e.target.value)} className={inp + ' mt-2'} />}
      </>
    )
  } else control = <input type={f.type} {...common} value={value ?? ''} onChange={(e) => onChange(e.target.value)} onClick={(e) => ['date', 'datetime-local'].includes(f.type) && e.currentTarget.showPicker?.()} style={{ colorScheme: 'dark' }} />
  return <div><label htmlFor={id} className="mb-1 block text-sm font-semibold">{label}</label>{control}{foot}</div>
}