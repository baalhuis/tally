'use client'
export const dynamic = 'force-dynamic'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/client'

export default function SettingsPage() {
  const router = useRouter()

  async function handleSignOut() {
    const supabase = createClient()
    await supabase.auth.signOut()
    router.push('/login'); router.refresh()
  }

  return (
    <>
      <div className="page-header"><h1 style={{ fontSize: 26, fontWeight: 700 }}>Settings</h1></div>
      <div style={{ padding: '20px 22px 0' }}>
        <div className="section-lbl" style={{ margin: '0 0 10px' }}>Account</div>
        <div className="settings-card">
          <Link href="/profile" className="s-row" style={{ display: 'flex' }}>
            <div className="s-icon" style={{ background: 'var(--accent)' }}><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg></div>
            <span style={{ flex: 1, fontSize: 15, fontWeight: 500 }}>Profile</span>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--text3)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="9 18 15 12 9 6"/></svg>
          </Link>
        </div>
        <div className="section-lbl" style={{ margin: '22px 0 10px' }}>About</div>
        <div className="settings-card">
          <div className="s-row">
            <div className="s-icon" style={{ background: '#7C5CE0' }}><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg></div>
            <span style={{ flex: 1, fontSize: 15, fontWeight: 500 }}>About Tally</span>
            <span style={{ fontSize: 13, color: 'var(--text3)' }}>v1.0</span>
          </div>
        </div>
        <button onClick={handleSignOut} style={{ width: '100%', padding: 17, border: 'none', borderRadius: 16, background: '#fef2f2', color: 'var(--red)', fontSize: 16, fontWeight: 600, cursor: 'pointer', fontFamily: 'var(--font)', marginTop: 24 }}>
          Sign Out
        </button>
        <div style={{ height: 24 }} />
      </div>
    </>
  )
}
