'use client'
export const dynamic = 'force-dynamic'
import { useEffect, useState, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/client'
import HabitRow from '@/components/HabitRow'
import type { Habit } from '@/lib/supabase/database.types'

export default function HabitsPage() {
  const router = useRouter()
  const [habits, setHabits] = useState<Habit[]>([])
  const [archived, setArchived] = useState<Habit[]>([])
  const [loading, setLoading] = useState(true)
  const [showArchived, setShowArchived] = useState(false)

  const load = useCallback(async () => {
    const supabase = createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return
    const { data } = await supabase.from('habits').select('*').eq('user_id', user.id).order('sort_order')
    const all = data ?? []
    setHabits(all.filter(h => !h.archived))
    setArchived(all.filter(h => h.archived))
    setLoading(false)
  }, [])

  useEffect(() => { load() }, [load])

  async function unarchiveHabit(id: string) {
    const supabase = createClient()
    await supabase.from('habits').update({ archived: false }).eq('id', id)
    load()
  }

  if (loading) return <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: 300 }}><div style={{ width: 32, height: 32, border: '3px solid var(--border)', borderTopColor: 'var(--accent)', borderRadius: '50%', animation: 'spin 0.7s linear infinite' }} /></div>

  return (
    <>
      <div className="page-header">
        <h1 style={{ fontSize: 26, fontWeight: 700 }}>My Habits</h1>
        <Link href="/habits/new">
          <button style={{ background: 'var(--accent)', color: 'white', border: 'none', borderRadius: 12, padding: '8px 16px', fontWeight: 600, fontSize: 14, display: 'flex', alignItems: 'center', gap: 6 }}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round"><path d="M12 5v14M5 12h14"/></svg>New
          </button>
        </Link>
      </div>
      <div style={{ padding: '0 22px', marginTop: 20 }}>
        {habits.length === 0 ? (
          <div className="empty-state">
            <div style={{ fontSize: 48, marginBottom: 16 }}>🌱</div>
            <h3>No habits yet</h3>
            <p>Create your first habit to start tracking your progress.</p>
            <Link href="/habits/new" style={{ display: 'inline-block', marginTop: 20 }}>
              <button className="btn-primary" style={{ width: 'auto', padding: '12px 24px' }}>Add your first habit</button>
            </Link>
          </div>
        ) : habits.map(habit => (
          <HabitRow key={habit.id} name={habit.name} letter={habit.letter ?? habit.name[0].toUpperCase()} color={habit.color ?? 'var(--accent)'} meta={habit.goal_description ?? habit.frequency ?? undefined} onClick={() => router.push(`/habits/${habit.id}`)} />
        ))}
        {archived.length > 0 && (
          <>
            <button onClick={() => setShowArchived(v => !v)} style={{ background: 'none', border: 'none', color: 'var(--text3)', fontSize: 13, fontWeight: 600, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 6, marginTop: 8, marginBottom: 12 }}>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points={showArchived ? '18 15 12 9 6 15' : '6 9 12 15 18 9'} /></svg>
              {showArchived ? 'Hide' : 'Show'} archived ({archived.length})
            </button>
            {showArchived && archived.map(habit => (
              <div key={habit.id} style={{ opacity: 0.5 }}>
                <HabitRow name={habit.name} letter={habit.letter ?? habit.name[0].toUpperCase()} color={habit.color ?? 'var(--accent)'} meta="Archived — tap to restore" onClick={() => unarchiveHabit(habit.id)} />
              </div>
            ))}
          </>
        )}
        <div style={{ height: 24 }} />
      </div>
    </>
  )
}
