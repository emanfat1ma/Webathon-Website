import { useEffect, useMemo, useRef, useState } from 'react'
import { supabase } from '../supabase'
import { CONFIGS } from './configs.js'
import { inp, btn, btn2, friendly, Notice, Field } from './shared.jsx'

export default function Manager({ table }) {
  const c = CONFIGS[table]
  const [rows, setRows] = useState([]), [form, setForm] = useState({}), [errs, setErrs] = useState({}), [note, setNote] = useState(null)
  const [saving, setSaving] = useState(false), [editing, setEditing] = useState(null), [askDel, setAskDel] = useState(null), [q, setQ] = useState('')
  const formRef = useRef(null)

  const load = async () => {
    const { data, error } = await supabase.from(table).select('*').order(c.order[0], { ascending: c.order[1] })
    if (error) setNote({ err: true, m: friendly(error) }); else setRows(data)
  }
  useEffect(() => { setForm({}); setErrs({}); setNote(null); setEditing(null); setAskDel(null); setQ(''); load() }, [table])

  const reset = () => { setForm({}); setErrs({}); setEditing(null) }
  const startEdit = (r) => { setForm(c.fromRow(r)); setEditing(r); setErrs({}); setNote(null); formRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }) }

  const submit = async (e) => {
    e.preventDefault()
    const er = c.validate(form, { rows, editing })
    setErrs(er)
    if (Object.keys(er).length) {
      setNote({ err: true, m: `Please fix ${Object.keys(er).length} field${Object.keys(er).length > 1 ? 's' : ''} marked below.` })
      setTimeout(() => formRef.current?.querySelector('[aria-invalid="true"]')?.focus(), 50)
      return
    }
    setSaving(true); setNote(null)
    const row = c.toRow(form)
    let error
    if (editing) { const { id, ...rest } = row; ({ error } = await supabase.from(table).update(rest).eq(c.key, editing[c.key])) }
    else ({ error } = await supabase.from(table).insert(row))
    setSaving(false)
    if (error) return setNote({ err: true, m: friendly(error) })
    setNote({ m: `${c.single} ${editing ? 'updated' : 'saved'}. Refresh the public site to see it.` })
    reset(); load()
  }

  const remove = async (r) => {
    const { error } = await supabase.from(table).delete().eq(c.key, r[c.key])
    setAskDel(null)
    if (error) setNote({ err: true, m: friendly(error) }); else { setNote({ m: `${c.single} deleted.` }); load() }
  }

  const shown = useMemo(() => rows.filter((r) => c.show(r).join(' ').toLowerCase().includes(q.toLowerCase())), [rows, q])

  return (
    <div className="grid gap-6 md:grid-cols-2">
      <form ref={formRef} onSubmit={submit} noValidate className="space-y-4 rounded-2xl bg-card p-5">
        <h3 className="text-lg font-bold">{editing ? `Edit ${c.single.toLowerCase()}` : `Add ${c.single.toLowerCase()}`}</h3>
        <p className="text-xs text-white/60"><span className="text-hoop">*</span> required</p>
        {editing && <p className="rounded-lg bg-hoop/15 px-3 py-2 text-sm">Editing: <b>{c.show(editing)[0]}</b></p>}
        {c.fields.map((f) => <Field key={f.k} f={f} value={form[f.k]} error={errs[f.k]} onChange={(v) => { setForm({ ...form, [f.k]: v }); if (errs[f.k]) setErrs({ ...errs, [f.k]: undefined }) }} />)}
        <Notice n={note} />
        <div className="flex flex-wrap gap-3">
          <button className={btn} disabled={saving}>{saving ? 'Saving…' : editing ? 'Save changes' : `Save ${c.single.toLowerCase()}`}</button>
          {(editing || Object.keys(form).length > 0) && <button type="button" className={btn2} onClick={reset}>{editing ? 'Cancel edit' : 'Clear form'}</button>}
        </div>
      </form>

      <div className="space-y-3">
        <h3 className="text-lg font-bold">Existing ({rows.length})</h3>
        {rows.length > 3 && (<div><label htmlFor="adm-search" className="sr-only">Search {c.label}</label><input id="adm-search" type="search" placeholder={`Search ${c.label.toLowerCase()}`} value={q} onChange={(e) => setQ(e.target.value)} className={inp} /></div>)}
        {rows.length === 0 && <p className="text-sm text-white/60">Nothing in the database yet. The public site shows demo data until you add rows.</p>}
        {rows.length > 0 && shown.length === 0 && <p className="text-sm text-white/60">No matches for “{q}”.</p>}
        {shown.map((r) => {
          const [title, sub] = c.show(r)
          return (
            <div key={r[c.key]} className="rounded-xl bg-card p-3">
              {askDel === r[c.key] ? (
                <div role="alertdialog" aria-label={`Confirm delete ${title}`} className="space-y-2">
                  <p className="text-sm">Delete <b>{title}</b>? This cannot be undone.</p>
                  <div className="flex gap-2"><button onClick={() => remove(r)} className="min-h-11 rounded-lg bg-red-600 px-4 font-bold text-white">Yes, delete</button><button onClick={() => setAskDel(null)} className={btn2}>Keep it</button></div>
                </div>
              ) : (
                <div className="flex items-center justify-between gap-3">
                  <div className="min-w-0"><p className="truncate font-semibold">{title}</p><p className="truncate text-xs text-white/60">{sub}</p></div>
                  <div className="flex shrink-0 gap-2">
                    <button onClick={() => startEdit(r)} aria-label={`Edit ${title}`} className="min-h-11 rounded-lg border border-white/25 px-4 text-sm font-bold hover:border-hoop hover:text-hoop">Edit</button>
                    <button onClick={() => setAskDel(r[c.key])} aria-label={`Delete ${title}`} className="min-h-11 rounded-lg border border-red-400/50 px-4 text-sm font-bold text-red-300 hover:bg-red-500/10">Delete</button>
                  </div>
                </div>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}