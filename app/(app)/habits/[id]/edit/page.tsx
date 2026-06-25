'use client'
export const dynamic = 'force-dynamic'
import { useEffect, useState, use } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import type { Habit } from '@/lib/supabase/database.types'

const COLORS = ['#3B6FE0','#7C5CE0','#E05C8A','#E05C5C','#E08D3B','#2F8F57','#0FA3B1','#8A93A8']
const FREQUENCIES = ['Daily','Weekdays','Weekends','3x per week','5x per week']

interface Props { params: Promise<{ id: string }> }

export default function EditHabitPage({ params }: Props) {
  const { id } = use(params)
  const router = useRouter()
  const [name, setName] = useState('')
  const [color, setColor] = useState(COLORS[0])
  const [frequency, setFrequency] = useState('Daily')
  const [goalDesc, setGoalDesc] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [ready, setReady] = useState(false)

  useEffect(() => {
    async function load() {
      const supabase = createClient()
      const { data } = await supabase.from('habits').select('*').eq('id', id).single()
      if (data) { setName(data.name); setColor(data.color ?? COLORS[0]); setFrequency(data.frequency ?? 'Daily'); setGoalDesc(data.goal_description ?? '') }
      setReady(true)
    }
    load()
  }, [id])

  async function handleSave(e: React.FormEvent) {
    e.preventDefault()
    if (!name.trim()) { setError('Please enter a habit name'); return }
    setError(''); setLoading(true)
    const supabase = createClient()
    const { error: err } = await supabase.from('habits').update({ name: name.trim(), color, letter: name.trim()[0].toUpperCase(), frequency, goal_description: goalDesc.trim() || null }).eq('id', id)
    if (err) { setError(err.message); setLoading(false) }
    else router.push(`/habits/${id}`)
  }

  if (!ready) return <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: 300 }}><div style={{ width: 32, height: 32, border: '3px solid var(--border)', borderTopColor: 'var(--accent)', borderRadius: '50%', animation: 'spin 0.7s linear infinite' }} /></div>

  const letter = name.trim() ? name.trim()[0].toUpperCase() : '?'

  return (
    <>
      <div className="page-header">
        <button className="icon-btn" onClick={() => router.back()}><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M19 12H5M12 5l-7 7 7 7"/></svg></button>
        <h1 style={{ fontSize: 20, fontWeight: 700 }}>Edit Habit</h1>
        <div style={{ width: 38 }} />
      </div>
      <div style={{ padding: '20px 22px 0' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 14, padding: '16px 18px', background: 'var(--card)', borderRadius: 18, boxShadow: 'var(--sh-card)' }}>
          <div className="h-ltr" style={{ background: color + '22', color }}>{letter}</div>
          <div><div className="h-name">{name || 'Habit name'}</div><div className="h-meta">{frequency}</div></div>
        </div>
      </div>
      <form onSubmit={handleSave} style={{ padding: '24px 22px 0' }}>
        <div className="form-grp"><label className="form-lbl">Habit name</label><input type="text" className="input-field" value={name} onChange={e => setName(e.target.value)} maxLength={50} /></div>
        <div className="form-grp">
          <label className="form-lbl">Color</label>
          <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>{COLORS.map(c => <button key={c} type="button" className={`color-swatch ${color === c ? 'selected' : ''}`} style={{ background: c }} onClick={() => setColor(c)} />)}</div>
        </div>
        <div className="form-grp">
          <label className="form-lbl">Frequency</label>
          <div className="segment-ctrl" style={{ flexWrap: 'wrap', gap: 6 }}>{FREQUENCIES.map(f => <button key={f} type="button" className={`seg ${frequency === f ? 'on' : ''}`} style={{ flex: 'none', padding: '8px 14px' }} onClick={() => setFrequency(f)}>{f}</button>)}</div>
        </div>
        <div className="form-grp"><label className="form-lbl">Goal (optional)</label><input type="text" className="input-field" placeholder="e.g. Run 5km, Read 20 pages" value={goalDesc} onChange={e => setGoalDesc(e.target.value)} maxLength={100} /></div>
        {error && <p className="error-msg" style={{ marginBottom: 16 }}>{error}</p>}
        <button type="submit" className="btn-primary" disabled={loading || !name.trim()}>
          {loading ? <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10 }}><span className="spinner" />Saving…</span> : 'Save Changes'}
        </button>
        <div style={{ height: 40 }} />
      </form>
    </>
  )
}
