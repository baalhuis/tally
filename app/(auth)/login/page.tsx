'use client'
export const dynamic = 'force-dynamic'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/client'

export default function LoginPage() {
  const router = useRouter()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault()
    setError(''); setLoading(true)
    const supabase = createClient()
    const { error } = await supabase.auth.signInWithPassword({ email, password })
    if (error) { setError(error.message); setLoading(false) }
    else { router.push('/today'); router.refresh() }
  }

  return (
    <div id="app-shell">
      <div className="screen-content auth-page">
        <div className="auth-logo">T</div>
        <h1 style={{ fontSize: 28, fontWeight: 700, marginBottom: 8 }}>Welcome back</h1>
        <p style={{ color: 'var(--text3)', marginBottom: 40, fontSize: 15 }}>Sign in to your Tally account</p>
        <form onSubmit={handleLogin}>
          <div className="form-grp">
            <label className="form-lbl">Email</label>
            <input type="email" className="input-field" placeholder="you@example.com" value={email} onChange={e => setEmail(e.target.value)} required autoComplete="email" />
          </div>
          <div className="form-grp">
            <label className="form-lbl">Password</label>
            <input type="password" className="input-field" placeholder="••••••••" value={password} onChange={e => setPassword(e.target.value)} required autoComplete="current-password" />
          </div>
          {error && <p className="error-msg" style={{ marginBottom: 16 }}>{error}</p>}
          <button type="submit" className="btn-primary" disabled={loading}>
            {loading ? <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10 }}><span className="spinner" />Signing in…</span> : 'Sign In'}
          </button>
        </form>
        <p style={{ marginTop: 28, textAlign: 'center', color: 'var(--text3)', fontSize: 14 }}>
          Don't have an account? <Link href="/signup" style={{ color: 'var(--accent)', fontWeight: 600 }}>Sign up</Link>
        </p>
      </div>
    </div>
  )
}
