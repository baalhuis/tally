'use client'
export const dynamic = 'force-dynamic'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/client'

export default function SignupPage() {
  const router = useRouter()
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleSignup(e: React.FormEvent) {
    e.preventDefault()
    setError(''); setLoading(true)
    const supabase = createClient()
    const { error } = await supabase.auth.signUp({ email, password, options: { data: { display_name: name } } })
    if (error) { setError(error.message); setLoading(false) }
    else { router.push('/onboarding'); router.refresh() }
  }

  return (
    <div id="app-shell">
      <div className="screen-content auth-page">
        <div className="auth-logo">T</div>
        <h1 style={{ fontSize: 28, fontWeight: 700, marginBottom: 8 }}>Create account</h1>
        <p style={{ color: 'var(--text3)', marginBottom: 40, fontSize: 15 }}>Start building better habits today</p>
        <form onSubmit={handleSignup}>
          <div className="form-grp">
            <label className="form-lbl">Your name</label>
            <input type="text" className="input-field" placeholder="Alex" value={name} onChange={e => setName(e.target.value)} required />
          </div>
          <div className="form-grp">
            <label className="form-lbl">Email</label>
            <input type="email" className="input-field" placeholder="you@example.com" value={email} onChange={e => setEmail(e.target.value)} required autoComplete="email" />
          </div>
          <div className="form-grp">
            <label className="form-lbl">Password</label>
            <input type="password" className="input-field" placeholder="At least 8 characters" value={password} onChange={e => setPassword(e.target.value)} required minLength={8} autoComplete="new-password" />
          </div>
          {error && <p className="error-msg" style={{ marginBottom: 16 }}>{error}</p>}
          <button type="submit" className="btn-primary" disabled={loading}>
            {loading ? <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10 }}><span className="spinner" />Creating account…</span> : 'Create Account'}
          </button>
        </form>
        <p style={{ marginTop: 28, textAlign: 'center', color: 'var(--text3)', fontSize: 14 }}>
          Already have an account? <Link href="/login" style={{ color: 'var(--accent)', fontWeight: 600 }}>Sign in</Link>
        </p>
      </div>
    </div>
  )
}
