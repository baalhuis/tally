'use client'
export const dynamic = 'force-dynamic'
import { useEffect, useState, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/client'
import ProgressRing from '@/components/ProgressRing'
import HabitRow from '@/components/HabitRow'
import { greeting, today } from '@/lib/dates'
import type { Habit } from '@/lib/supabase/database.types'

export default function TodayPage() {
  const router = useRouter()
  const [habits, setHabits] = useState<Habit[]>([])
  const [completedToday, setCompletedToday] = useState<Set<string>>(new Set())
  const [userName, setUserName] = useState('')
  const [loading, setLoading] = useState(true)
  const todayStr = today()

  const load = useCallback(async () => {
    const supabase = createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) { router.push('/login'); return }
    const [{ data: profile }, { data: habitData }, { data: completions }] = await Promise.all([
      supabase.from('profiles').select('display_name').eq('id', user.id).single(),
      supabase.from('habits').select('*').eq('user_id', user.id).eq('archived', false).order('sort_order'),
      supabase.from('completions').select('habit_id').eq('user_id', user.id).eq('completed_date', todayStr),
    ])
    if (profile?.display_name) setUserName(profile.display_name)
    setHabits(habitData ?? [])
    setCompletedToday(new Set((completions ?? []).map(c => c.habit_id)))
    setLoading(false)
  }, [router, todayStr])

  useEffect(() => { load() }, [load])

  async function toggleHabit(habitId: string) {
    const supabase = createClient()
    const done = completedToday.has(habitId)
    const next = new Set(completedToday)
    if (done) {
      next.delete(habitId); setCompletedToday(next)
      await supabase.from('completions').delete().eq('habit_id', habitId).eq('completed_date', todayStr)
    } else {
      next.add(habitId); setCompletedToday(next)
      const { data: { user } } = await supabase.auth.getUser()
      await supabase.from('completions').upsert({ habit_id: habitId, user_id: user!.id, completed_date: todayStr })
    }
  }

  const pct = habits.length ? Math.round((completedToday.size / habits.length) * 100) : 0

  if (loading) return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%', minHeight: 400 }}>
      <div style={{ width: 32, height: 32, border: '3px solid var(--border)', borderTopColor: 'var(--accent)', borderRadius: '50%', animation: 'spin 0.7s linear infinite' }} />
    </div>
  )

  return (
    <>
      <div style={{ padding: '28px 22px 0' }}>
        <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between' }}>
          <div>
            <p style={{ fontSize: 14, color: 'var(--text3)', marginBottom: 4 }}>{greeting()}</p>
            <h1 style={{ fontSize: 26, fontWeight: 700 }}>{userName || 'Friend'} 👋</h1>
          </div>
          <Link href="/profile">
            <div style={{ width: 40, height: 40, borderRadius: '50%', background: 'var(--accent)', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: 16 }}>
              {(userName || 'U')[0].toUpperCase()}
            </div>
          </Link>
        </div>
      </div>
      <div style={{ padding: '18px 22px 0' }}>
        <div className="card" style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
          <ProgressRing pct={pct} size={90} stroke={8} />
          <div>
            <div style={{ fontSize: 14, color: 'var(--text2)', marginBottom: 6 }}>Today's progress</div>
            <div style={{ fontSize: 22, fontWeight: 700 }}>{completedToday.size} / {habits.length}</div>
            <div style={{ fontSize: 13, color: 'var(--text3)', marginTop: 2 }}>habits completed</div>
          </div>
        </div>
      </div>
      <div style={{ padding: '0 22px', marginTop: 24 }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 }}>
          <span className="section-lbl" style={{ margin: 0 }}>{habits.length === 0 ? 'No habits yet' : `${habits.length} habit${habits.length !== 1 ? 's' : ''}`}</span>
        </div>
        {habits.length === 0 ? (
          <div className="empty-state">
            <div style={{ fontSize: 48, marginBottom: 16 }}>🌱</div>
            <h3>Start your first habit</h3>
            <p>Tap the + button to add a habit and begin your streak.</p>
          </div>
        ) : habits.map(habit => (
          <HabitRow key={habit.id}
            name={habit.name} letter={habit.letter ?? habit.name[0].toUpperCase()}
            color={habit.color ?? 'var(--accent)'} meta={habit.goal_description ?? habit.frequency ?? undefined}
            done={completedToday.has(habit.id)}
            onCheck={() => toggleHabit(habit.id)}
            onClick={() => router.push(`/habits/${habit.id}`)} />
        ))}
        <div style={{ height: 24 }} />
      </div>
      <Link href="/habits/new">
        <button className="fab">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round"><path d="M12 5v14M5 12h14"/></svg>
        </button>
      </Link>
    </>
  )
}
