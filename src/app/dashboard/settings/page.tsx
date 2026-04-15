'use client';
import { useEffect, useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import { api } from '@/lib/api';
import { Save, Eye, EyeOff, CheckCircle, ExternalLink } from 'lucide-react';

// ── CRITICAL: Field components defined OUTSIDE page so they never remount ─────
// Defining components inside another component causes remount on every render,
// which breaks focus (you have to click again for each character).

function Field({
  label, placeholder, value, onChange, type = 'text', full = false,
}: {
  label: string; placeholder: string; value: string;
  onChange: (v: string) => void; type?: string; full?: boolean;
}) {
  return (
    <div style={full ? { gridColumn: '1 / -1' } : {}}>
      <label className="inp-label">{label}</label>
      <input
        className="inp"
        type={type}
        placeholder={placeholder}
        value={value}
        onChange={e => onChange(e.target.value)}
      />
    </div>
  );
}

function DateField({ label, value, onChange }: {
  label: string; value: string; onChange: (v: string) => void;
}) {
  return (
    <div>
      <label className="inp-label">{label}</label>
      <input
        type="date"
        className="inp"
        value={value}
        onChange={e => onChange(e.target.value)}
      />
    </div>
  );
}
// ─────────────────────────────────────────────────────────────────────────────

export default function SettingsPage() {
  const { user, refreshUser } = useAuth();

  // Individual state per field — no object state that causes re-renders of children
  const [name, setName] = useState('');
  const [matric, setMatric] = useState('');
  const [degree, setDegree] = useState('');
  const [specialisation, setSpecialisation] = useState('');
  const [facultySupervisor, setFacultySupervisor] = useState('');
  const [semester, setSemester] = useState('');
  const [session, setSession] = useState('');
  const [company, setCompany] = useState('');
  const [supervisorName, setSupervisorName] = useState('');
  const [supervisorDesignation, setSupervisorDesignation] = useState('');
  const [supervisorDept, setSupervisorDept] = useState('');
  const [trainStart, setTrainStart] = useState('');
  const [trainEnd, setTrainEnd] = useState('');
  const [geminiApiKey, setGeminiApiKey] = useState('');

  const [saving, setSaving] = useState(false);
  const [showKey, setShowKey] = useState(false);
  const [tab, setTab] = useState<'profile' | 'internship' | 'ai'>('profile');
  const [msg, setMsg] = useState<{ text: string; type: 'ok' | 'err' } | null>(null);

  useEffect(() => {
    if (!user) return;
    setName(user.name || '');
    setMatric(user.matric || '');
    setDegree(user.degree || '');
    setSpecialisation(user.specialisation || '');
    setFacultySupervisor(user.facultySupervisor || '');
    setSemester(user.semester || '');
    setSession(user.session || '');
    setCompany(user.company || '');
    setSupervisorName(user.supervisorName || '');
    setSupervisorDesignation(user.supervisorDesignation || '');
    setSupervisorDept(user.supervisorDept || '');
    setTrainStart(user.trainStart ? user.trainStart.split('T')[0] : '');
    setTrainEnd(user.trainEnd ? user.trainEnd.split('T')[0] : '');
    setGeminiApiKey(user.geminiApiKey || '');
  }, [user]);

  const showMsg = (text: string, type: 'ok' | 'err' = 'ok') => {
    setMsg({ text, type });
    setTimeout(() => setMsg(null), 3500);
  };

  const save = async () => {
    setSaving(true);
    try {
      await api.auth.updateProfile({
        name, matric, degree, specialisation, facultySupervisor,
        semester, session, company, supervisorName, supervisorDesignation,
        supervisorDept, trainStart, trainEnd, geminiApiKey,
      });
      await refreshUser();
      showMsg('✅ Settings saved!');
    } catch (e: any) {
      showMsg(e.message, 'err');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 22, maxWidth: 820 }}>
      <div>
        <h1 style={{ fontWeight: 800, fontSize: 24, marginBottom: 4 }}>Settings</h1>
        <p style={{ color: 'var(--t3)', fontSize: 13.5 }}>
          Manage your profile, internship details, and AI configuration
        </p>
      </div>

      {msg && (
        <div style={{
          padding: '10px 16px', borderRadius: 8, fontSize: 13.5,
          background: msg.type === 'ok' ? 'var(--green2)' : 'var(--red2)',
          color: msg.type === 'ok' ? 'var(--green)' : 'var(--red)',
          border: `1px solid ${msg.type === 'ok' ? 'rgba(16,217,160,0.25)' : 'rgba(248,113,113,0.25)'}`,
        }}>
          {msg.text}
        </div>
      )}

      {/* Tabs */}
      <div style={{
        display: 'flex', gap: 4, background: 'var(--bg2)', borderRadius: 9,
        padding: 4, border: '1px solid var(--border)', width: 'fit-content',
      }}>
        {([
          { id: 'profile', label: '👤 Personal' },
          { id: 'internship', label: '🏢 Internship' },
          { id: 'ai', label: '🤖 AI Settings' },
        ] as const).map(t => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            style={{
              padding: '7px 16px', borderRadius: 7, border: 'none',
              cursor: 'pointer', fontFamily: 'inherit', fontSize: 13,
              fontWeight: 500, transition: 'all 0.2s',
              background: tab === t.id ? 'var(--accent)' : 'transparent',
              color: tab === t.id ? '#fff' : 'var(--t2)',
            }}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* ── Personal ── */}
      {tab === 'profile' && (
        <div className="card" style={{ padding: '24px 28px' }}>
          <div style={{ fontWeight: 700, fontSize: 14, color: 'var(--accent2)', marginBottom: 20 }}>
            Personal & Academic Information
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
            <Field
              label="Full Name"
              placeholder="Jayasharma Naidu A/L N.D. Narendran"
              value={name}
              onChange={setName}
              full
            />
            <Field label="Matric Number" placeholder="23004956" value={matric} onChange={setMatric} />
            <Field label="Degree Programme" placeholder="Bachelor of Computer Science" value={degree} onChange={setDegree} />
            <Field label="Specialisation" placeholder="Software Engineering" value={specialisation} onChange={setSpecialisation} />
            <Field
              label="Faculty Supervisor"
              placeholder="Assoc. Prof. Dr. Raja Jamilah Binti Raja Yusof"
              value={facultySupervisor}
              onChange={setFacultySupervisor}
              full
            />
            <Field label="Semester" placeholder="Semester 1" value={semester} onChange={setSemester} />
            <Field label="Academic Session" placeholder="Session 2024/2025" value={session} onChange={setSession} />
          </div>
        </div>
      )}

      {/* ── Internship ── */}
      {tab === 'internship' && (
        <div className="card" style={{ padding: '24px 28px' }}>
          <div style={{ fontWeight: 700, fontSize: 14, color: 'var(--green)', marginBottom: 20 }}>
            Internship & Company Information
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
            <Field
              label="Company Name"
              placeholder="Maxis Communications Berhad"
              value={company}
              onChange={setCompany}
              full
            />
            <Field
              label="Industry Supervisor Name"
              placeholder="Mr. Norazizan Bin Mohamad"
              value={supervisorName}
              onChange={setSupervisorName}
            />
            <Field
              label="Supervisor Designation"
              placeholder="Head of Department"
              value={supervisorDesignation}
              onChange={setSupervisorDesignation}
            />
            <Field
              label="Department"
              placeholder="OSS Engineering, Operations and Assurance"
              value={supervisorDept}
              onChange={setSupervisorDept}
              full
            />
            <DateField label="Training Start Date" value={trainStart} onChange={setTrainStart} />
            <DateField label="Training End Date" value={trainEnd} onChange={setTrainEnd} />
          </div>
        </div>
      )}

      {/* ── AI Settings ── */}
      {tab === 'ai' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div className="card" style={{ padding: '24px 28px' }}>
            <div style={{ fontWeight: 700, fontSize: 14, color: 'var(--amber)', marginBottom: 6 }}>
              Gemini API Key
            </div>
            <p style={{ fontSize: 13, color: 'var(--t3)', marginBottom: 18, lineHeight: 1.6 }}>
              Used for AI-powered logbook generation, task expansion, and report writing.
              Your key is stored securely and only used for AI requests.
            </p>
            <label className="inp-label">API Key</label>
            <div style={{ position: 'relative' }}>
              <input
                type={showKey ? 'text' : 'password'}
                className="inp"
                placeholder="AIzaSy..."
                value={geminiApiKey}
                onChange={e => setGeminiApiKey(e.target.value)}
                style={{
                  paddingRight: 44,
                  fontFamily: geminiApiKey ? 'monospace' : 'inherit',
                  fontSize: 13,
                }}
              />
              <button
                onClick={() => setShowKey(v => !v)}
                style={{
                  position: 'absolute', right: 12, top: '50%',
                  transform: 'translateY(-50%)', background: 'none',
                  border: 'none', cursor: 'pointer', color: 'var(--t3)',
                }}
              >
                {showKey ? <EyeOff size={15} /> : <Eye size={15} />}
              </button>
            </div>
            {geminiApiKey && (
              <div style={{
                marginTop: 10, display: 'flex', alignItems: 'center',
                gap: 6, fontSize: 12.5, color: 'var(--green)',
              }}>
                <CheckCircle size={13} /> API key is set — AI features enabled
              </div>
            )}
          </div>

          <div className="card" style={{
            padding: '20px 24px',
            border: '1px solid rgba(245,158,11,0.2)',
            background: 'rgba(245,158,11,0.03)',
          }}>
            <div style={{ fontWeight: 600, fontSize: 14, color: 'var(--amber)', marginBottom: 12 }}>
              How to get a FREE Gemini API key
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 9 }}>
              {[
                'Go to Google AI Studio (aistudio.google.com)',
                'Sign in with your Google account',
                'Click "Get API Key" → "Create API Key in new project"',
                'Copy the key and paste it above',
                'Free tier: 15 requests/min, 1,500 requests/day — plenty for internship use',
              ].map((step, i) => (
                <div key={i} style={{ display: 'flex', gap: 10, alignItems: 'flex-start' }}>
                  <span style={{
                    width: 22, height: 22, borderRadius: '50%',
                    background: 'var(--amber2)', color: 'var(--amber)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontSize: 11, fontWeight: 700, flexShrink: 0,
                  }}>
                    {i + 1}
                  </span>
                  <span style={{ fontSize: 13, color: 'var(--t2)', lineHeight: 1.5 }}>{step}</span>
                </div>
              ))}
            </div>
            <a
              href="https://aistudio.google.com/app/apikey"
              target="_blank"
              rel="noreferrer"
              style={{
                display: 'inline-flex', alignItems: 'center', gap: 6,
                marginTop: 16, padding: '8px 16px', borderRadius: 8,
                background: 'var(--amber2)', border: '1px solid rgba(245,158,11,0.3)',
                color: 'var(--amber)', fontSize: 13, fontWeight: 600,
                textDecoration: 'none',
              }}
            >
              <ExternalLink size={13} /> Open Google AI Studio
            </a>
          </div>
        </div>
      )}

      <div style={{ display: 'flex', gap: 10 }}>
        <button onClick={save} disabled={saving} className="btn btn-primary">
          {saving ? <span className="spin" /> : <Save size={15} />} Save Changes
        </button>
      </div>
    </div>
  );
}
