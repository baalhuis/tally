'use client'
export const dynamic = 'force-dynamic'
import { useEffect, useState, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { currentStreak } from '@/lib/streaks'
import type { Habit } from '@/lib/supabase/database.types'

export default function ProfilePage() {
  const router = useRouter()
  const [userName, setUserName] = useState('')
  const [email, setEmail] = useState('')
  const [editName, setEditName] = useState('')
  const [editing, setEditing] = useState(false)
  const [habits, setHabits] = useState<Habit[]>([])
  const [totalCompletions, setTotalCompletions] = useState(0)
  const [overallStreak, setOverallStreak] = useState(0)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)

  const load = useCallback(async () => {
    const supabase = createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) { router.push('/login'); return }
    setEmail(user.email ?? '')
    const [{ data: profile }, { data: habits }, { data: completions }] = await Promise.all([
      supabase.from('profiles').select('display_name').eq('id', user.id).single(),
      supabase.from('habits').select('*').eq('user_id', user.id).eq('archived', false),
      supabase.from('completions').select('habit_id, completed_date').eq('user_id', user.id),
    ])
    const name = profile?.display_name ?? user.user_metadata?.display_name ?? ''
    setUserName(name); setEditName(name)
    setHabits(habits ?? []); setTotalCompletions((completions ?? []).length)
    const allDates = [...new Set((completions ?? []).map(c => c.completed_date))]
    setOverallStreak(currentStreak(allDates))
    setLoading(false)
  }, [router])

  useEffect(() => { load() }, [load])

  async function saveName() {
    if (!editName.trim()) return
    setSaving(true)
    const supabase = createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (user) await supabase.from('profiles').upsert({ id: user.id, display_name: editName.trim() })
    setUserName(editName.trim()); setEditing(false); setSaving(false)
  }

  if (loading) return <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: 300 }}><div style={{ width: 32, height: 32, border: '3px solid var(--border)', borderTopColor: 'var(--accent)', borderRadius: '50%', animation: 'spin 0.7s linear infinite' }} /></div>

  const initial = (userName || email || 'U')[0].toUpperCase()

  return (
    <>
      <div className="page-header">
        <button className="icon-btn" onClick={() => router.back()}><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M19 12H5M12 5l-7 7 7 7"/></svg></button>
        <h1 style={{ fontSize: 20, fontWeight: 700 }}>Profile</h1>
        <div style={{ width: 38 }} />
      </div>
      <div style={{ padding: '28px 22px 0', textAlign: 'center' }}>
        <div style={{ width: 80, height: 80, borderRadius: '50%', background: 'var(--accent)', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 32, fontWeight: 700, margin: '0 auto 16px' }}>{initial}</div>
        {editing ? (
          <div style={{ display: 'flex', gap: 8, maxWidth: 260, margin: '0 auto' }}>
            <input className="input-field" value={editName} onChange={e => setEditName(e.target.value)} autoFocus onKeyDown={e => { if (e.key === 'Enter') saveName() }} style={{ flex: 1 }} />
            <button onClick={saveName} disabled={saving} style={{ background: 'var(--accent)', color: 'white', border: 'none', borderRadius: 12, padding: '0 16px', fontWeight: 600, cursor: 'pointer', flexShrink: 0 }}>{saving ? '…' : 'Save'}</button>
          </div>
        ) : (
          <button onClick={() => setEditing(true)} style={{ background: 'none', border: 'none', cursor: 'pointer' }}>
            <h2 style={{ fontSize: 22, fontWeight: 700 }}>{userName || 'Your name'}</h2>
            <p style={{ fontSize: 14, color: 'var(--text3)', marginTop: 2 }}>{email}</p>
            <p style={{ fontSize: 12, color: 'var(--accent)', marginTop: 4 }}>Tap to edit name</p>
          </button>
        )}
      </div>
      <div style={{ padding: '22px 22px 0' }}>
        <div className="profile-stats">
          <div className="pstat"><div className="pstat-val">{habits.length}</div><div className="pstat-lbl">Habits</div></div>
          <div className="pstat-div" />
          <div className="pstat"><div className="pstat-val">{overallStreak}d</div><div className="pstat-lbl">Streak</div></div>
          <div className="pstat-div" />
          <div className="pstat"><div className="pstat-val">{totalCompletions}</div><div className="pstat-lbl">Total</div></div>
        </div>
      </div>
      <div style={{ padding: '22px 22px 0' }}>
        <div className="section-lbl" style={{ margin: '0 0 12px' }}>My habits</div>
        {habits.length === 0 ? <p style={{ color: 'var(--text3)', fontSize: 14 }}>No habits yet.</p> : (
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
            {habits.map(h => (
              <div key={h.id} style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '6px 12px', borderRadius: 20, background: (h.color ?? 'var(--accent)') + '18' }}>
                <div style={{ width: 8, height: 8, borderRadius: '50%', background: h.color ?? 'var(--accent)' }} />
                <span style={{ fontSize: 13, fontWeight: 600, color: h.color ?? 'var(--accent)' }}>{h.name}</span>
              </div>
            ))}
          </div>
        )}
      </div>
      <div style={{ height: 40 }} />
    </>
  )
}
