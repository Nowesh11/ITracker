'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { BookOpen, Lock, Mail, User, Eye, EyeOff, Sparkles } from 'lucide-react';

export default function AuthPage() {
  const { login, register } = useAuth();
  const router = useRouter();
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [show, setShow] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const set = (k: string, v: string) => setForm(f => ({ ...f, [k]: v }));

  const submit = async () => {
    setError(''); setLoading(true);
    try {
      if (mode === 'login') await login(form.email, form.password);
      else await register({ name: form.name, email: form.email, password: form.password });
      router.push('/dashboard');
    } catch (e: any) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--bg0)', padding: 24 }}>
      {/* Background glow */}
      <div style={{ position: 'fixed', top: '20%', left: '50%', transform: 'translateX(-50%)', width: 600, height: 600, borderRadius: '50%', background: 'radial-gradient(circle, rgba(99,102,241,0.08) 0%, transparent 70%)', pointerEvents: 'none' }} />

      <div style={{ width: '100%', maxWidth: 420 }}>
        {/* Logo */}
        <div style={{ textAlign: 'center', marginBottom: 36 }}>
          <div style={{ width: 56, height: 56, borderRadius: 16, background: 'var(--glow)', border: '1px solid rgba(99,102,241,0.3)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 14px' }}>
            <Sparkles size={26} style={{ color: 'var(--accent2)' }} />
          </div>
          <h1 style={{ fontWeight: 800, fontSize: 26, marginBottom: 4 }}>
            <span className="grad">InternTrack</span>
          </h1>
          <p style={{ color: 'var(--t3)', fontSize: 13.5 }}>UM FSKTM Industrial Training System</p>
        </div>

        <div className="card" style={{ padding: '32px 28px' }}>
          {/* Mode tabs */}
          <div style={{ display: 'flex', gap: 4, background: 'var(--bg3)', borderRadius: 9, padding: 4, marginBottom: 28 }}>
            {(['login', 'register'] as const).map(m => (
              <button key={m} onClick={() => { setMode(m); setError(''); }}
                style={{ flex: 1, padding: '8px', borderRadius: 7, border: 'none', cursor: 'pointer', fontFamily: 'inherit', fontSize: 13.5, fontWeight: 500, transition: 'all 0.2s',
                  background: mode === m ? 'var(--accent)' : 'transparent',
                  color: mode === m ? '#fff' : 'var(--t2)' }}>
                {m === 'login' ? 'Sign In' : 'Register'}
              </button>
            ))}
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            {mode === 'register' && (
              <div>
                <label className="inp-label">Full Name</label>
                <div style={{ position: 'relative' }}>
                  <User size={15} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--t3)' }} />
                  <input className="inp" placeholder="Jayasharma Naidu A/L N.D. Narendran" value={form.name}
                    onChange={e => set('name', e.target.value)} style={{ paddingLeft: 36 }} />
                </div>
              </div>
            )}

            <div>
              <label className="inp-label">Email Address</label>
              <div style={{ position: 'relative' }}>
                <Mail size={15} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--t3)' }} />
                <input className="inp" type="email" placeholder="your@email.com" value={form.email}
                  onChange={e => set('email', e.target.value)} style={{ paddingLeft: 36 }}
                  onKeyDown={e => e.key === 'Enter' && submit()} />
              </div>
            </div>

            <div>
              <label className="inp-label">Password</label>
              <div style={{ position: 'relative' }}>
                <Lock size={15} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--t3)' }} />
                <input className="inp" type={show ? 'text' : 'password'} placeholder="••••••••" value={form.password}
                  onChange={e => set('password', e.target.value)} style={{ paddingLeft: 36, paddingRight: 40 }}
                  onKeyDown={e => e.key === 'Enter' && submit()} />
                <button onClick={() => setShow(v => !v)} style={{ position: 'absolute', right: 11, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: 'var(--t3)', padding: 2 }}>
                  {show ? <EyeOff size={15} /> : <Eye size={15} />}
                </button>
              </div>
            </div>

            {error && (
              <div style={{ padding: '10px 14px', borderRadius: 8, background: 'var(--red2)', color: 'var(--red)', fontSize: 13, border: '1px solid rgba(248,113,113,0.2)' }}>
                {error}
              </div>
            )}

            <button onClick={submit} disabled={loading} className="btn btn-primary" style={{ width: '100%', justifyContent: 'center', padding: '11px' }}>
              {loading ? <span className="spin" /> : <BookOpen size={16} />}
              {loading ? 'Please wait...' : mode === 'login' ? 'Sign In' : 'Create Account'}
            </button>
          </div>

          {mode === 'register' && (
            <p style={{ marginTop: 16, fontSize: 12, color: 'var(--t3)', textAlign: 'center', lineHeight: 1.5 }}>
              After registering, go to <strong style={{ color: 'var(--accent2)' }}>Settings</strong> to fill in your internship details and Gemini API key.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
