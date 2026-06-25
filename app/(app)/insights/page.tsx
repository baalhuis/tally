'use client'
export const dynamic = 'force-dynamic'
import { useEffect, useState, useCallback } from 'react'
import { createClient } from '@/lib/supabase/client'
import { currentStreak, bestStreak, completionRate } from '@/lib/streaks'
import { addDays, toDateStr } from '@/lib/dates'
import type { Habit } from '@/lib/supabase/database.types'

interface HabitStats { habit: Habit; completions: string[]; streak: number; best: number; rate: number }

export default function InsightsPage() {
  const [stats, setStats] = useState<HabitStats[]>([])
  const [weekData, setWeekData] = useState<number[]>([])
  const [totalDone, setTotalDone] = useState(0)
  const [loading, setLoading] = useState(true)

  const load = useCallback(async () => {
    const supabase = createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return
    const thirtyDaysAgo = toDateStr(addDays(new Date(), -29))
    const [{ data: habits }, { data: completions }] = await Promise.all([
      supabase.from('habits').select('*').eq('user_id', user.id).eq('archived', false).order('sort_order'),
      supabase.from('completions').select('habit_id, completed_date').eq('user_id', user.id).gte('completed_date', thirtyDaysAgo),
    ])
    const allHabits = habits ?? []
    const allC = completions ?? []
    setStats(allHabits.map(h => { const dates = allC.filter(c => c.habit_id === h.id).map(c => c.completed_date); return { habit: h, completions: dates, streak: currentStreak(dates), best: bestStreak(dates), rate: completionRate(dates, 30) } }))
    setTotalDone(allC.length)
    setWeekData(Array.from({ length: 7 }, (_, i) => { const d = toDateStr(addDays(new Date(), -(6-i))); return allC.filter(c => c.completed_date === d).length }))
    setLoading(false)
  }, [])

  useEffect(() => { load() }, [load])

  if (loading) return <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: 300 }}><div style={{ width: 32, height: 32, border: '3px solid var(--border)', borderTopColor: 'var(--accent)', borderRadius: '50%', animation: 'spin 0.7s linear infinite' }} /></div>

  const DAY_LABELS = ['Mon','Tue','Wed','Thu','Fri','Sat','Sun']
  const todayDow = (new Date().getDay() + 6) % 7
  const weekLabels = Array.from({ length: 7 }, (_, i) => DAY_LABELS[(todayDow - 6 + i + 7) % 7])
  const maxBar = Math.max(...weekData, 1)
  const overallStreak = stats.length ? Math.max(...stats.map(s => s.streak)) : 0
  const avgRate = stats.length ? Math.round(stats.reduce((a, b) => a + b.rate, 0) / stats.length) : 0

  return (
    <>
      <div className="page-header"><h1 style={{ fontSize: 26, fontWeight: 700 }}>Insights</h1></div>
      {stats.length === 0 ? (
        <div className="empty-state" style={{ marginTop: 60 }}><div style={{ fontSize: 48, marginBottom: 16 }}>📊</div><h3>No data yet</h3><p>Start tracking habits to see your insights here.</p></div>
      ) : (
        <>
          <div style={{ padding: '18px 22px 0', display: 'flex', gap: 10 }}>
            {[{ label: 'Best streak', value: overallStreak, unit: 'days', emoji: '🔥' }, { label: 'Avg rate', value: `${avgRate}%`, unit: '30 days', emoji: '📈' }, { label: 'Total done', value: totalDone, unit: 'completions', emoji: '✓' }].map(s => (
              <div key={s.label} className="card" style={{ flex: 1, padding: 14, textAlign: 'center' }}>
                <div style={{ fontSize: 18 }}>{s.emoji}</div>
                <div style={{ fontSize: 22, fontWeight: 700, marginTop: 6, fontFamily: 'var(--mono)' }}>{s.value}</div>
                <div style={{ fontSize: 10, color: 'var(--text3)', marginTop: 2 }}>{s.unit}</div>
              </div>
            ))}
          </div>
          <div style={{ padding: '18px 22px 0' }}>
            <div className="card">
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
                <span style={{ fontSize: 14, fontWeight: 600, color: 'var(--text2)' }}>Last 7 days</span>
                <span style={{ fontSize: 13, color: 'var(--text3)' }}>completions / day</span>
              </div>
              <div className="bar-chart">
                {weekData.map((count, i) => (
                  <div key={i} className="bar-col">
                    <div className="bar" style={{ height: `${(count / maxBar) * 100}%`, minHeight: count > 0 ? 6 : 0, background: i === 6 ? 'var(--accent)' : 'var(--accent-light)' }} />
                    <div style={{ fontSize: 10, color: 'var(--text3)', fontWeight: 500 }}>{weekLabels[i]}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
          <div style={{ padding: '18px 22px 0' }}>
            <div className="section-lbl" style={{ margin: '0 0 12px' }}>Habit breakdown</div>
            {stats.map(({ habit, streak, best, rate }) => (
              <div key={habit.id} className="card" style={{ marginBottom: 10, padding: '16px 18px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 12 }}>
                  <div className="h-ltr" style={{ background: (habit.color ?? 'var(--accent)') + '22', color: habit.color ?? 'var(--accent)' }}>{habit.letter ?? habit.name[0].toUpperCase()}</div>
                  <div><div className="h-name">{habit.name}</div><div className="h-meta">{habit.frequency ?? 'Daily'}</div></div>
                  {streak > 0 && <div style={{ marginLeft: 'auto' }}><span className="trend-badge">🔥 {streak}</span></div>}
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <div style={{ flex: 1, height: 6, background: 'var(--border)', borderRadius: 3, overflow: 'hidden' }}>
                    <div style={{ height: '100%', width: `${rate}%`, background: habit.color ?? 'var(--accent)', borderRadius: 3, transition: 'width 0.4s ease' }} />
                  </div>
                  <span style={{ fontSize: 13, fontWeight: 600, color: 'var(--text2)', minWidth: 36 }}>{rate}%</span>
                </div>
                <div style={{ display: 'flex', gap: 16, marginTop: 10 }}>
                  <span style={{ fontSize: 12, color: 'var(--text3)' }}><strong style={{ color: 'var(--text1)' }}>{streak}d</strong> current</span>
                  <span style={{ fontSize: 12, color: 'var(--text3)' }}><strong style={{ color: 'var(--text1)' }}>{best}d</strong> best</span>
                </div>
              </div>
            ))}
          </div>
        </>
      )}
      <div style={{ height: 24 }} />
    </>
  )
}
