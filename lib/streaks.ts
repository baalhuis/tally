import { addDays, toDateStr, today } from './dates'

export function currentStreak(completionDates: string[]): number {
  if (!completionDates.length) return 0
  const set = new Set(completionDates)
  const todayStr = today()
  let cursor = new Date()
  if (!set.has(todayStr)) cursor = addDays(cursor, -1)
  if (!set.has(toDateStr(cursor))) return 0
  let count = 0
  while (set.has(toDateStr(cursor))) { count++; cursor = addDays(cursor, -1) }
  return count
}

export function bestStreak(completionDates: string[]): number {
  if (!completionDates.length) return 0
  const sorted = [...completionDates].sort()
  let best = 1, run = 1
  for (let i = 1; i < sorted.length; i++) {
    const a = new Date(sorted[i - 1]).getTime()
    const b = new Date(sorted[i]).getTime()
    if (Math.round((b - a) / 86400000) === 1) { run++; if (run > best) best = run }
    else if (Math.round((b - a) / 86400000) > 1) { run = 1 }
  }
  return best
}

export function completionRate(completionDates: string[], activeDays: number): number {
  if (!activeDays) return 0
  return Math.round((completionDates.length / activeDays) * 100)
}
