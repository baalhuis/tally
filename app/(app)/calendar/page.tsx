'use client'
export const dynamic = 'force-dynamic'
import { useEffect, useState, useCallback } from 'react'
import { createClient } from '@/lib/supabase/client'
import { daysInMonth, firstDayOfMonth, today, toDateStr, formatMonthYear } from '@/lib/dates'
import type { Habit } from '@/lib/supabase/database.types'

const DAYS = ['S','M','T','W','T','F','S']

export default function CalendarPage() {
  const now = new Date()
  const [year, setYear] = useState(now.getFullYear())
  const [month, setMonth] = useState(now.getMonth())
  const [habits, setHabits] = useState<Habit[]>([])
  const [completions, setCompletions] = useState<{ habit_id: string; completed_date: string }[]>([])
  const [selectedHabit, setSelectedHabit] = useState<string>('all')
  const [loading, setLoading] = useState(true)
  const todayStr = today()

  const load = useCallback(async () => {
    const supabase = createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return
    const start = `${year}-${String(month+1).padStart(2,'0')}-01`
    const end = toDateStr(new Date(year, month+1, 0))
    const [{ data: h }, { data: c }] = await Promise.all([
      supabase.from('habits').select('*').eq('user_id', user.id).eq('archived', false).order('sort_order'),
      supabase.from('completions').select('habit_id, completed_date').eq('user_id', user.id).gte('completed_date', start).lte('completed_date', end),
    ])
    setHabits(h ?? []); setCompletions(c ?? []); setLoading(false)
  }, [year, month])

  useEffect(() => { load() }, [load])

  function prevMonth() { if (month === 0) { setYear(y => y-1); setMonth(11) } else setMonth(m => m-1) }
  function nextMonth() {
    if (year > now.getFullYear() || (year === now.getFullYear() && month >= now.getMonth())) return
    if (month === 11) { setYear(y => y+1); setMonth(0) } else setMonth(m => m+1)
  }

  function countForDay(day: number) {
    const d = `${year}-${String(month+1).padStart(2,'0')}-${String(day).padStart(2,'0')}`
    return selectedHabit === 'all' ? completions.filter(c => c.completed_date === d).length : completions.filter(c => c.completed_date === d && c.habit_id === selectedHabit).length
  }

  const maxC = selectedHabit === 'all' ? Math.max(habits.length, 1) : 1
  function getColor(count: number) {
    if (count === 0) return 'transparent'
    const pct = count / maxC
    if (pct >= 1) return 'var(--accent)'
    if (pct >= 0.6) return 'rgba(59,111,224,0.6)'
    return 'rgba(59,111,224,0.3)'
  }

  return (
    <>
      <div className="page-header"><h1 style={{ fontSize: 26, fontWeight: 700 }}>Calendar</h1></div>
      <div style={{ padding: '16px 22px 0', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <button className="icon-btn" onClick={prevMonth}><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="15 18 9 12 15 6"/></svg></button>
        <span style={{ fontSize: 17, fontWeight: 700 }}>{formatMonthYear(year, month)}</span>
        <button className="icon-btn" onClick={nextMonth} style={{ opacity: year === now.getFullYear() && month >= now.getMonth() ? 0.3 : 1 }}><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="9 18 15 12 9 6"/></svg></button>
      </div>
      {habits.length > 1 && (
        <div style={{ padding: '14px 22px 0', overflowX: 'auto', display: 'flex', gap: 8, scrollbarWidth: 'none' }}>
          <button onClick={() => setSelectedHabit('all')} style={{ flexShrink: 0, padding: '6px 14px', borderRadius: 20, border: 'none', background: selectedHabit === 'all' ? 'var(--accent)' : 'var(--card)', color: selectedHabit === 'all' ? 'white' : 'var(--text2)', fontWeight: 600, fontSize: 13, cursor: 'pointer', boxShadow: 'var(--sh-card)' }}>All</button>
          {habits.map(h => <button key={h.id} onClick={() => setSelectedHabit(h.id)} style={{ flexShrink: 0, padding: '6px 14px', borderRadius: 20, border: 'none', background: selectedHabit === h.id ? (h.color ?? 'var(--accent)') : 'var(--card)', color: selectedHabit === h.id ? 'white' : 'var(--text2)', fontWeight: 600, fontSize: 13, cursor: 'pointer', boxShadow: 'var(--sh-card)' }}>{h.name}</button>)}
        </div>
      )}
      <div style={{ padding: '16px 22px 0' }}>
        <div className="card">
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', marginBottom: 8 }}>
            {DAYS.map((d, i) => <div key={i} style={{ textAlign: 'center', fontSize: 12, fontWeight: 600, color: 'var(--text3)', padding: '4px 0' }}>{d}</div>)}
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: 2 }}>
            {Array.from({ length: firstDayOfMonth(year, month) }, (_, i) => <div key={`e${i}`} />)}
            {Array.from({ length: daysInMonth(year, month) }, (_, i) => {
              const day = i+1
              const dateStr = `${year}-${String(month+1).padStart(2,'0')}-${String(day).padStart(2,'0')}`
              const count = countForDay(day)
              const isToday = dateStr === todayStr
              const isFuture = dateStr > todayStr
              return (
                <div key={day} className="cal-day">
                  <div className="cal-inner" style={{ background: count > 0 ? getColor(count) : (isToday ? 'var(--accent-light)' : 'transparent'), color: count > 0 ? 'var(--accent)' : isToday ? 'var(--accent)' : isFuture ? 'var(--text4)' : 'var(--text1)', fontWeight: isToday ? 700 : 500, border: isToday ? '2px solid var(--accent)' : undefined }}>{day}</div>
                </div>
              )
            })}
          </div>
        </div>
      </div>
      <div style={{ padding: '16px 22px 0', display: 'flex', gap: 16, alignItems: 'center', justifyContent: 'center' }}>
        {[{ color: 'transparent', border: '2px solid var(--border)', label: 'None' }, { color: 'rgba(59,111,224,0.3)', label: 'Some' }, { color: 'rgba(59,111,224,0.6)', label: 'Most' }, { color: 'var(--accent)', label: 'All' }].map(l => (
          <div key={l.label} style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
            <div style={{ width: 14, height: 14, borderRadius: 4, background: l.color, border: l.border }} />
            <span style={{ fontSize: 11, color: 'var(--text3)' }}>{l.label}</span>
          </div>
        ))}
      </div>
      <div style={{ height: 24 }} />
    </>
  )
}
