export function toDateStr(d: Date): string { return d.toISOString().slice(0, 10) }
export function today(): string { return toDateStr(new Date()) }
export function addDays(d: Date, n: number): Date { const r = new Date(d); r.setDate(r.getDate() + n); return r }
export function daysBetween(a: string, b: string): number { return Math.round((new Date(a).getTime() - new Date(b).getTime()) / 86400000) }
export function greeting(): string { const h = new Date().getHours(); if (h < 12) return 'Good morning'; if (h < 17) return 'Good afternoon'; return 'Good evening' }
export function formatDayLabel(dateStr: string): string { return new Date(dateStr + 'T12:00:00').toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' }) }
export function formatMonthYear(year: number, month: number): string { return new Date(year, month, 1).toLocaleDateString('en-US', { month: 'long', year: 'numeric' }) }
export function daysInMonth(year: number, month: number): number { return new Date(year, month + 1, 0).getDate() }
export function firstDayOfMonth(year: number, month: number): number { return new Date(year, month, 1).getDay() }
