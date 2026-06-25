'use client'
export const dynamic = 'force-dynamic'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'

const STEPS = [
  { title: 'Welcome to Tally', subtitle: 'Track the habits that matter most to you, one day at a time.', emoji: '👋' },
  { title: 'Build streaks', subtitle: 'Complete your habits daily to build streaks. Consistency is the key to lasting change.', emoji: '🔥' },
  { title: 'See your progress', subtitle: 'Tally tracks your completions and shows you trends, so you stay motivated.', emoji: '📈' },
]

export default function OnboardingPage() {
  const router = useRouter()
  const [step, setStep] = useState(0)
  const [loading, setLoading] = useState(false)

  async function finish() {
    setLoading(true)
    const supabase = createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (user) await supabase.from('profiles').upsert({ id: user.id, onboarding_done: true })
    router.push('/today')
  }

  const current = STEPS[step]

  return (
    <div style={{ padding: '0 24px', display: 'flex', flexDirection: 'column', height: '100%', minHeight: '100svh' }}>
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', textAlign: 'center', paddingBottom: 40 }}>
        <div style={{ fontSize: 72, marginBottom: 32 }}>{current.emoji}</div>
        <h1 style={{ fontSize: 30, fontWeight: 700, marginBottom: 16 }}>{current.title}</h1>
        <p style={{ fontSize: 16, color: 'var(--text2)', lineHeight: 1.6, maxWidth: 300 }}>{current.subtitle}</p>
      </div>
      <div style={{ paddingBottom: 48 }}>
        <div className="dots" style={{ marginBottom: 32 }}>
          {STEPS.map((_, i) => <div key={i} className={`dot ${i === step ? 'on' : ''}`} />)}
        </div>
        <button className="btn-primary" onClick={() => step < STEPS.length - 1 ? setStep(s => s + 1) : finish()} disabled={loading}>
          {loading ? <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10 }}><span className="spinner" />Getting started…</span> : step < STEPS.length - 1 ? 'Continue' : "Let's go!"}
        </button>
        {step < STEPS.length - 1 && (
          <button onClick={finish} style={{ marginTop: 16, width: '100%', background: 'none', border: 'none', color: 'var(--text3)', fontSize: 14, cursor: 'pointer', padding: 8 }}>Skip</button>
        )}
      </div>
    </div>
  )
}
