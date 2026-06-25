'use client'
export const dynamic = 'force-dynamic'
import { useEffect, useState, use } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/client'
import { currentStreak, bestStreak } from '@/lib/streaks'
import { today, addDays, toDateStr, formatDayLabel } from '@/lib/dates'
import type { Habit } from '@/lib/supabase/database.types'

interface Props { params: Promise<{ id: string }> }

export default function HabitDetailPage({ params }: Props) {
  const { id } = use(params)
  const router = useRouter()
  const [habit, setHabit] = useState<Habit | null>(null)
  const [completions, setCompletions] = useState<string[]>([])
  const [loading, setLoading] = useState(true)
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false)
  const todayStr = today()

  useEffect(() => {
    async function load() {
      const supabase = createClient()
      const [{ data: h }, { data: c }] = await Promise.all([
        supabase.from('habits').select('*').eq('id', id).single(),
        supabase.from('completions').select('completed_date').eq('habit_id', id),
      ])
      setHabit(h); setCompletions((c ?? []).map(r => r.completed_date)); setLoading(false)
    }
    load()
  }, [id])

  async function toggleToday() {
    if (!habit) return
    const supabase = createClient()
    const done = completions.includes(todayStr)
    if (done) {
      setCompletions(prev => prev.filter(d => d !== todayStr))
      await supabase.from('completions').delete().eq('habit_id', id).eq('completed_date', todayStr)
    } else {
      setCompletions(prev => [...prev, todayStr])
      const { data: { user } } = await supabase.auth.getUser()
      await supabase.from('completions').upsert({ habit_id: id, user_id: user!.id, completed_date: todayStr })
    }
  }

  async function archiveHabit() {
    const supabase = createClient()
    await supabase.from('habits').update({ archived: true }).eq('id', id)
    router.push('/habits')
  }

  async function deleteHabit() {
    const supabase = createClient()
    await supabase.from('completions').delete().eq('habit_id', id)
    await supabase.from('habits').delete().eq('id', id)
    router.push('/habits')
  }

  if (loading) return <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: 300 }}><div style={{ width: 32, height: 32, border: '3px solid var(--border)', borderTopColor: 'var(--accent)', borderRadius: '50%', animation: 'spin 0.7s linear infinite' }} /></div>
  if (!habit) return <div style={{ padding: 24 }}>Habit not found.</div>

  const streak = currentStreak(completions)
  const best = bestStreak(completions)
  const doneToday = completions.includes(todayStr)
  const color = habit.color ?? 'var(--accent)'
  const heatDays = Array.from({ length: 35 }, (_, i) => toDateStr(addDays(new Date(), -(34 - i))))

  return (
    <>
      <div className="page-header">
        <button className="icon-btn" onClick={() => router.back()}><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M19 12H5M12 5l-7 7 7 7"/></svg></button>
        <Link href={`/habits/${id}/edit`}><button className="icon-btn"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg></button></Link>
      </div>
      <div style={{ padding: '16px 22px 0', textAlign: 'center' }}>
        <div style={{ width: 72, height: 72, borderRadius: 22, background: color + '22', color, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 28, fontWeight: 700, margin: '0 auto 14px' }}>{habit.letter ?? habit.name[0].toUpperCase()}</div>
        <h1 style={{ fontSize: 24, fontWeight: 700 }}>{habit.name}</h1>
        <p style={{ color: 'var(--text3)', marginTop: 4, fontSize: 14 }}>{habit.frequency ?? 'Daily'}{habit.goal_description ? ` · ${habit.goal_description}` : ''}</p>
        <button onClick={toggleToday} className="btn-primary" style={{ marginTop: 20, background: doneToday ? 'var(--green-bg)' : color, color: doneToday ? 'var(--green)' : 'white', boxShadow: doneToday ? 'none' : `0 8px 20px ${color}44` }}>
          {doneToday ? '✓ Done today' : 'Mark as done today'}
        </button>
      </div>
      <div style={{ padding: '22px 22px 0' }}>
        <div style={{ display: 'flex', gap: 10 }}>
          {[{ label: 'Current streak', value: streak, unit: streak === 1 ? 'day' : 'days', emoji: '🔥' }, { label: 'Best streak', value: best, unit: best === 1 ? 'day' : 'days', emoji: '🏆' }, { label: 'Completions', value: completions.length, unit: 'total', emoji: '✓' }].map(s => (
            <div key={s.label} className="card" style={{ flex: 1, padding: 14, textAlign: 'center' }}>
              <div style={{ fontSize: 20 }}>{s.emoji}</div>
              <div style={{ fontSize: 22, fontWeight: 700, marginTop: 6, fontFamily: 'var(--mono)' }}>{s.value}</div>
              <div style={{ fontSize: 11, color: 'var(--text3)', marginTop: 2 }}>{s.unit}</div>
            </div>
          ))}
        </div>
      </div>
      <div style={{ padding: '22px 22px 0' }}>
        <div className="card">
          <div style={{ fontSize: 14, fontWeight: 600, color: 'var(--text2)', marginBottom: 14 }}>Last 35 days</div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: 5 }}>
            {heatDays.map(d => (
              <div key={d} className="heat-cell" title={formatDayLabel(d)}
                style={{ background: completions.includes(d) ? color : 'var(--border)', outline: d === todayStr ? `2px solid ${color}` : undefined, outlineOffset: '2px' }} />
            ))}
          </div>
        </div>
      </div>
      <div style={{ padding: '22px 22px 0' }}>
        <div className="settings-card">
          <button className="s-row" style={{ width: '100%', background: 'none', border: 'none', cursor: 'pointer', textAlign: 'left' }} onClick={archiveHabit}>
            <div className="s-icon" style={{ background: 'var(--orange-bg)' }}><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--orange)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="21 8 21 21 3 21 3 8"/><rect x="1" y="3" width="22" height="5"/><line x1="10" y1="12" x2="14" y2="12"/></svg></div>
            <span style={{ flex: 1, fontSize: 15, fontWeight: 500 }}>Archive habit</span>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--text3)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="9 18 15 12 9 6"/></svg>
          </button>
          <button className="s-row" style={{ width: '100%', background: 'none', border: 'none', cursor: 'pointer', textAlign: 'left' }} onClick={() => setShowDeleteConfirm(true)}>
            <div className="s-icon" style={{ background: '#fef2f2' }}><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--red)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/></svg></div>
            <span style={{ flex: 1, fontSize: 15, fontWeight: 500, color: 'var(--red)' }}>Delete habit</span>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--text3)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="9 18 15 12 9 6"/></svg>
          </button>
        </div>
      </div>
      {showDeleteConfirm && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.4)', display: 'flex', alignItems: 'flex-end', zIndex: 999, padding: '0 16px 32px' }}>
          <div style={{ background: 'var(--card)', borderRadius: 24, padding: 24, width: '100%', maxWidth: 398, margin: '0 auto' }}>
            <h3 style={{ fontSize: 18, fontWeight: 700, marginBottom: 8 }}>Delete "{habit.name}"?</h3>
            <p style={{ color: 'var(--text3)', fontSize: 14, marginBottom: 24 }}>This will permanently delete the habit and all your completion history. This cannot be undone.</p>
            <div style={{ display: 'flex', gap: 10 }}>
              <button className="btn-secondary" style={{ flex: 1 }} onClick={() => setShowDeleteConfirm(false)}>Cancel</button>
              <button style={{ flex: 1, background: 'var(--red)', color: 'white', border: 'none', borderRadius: 16, padding: 17, fontWeight: 600, fontSize: 16, cursor: 'pointer' }} onClick={deleteHabit}>Delete</button>
            </div>
          </div>
        </div>
      )}
      <div style={{ height: 40 }} />
    </>
  )
}
