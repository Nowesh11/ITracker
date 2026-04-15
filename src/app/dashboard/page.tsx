'use client';
import { useEffect, useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import { api } from '@/lib/api';
import Link from 'next/link';
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { BookOpen, CheckCircle2, Clock, TrendingUp, Target, Award, Building2, GraduationCap, Activity, Calendar, ChevronRight, AlertCircle, Zap } from 'lucide-react';

const COLORS = ['#6366f1', '#10d9a0', '#f59e0b', '#f87171'];

export default function DashboardPage() {
  const { user } = useAuth();
  const [data, setData] = useState<any>(null);
  const [weeks, setWeeks] = useState<any[]>([]);
  const [tab, setTab] = useState<'overview' | 'supervisor'>('overview');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([api.weeks.analytics(), api.weeks.getAll()])
      .then(([a, w]) => { setData(a); setWeeks(w.weeks || []); })
      .finally(() => setLoading(false));
  }, []);

  const ov = data?.overview;
  const recent = [...weeks].sort((a, b) => b.weekNum - a.weekNum).slice(0, 6);
  const lb1 = weeks.filter(w => w.weekNum <= 8 && w.isComplete).length;
  const lb2 = weeks.filter(w => w.weekNum >= 9 && w.weekNum <= 16 && w.isComplete).length;
  const lb3 = weeks.filter(w => w.weekNum >= 17 && w.isComplete).length;

  const statusData = [
    { name: 'Complete', value: ov?.completedWeeks || 0 },
    { name: 'In Progress', value: (ov?.totalWeeks || 0) - (ov?.completedWeeks || 0) },
    { name: 'Not Started', value: 24 - (ov?.totalWeeks || 0) },
  ].filter(d => d.value > 0);

  const fmtDate = (d?: string) => d ? new Date(d).toLocaleDateString('en-MY', { day: 'numeric', month: 'short', year: 'numeric' }) : '—';

  if (loading) return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      {[80, 140, 200].map(h => <div key={h} className="shimmer" style={{ height: h }} />)}
    </div>
  );

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
        <div>
          <h1 style={{ fontWeight: 800, fontSize: 26, marginBottom: 4 }}>
            Welcome back, {user?.name?.split(' ')[0]} 👋
          </h1>
          <p style={{ color: 'var(--t3)', fontSize: 13.5 }}>{user?.company} · {user?.semester} · {user?.session}</p>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <Link href="/dashboard/logbook?lb=1" className="btn btn-primary btn-sm"><Zap size={14} /> Log Week</Link>
          <Link href="/dashboard/analytics" className="btn btn-secondary btn-sm"><TrendingUp size={14} /> Analytics</Link>
        </div>
      </div>

      {/* Tabs */}
      <div style={{ display: 'flex', gap: 4, background: 'var(--bg2)', borderRadius: 9, padding: 4, border: '1px solid var(--border)', width: 'fit-content' }}>
        {[{ id: 'overview', label: '📊 Overview' }, { id: 'supervisor', label: '🎓 Supervisor View' }].map(t => (
          <button key={t.id} onClick={() => setTab(t.id as any)}
            style={{ padding: '7px 18px', borderRadius: 7, border: 'none', cursor: 'pointer', fontFamily: 'inherit', fontSize: 13.5, fontWeight: 500, transition: 'all 0.2s', background: tab === t.id ? 'var(--accent)' : 'transparent', color: tab === t.id ? '#fff' : 'var(--t2)' }}>
            {t.label}
          </button>
        ))}
      </div>

      {tab === 'overview' ? (
        <OverviewTab ov={ov} data={data} weeks={weeks} recent={recent} lb1={lb1} lb2={lb2} lb3={lb3} statusData={statusData} />
      ) : (
        <SupervisorTab user={user} ov={ov} weeks={weeks} lb1={lb1} lb2={lb2} lb3={lb3} recent={recent} data={data} fmtDate={fmtDate} />
      )}
    </div>
  );
}

function OverviewTab({ ov, data, weeks, recent, lb1, lb2, lb3, statusData }: any) {
  const lbPct = Math.round(((ov?.completedWeeks || 0) / 24) * 100);
  const timePct = ov?.timeProgress || 0;
  const skillMap: Record<string, number> = {};
  const toolMap: Record<string, number> = {};
  weeks.forEach((w: any) => {
    (w.skillsLearned || []).forEach((s: string) => { skillMap[s] = (skillMap[s] || 0) + 1; });
    (w.toolsUsed || []).forEach((t: string) => { toolMap[t] = (toolMap[t] || 0) + 1; });
  });
  const topSkills = Object.entries(skillMap).sort((a, b) => b[1] - a[1]).slice(0, 10);
  const topTools = Object.entries(toolMap).sort((a, b) => b[1] - a[1]).slice(0, 8);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
      {/* Progress banners */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
        {[
          { label: 'Logbook Progress', pct: lbPct, sub: `${ov?.completedWeeks || 0} / 24 weeks complete`, val: `${lbPct}%`, valColor: 'var(--accent2)', barColor: 'linear-gradient(90deg, var(--accent), var(--accent2))', border: 'rgba(99,102,241,0.2)' },
          { label: 'Time Elapsed', pct: timePct, sub: `${ov?.daysElapsed || 0} of ${ov?.daysTotal || 168} days`, val: `${timePct}%`, valColor: 'var(--green)', barColor: 'linear-gradient(90deg, var(--green), var(--accent2))', border: 'rgba(16,217,160,0.18)' },
        ].map(b => (
          <div key={b.label} style={{ background: 'var(--bg2)', border: `1px solid ${b.border}`, borderRadius: 12, padding: '20px 22px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 10 }}>
              <div>
                <div style={{ fontSize: 12, color: 'var(--t3)', marginBottom: 2 }}>{b.label}</div>
                <div style={{ fontWeight: 800, fontSize: 28, color: b.valColor }}>{b.val}</div>
                <div style={{ fontSize: 12, color: 'var(--t3)' }}>{b.sub}</div>
              </div>
              <div style={{ textAlign: 'right' }}>
                <div style={{ fontSize: 20, fontWeight: 700, color: 'var(--amber)' }}>{ov?.daysRemaining || 0}</div>
                <div style={{ fontSize: 11, color: 'var(--t3)' }}>days left</div>
              </div>
            </div>
            <div className="progress" style={{ height: 8 }}>
              <div className="progress-fill" style={{ width: `${b.pct}%`, background: b.barColor }} />
            </div>
          </div>
        ))}
      </div>

      {/* Stats */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: 12 }}>
        {[
          { label: 'Weeks Logged', value: ov?.totalWeeks || 0, sub: 'of 24', icon: BookOpen, color: 'var(--accent2)', bg: 'var(--glow)' },
          { label: 'Tasks Done', value: ov?.totalTasks || 0, sub: 'all weeks', icon: CheckCircle2, color: 'var(--green)', bg: 'var(--green2)' },
          { label: 'Avg Score', value: `${ov?.avgProductivity || 0}%`, sub: 'productivity', icon: TrendingUp, color: 'var(--amber)', bg: 'var(--amber2)' },
          { label: 'Days Left', value: ov?.daysRemaining || 0, sub: 'remaining', icon: Clock, color: 'var(--blue)', bg: 'var(--blue2)' },
          { label: 'Skills', value: topSkills.length, sub: 'learned', icon: Activity, color: '#f472b6', bg: 'rgba(244,114,182,0.12)' },
        ].map(s => (
          <div key={s.label} className="stat-card">
            <div style={{ width: 34, height: 34, borderRadius: 9, background: s.bg, display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 10 }}>
              <s.icon size={17} style={{ color: s.color }} />
            </div>
            <div style={{ fontSize: 22, fontWeight: 800, color: s.color }}>{s.value}</div>
            <div style={{ fontSize: 13, fontWeight: 600, marginTop: 2 }}>{s.label}</div>
            <div style={{ fontSize: 11.5, color: 'var(--t3)' }}>{s.sub}</div>
          </div>
        ))}
      </div>

      {/* Chart + Donut */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 260px', gap: 16 }}>
        <div className="card" style={{ padding: '20px 22px' }}>
          <div style={{ fontWeight: 700, fontSize: 14, marginBottom: 4 }}>Productivity Trend</div>
          <div style={{ fontSize: 12, color: 'var(--t3)', marginBottom: 14 }}>Week-by-week performance</div>
          {data?.weeklyProductivity?.length > 0 ? (
            <ResponsiveContainer width="100%" height={160}>
              <AreaChart data={data.weeklyProductivity}>
                <defs>
                  <linearGradient id="g1" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#6366f1" stopOpacity={0.35} />
                    <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <XAxis dataKey="week" tick={{ fill: 'var(--t3)', fontSize: 10 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: 'var(--t3)', fontSize: 10 }} axisLine={false} tickLine={false} domain={[0, 100]} />
                <Tooltip contentStyle={{ background: 'var(--bg3)', border: '1px solid var(--border)', borderRadius: 8, fontSize: 12 }} />
                <Area type="monotone" dataKey="score" stroke="#6366f1" strokeWidth={2} fill="url(#g1)" dot={false} />
              </AreaChart>
            </ResponsiveContainer>
          ) : (
            <div style={{ height: 160, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--t3)', fontSize: 13 }}>
              <AlertCircle size={20} style={{ marginRight: 8 }} /> Log weeks to see trend
            </div>
          )}
        </div>
        <div className="card" style={{ padding: '20px 22px' }}>
          <div style={{ fontWeight: 700, fontSize: 14, marginBottom: 4 }}>Week Status</div>
          <div style={{ fontSize: 12, color: 'var(--t3)', marginBottom: 10 }}>All 24 weeks</div>
          <ResponsiveContainer width="100%" height={110}>
            <PieChart><Pie data={statusData} cx="50%" cy="50%" innerRadius={30} outerRadius={48} dataKey="value" paddingAngle={3}>
              {statusData.map((_: any, i: number) => <Cell key={i} fill={COLORS[i]} />)}
            </Pie><Tooltip contentStyle={{ background: 'var(--bg3)', border: '1px solid var(--border)', borderRadius: 8, fontSize: 12 }} /></PieChart>
          </ResponsiveContainer>
          {statusData.map((d: any, i: number) => (
            <div key={d.name} style={{ display: 'flex', alignItems: 'center', gap: 7, fontSize: 12, marginTop: 5 }}>
              <div style={{ width: 8, height: 8, borderRadius: '50%', background: COLORS[i] }} />
              <span style={{ color: 'var(--t2)', flex: 1 }}>{d.name}</span>
              <span style={{ fontWeight: 700 }}>{d.value}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Logbook progress */}
      <div style={{ display: 'grid', gridTemplateColumns: '260px 1fr', gap: 16 }}>
        <div className="card" style={{ padding: '20px 22px' }}>
          <div style={{ fontWeight: 700, fontSize: 14, marginBottom: 16 }}>Logbook Progress</div>
          {[
            { name: 'Log Book 1', complete: lb1, href: '/dashboard/logbook?lb=1', color: 'var(--accent)' },
            { name: 'Log Book 2', complete: lb2, href: '/dashboard/logbook?lb=2', color: 'var(--green)' },
            { name: 'Log Book 3', complete: lb3, href: '/dashboard/logbook?lb=3', color: 'var(--amber)' },
          ].map(lb => (
            <div key={lb.name} style={{ marginBottom: 16 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                <Link href={lb.href} style={{ fontSize: 13, fontWeight: 500, color: 'var(--t1)', textDecoration: 'none' }}>{lb.name}</Link>
                <span style={{ fontSize: 12, color: 'var(--t3)' }}>{lb.complete}/8</span>
              </div>
              <div className="progress"><div className="progress-fill" style={{ width: `${(lb.complete / 8) * 100}%`, background: `linear-gradient(90deg,${lb.color},${lb.color}99)` }} /></div>
            </div>
          ))}
          <div style={{ borderTop: '1px solid var(--border)', paddingTop: 12, display: 'flex', flexDirection: 'column', gap: 3 }}>
            {[{ label: 'Final Report', href: '/dashboard/report' }, { label: 'Plan of Tasks', href: '/dashboard/tasks' }].map(l => (
              <Link key={l.label} href={l.href} className="nav-item" style={{ fontSize: 12.5 }}>
                <span style={{ flex: 1 }}>{l.label}</span><ChevronRight size={12} style={{ color: 'var(--t3)' }} />
              </Link>
            ))}
          </div>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div className="card" style={{ padding: '18px 20px' }}>
            <div style={{ fontWeight: 700, fontSize: 14, marginBottom: 12 }}>Skills Gained</div>
            {topSkills.length === 0 ? <div style={{ color: 'var(--t3)', fontSize: 13 }}>Add skills when logging weeks</div> : (
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 7 }}>
                {topSkills.map(([s, c]) => <span key={s} className="badge badge-accent" style={{ fontSize: 12 }}>{s} ×{c}</span>)}
              </div>
            )}
          </div>
          <div className="card" style={{ padding: '18px 20px' }}>
            <div style={{ fontWeight: 700, fontSize: 14, marginBottom: 12 }}>Tools Used</div>
            {topTools.length === 0 ? <div style={{ color: 'var(--t3)', fontSize: 13 }}>Add tools when logging weeks</div> : (
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 7 }}>
                {topTools.map(([t, c]) => <span key={t} className="badge badge-green" style={{ fontSize: 12 }}>{t} ×{c}</span>)}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Recent entries */}
      <div className="card" style={{ padding: '20px 22px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
          <div style={{ fontWeight: 700, fontSize: 14 }}>Recent Entries</div>
          <Link href="/dashboard/logbook?lb=1" className="btn btn-ghost btn-sm" style={{ fontSize: 12 }}>View all <ChevronRight size={12} /></Link>
        </div>
        {recent.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '28px 0', color: 'var(--t3)' }}>
            <AlertCircle size={28} style={{ margin: '0 auto 10px', opacity: 0.4 }} />
            <p style={{ margin: 0, fontSize: 13 }}>No weeks logged yet — start with Log Book 1!</p>
          </div>
        ) : (
          <div className="tbl-wrap"><table className="tbl">
            <thead><tr><th>Week</th><th>Status</th><th>Work Days</th><th>Tasks</th><th>Score</th></tr></thead>
            <tbody>{recent.map((w: any) => (
              <tr key={w.weekNum}>
                <td><Link href={`/dashboard/logbook?lb=${w.weekNum <= 8 ? 1 : w.weekNum <= 16 ? 2 : 3}&week=${w.weekNum}`} style={{ color: 'var(--accent2)', textDecoration: 'none', fontWeight: 600 }}>Week {w.weekNum}</Link></td>
                <td>{w.isComplete ? <span className="badge badge-green">✓ Done</span> : <span className="badge badge-amber">In Progress</span>}</td>
                <td style={{ color: 'var(--t2)' }}>{w.workingDays}</td>
                <td style={{ color: 'var(--t2)' }}>{w.taskSummaries?.length || 0}</td>
                <td>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
                    <div className="progress" style={{ width: 55, height: 5 }}><div className="progress-fill" style={{ width: `${w.productivityScore || 0}%` }} /></div>
                    <span style={{ fontSize: 12, color: 'var(--t2)' }}>{Math.round(w.productivityScore || 0)}%</span>
                  </div>
                </td>
              </tr>
            ))}</tbody>
          </table></div>
        )}
      </div>
    </div>
  );
}

function SupervisorTab({ user, ov, weeks, lb1, lb2, lb3, recent, data, fmtDate }: any) {
  const topSkills = (data?.topSkills || []).slice(0, 6);
  const topTools = (data?.topTools || []).slice(0, 6);

  const milestones = [
    { label: 'Started Industrial Training', date: fmtDate(user?.trainStart), done: true },
    { label: 'Log Book 1 (Wk 1–8)', date: lb1 >= 8 ? 'Completed' : `${lb1}/8 weeks`, done: lb1 >= 8 },
    { label: 'Log Book 2 (Wk 9–16)', date: lb2 >= 8 ? 'Completed' : `${lb2}/8 weeks`, done: lb2 >= 8 },
    { label: 'Log Book 3 (Wk 17–24)', date: lb3 >= 8 ? 'Completed' : `${lb3}/8 weeks`, done: lb3 >= 8 },
    { label: 'Final Report Submission', date: fmtDate(user?.trainEnd), done: false },
    { label: 'Internship Completion', date: fmtDate(user?.trainEnd), done: (ov?.daysRemaining || 1) === 0 },
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
      <div style={{ background: 'linear-gradient(135deg, rgba(99,102,241,0.1), rgba(16,217,160,0.05))', border: '1px solid rgba(99,102,241,0.2)', borderRadius: 12, padding: '16px 20px', display: 'flex', alignItems: 'center', gap: 14 }}>
        <div style={{ width: 44, height: 44, borderRadius: 12, background: 'var(--glow)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
          <Award size={22} style={{ color: 'var(--accent2)' }} />
        </div>
        <div>
          <div style={{ fontWeight: 700, fontSize: 15, marginBottom: 2 }}>Supervisor Progress Report</div>
          <div style={{ fontSize: 13, color: 'var(--t3)' }}>Complete internship snapshot ready to present to faculty or industry supervisors</div>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
        <div className="card" style={{ padding: '20px 22px' }}>
          <div style={{ fontWeight: 700, fontSize: 13, color: 'var(--accent2)', marginBottom: 14, display: 'flex', alignItems: 'center', gap: 6 }}><GraduationCap size={14} />Student Information</div>
          {[['Full Name', user?.name], ['Matric No.', user?.matric], ['Degree', user?.degree], ['Specialisation', user?.specialisation], ['Semester', user?.semester], ['Session', user?.session], ['Faculty Supervisor', user?.facultySupervisor]].map(([l, v]) => (
            <div key={l} style={{ display: 'flex', justifyContent: 'space-between', padding: '6px 0', borderBottom: '1px solid var(--border)', fontSize: 13 }}>
              <span style={{ color: 'var(--t3)' }}>{l}</span>
              <span style={{ fontWeight: 500, maxWidth: '58%', textAlign: 'right' }}>{v || '—'}</span>
            </div>
          ))}
        </div>
        <div className="card" style={{ padding: '20px 22px' }}>
          <div style={{ fontWeight: 700, fontSize: 13, color: 'var(--green)', marginBottom: 14, display: 'flex', alignItems: 'center', gap: 6 }}><Building2 size={14} />Internship Information</div>
          {[['Company', user?.company], ['Supervisor', user?.supervisorName], ['Designation', user?.supervisorDesignation], ['Department', user?.supervisorDept], ['Start Date', fmtDate(user?.trainStart)], ['End Date', fmtDate(user?.trainEnd)], ['Duration', `${ov?.daysTotal || 168} days`]].map(([l, v]) => (
            <div key={l} style={{ display: 'flex', justifyContent: 'space-between', padding: '6px 0', borderBottom: '1px solid var(--border)', fontSize: 13 }}>
              <span style={{ color: 'var(--t3)' }}>{l}</span>
              <span style={{ fontWeight: 500, maxWidth: '58%', textAlign: 'right' }}>{v || '—'}</span>
            </div>
          ))}
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: 12 }}>
        {[
          { label: 'Logbook Progress', value: `${Math.round(((ov?.completedWeeks || 0) / 24) * 100)}%`, sub: `${ov?.completedWeeks || 0}/24 weeks`, icon: Target, color: 'var(--accent2)' },
          { label: 'Time Elapsed', value: `${ov?.timeProgress || 0}%`, sub: `${ov?.daysElapsed || 0} days`, icon: Calendar, color: 'var(--blue)' },
          { label: 'Days Remaining', value: ov?.daysRemaining || 0, sub: 'until end', icon: Clock, color: 'var(--amber)' },
          { label: 'Avg Productivity', value: `${ov?.avgProductivity || 0}%`, sub: 'performance', icon: TrendingUp, color: 'var(--green)' },
          { label: 'Tasks Completed', value: ov?.totalTasks || 0, sub: 'all weeks', icon: CheckCircle2, color: '#f472b6' },
        ].map(s => (
          <div key={s.label} className="card" style={{ padding: '16px 18px', textAlign: 'center' }}>
            <s.icon size={18} style={{ color: s.color, margin: '0 auto 8px' }} />
            <div style={{ fontWeight: 800, fontSize: 20, color: s.color }}>{s.value}</div>
            <div style={{ fontSize: 12.5, fontWeight: 600 }}>{s.label}</div>
            <div style={{ fontSize: 11, color: 'var(--t3)' }}>{s.sub}</div>
          </div>
        ))}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
        <div className="card" style={{ padding: '20px 22px' }}>
          <div style={{ fontWeight: 700, fontSize: 14, marginBottom: 16 }}>📍 Milestones</div>
          {milestones.map((m, i) => (
            <div key={i} style={{ display: 'flex', gap: 12, marginBottom: 14, alignItems: 'flex-start' }}>
              <div style={{ width: 22, height: 22, borderRadius: '50%', flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 11, fontWeight: 700, background: m.done ? 'var(--green)' : 'var(--bg4)', border: `2px solid ${m.done ? 'var(--green)' : 'var(--border2)'}`, color: m.done ? '#000' : 'var(--t3)', marginTop: 2 }}>
                {m.done ? '✓' : i + 1}
              </div>
              <div>
                <div style={{ fontSize: 13, fontWeight: 500, color: m.done ? 'var(--t1)' : 'var(--t3)' }}>{m.label}</div>
                <div style={{ fontSize: 11.5, color: m.done ? 'var(--green)' : 'var(--t4)' }}>{m.date}</div>
              </div>
            </div>
          ))}
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div className="card" style={{ padding: '18px 20px' }}>
            <div style={{ fontWeight: 700, fontSize: 13, marginBottom: 12 }}>🛠 Skills & Tools</div>
            {topSkills.length > 0 && <><div style={{ fontSize: 11, color: 'var(--t3)', marginBottom: 7 }}>Skills</div><div style={{ display: 'flex', flexWrap: 'wrap', gap: 5, marginBottom: 10 }}>{topSkills.map((s: string) => <span key={s} className="badge badge-accent" style={{ fontSize: 11 }}>{s}</span>)}</div></>}
            {topTools.length > 0 && <><div style={{ fontSize: 11, color: 'var(--t3)', marginBottom: 7 }}>Tools</div><div style={{ display: 'flex', flexWrap: 'wrap', gap: 5 }}>{topTools.map((t: string) => <span key={t} className="badge badge-green" style={{ fontSize: 11 }}>{t}</span>)}</div></>}
            {!topSkills.length && !topTools.length && <div style={{ color: 'var(--t3)', fontSize: 13 }}>Add skills and tools when logging weeks</div>}
          </div>
          <div className="card" style={{ padding: '18px 20px' }}>
            <div style={{ fontWeight: 700, fontSize: 13, marginBottom: 12 }}>📚 Logbook Status</div>
            {[['Log Book 1', 'Wk 1–8', lb1], ['Log Book 2', 'Wk 9–16', lb2], ['Log Book 3', 'Wk 17–24', lb3]].map(([n, r, c]) => (
              <div key={String(n)} style={{ marginBottom: 12 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 5 }}>
                  <span style={{ fontSize: 13, fontWeight: 600 }}>{n} <span style={{ fontSize: 11, color: 'var(--t3)', fontWeight: 400 }}>({r})</span></span>
                  <span className={`badge ${Number(c) >= 8 ? 'badge-green' : Number(c) > 0 ? 'badge-amber' : ''}`} style={{ fontSize: 11, background: Number(c) === 0 ? 'var(--bg4)' : undefined, color: Number(c) === 0 ? 'var(--t3)' : undefined }}>{Number(c) >= 8 ? 'Done' : Number(c) > 0 ? `${c}/8` : 'Pending'}</span>
                </div>
                <div className="progress" style={{ height: 6 }}><div className="progress-fill" style={{ width: `${(Number(c) / 8) * 100}%` }} /></div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="card" style={{ padding: '20px 22px' }}>
        <div style={{ fontWeight: 700, fontSize: 14, marginBottom: 14 }}>🎓 Common Supervisor Questions — Prepared Answers</div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
          {[
            { q: 'What have you been working on?', a: recent.slice(0, 2).map((w: any) => `Week ${w.weekNum}: ${w.taskSummaries?.length || 0} tasks`).join(' · ') || 'Not yet logged' },
            { q: 'What technical skills have you gained?', a: topSkills.join(', ') || 'Add skills in your weekly entries' },
            { q: 'What tools/technologies do you use?', a: topTools.join(', ') || 'Add tools in your weekly entries' },
            { q: 'How much of your internship is complete?', a: `${Math.round(((ov?.completedWeeks || 0) / 24) * 100)}% logbook — ${ov?.completedWeeks || 0}/24 weeks done. ${ov?.daysRemaining || 0} days remaining.` },
            { q: 'How is your attendance?', a: `${data?.leaveSummary?.work || 0} working days logged. Leave: ${(data?.leaveSummary?.leave || 0) + (data?.leaveSummary?.medical || 0) + (data?.leaveSummary?.holiday || 0)} days.` },
            { q: 'How does this relate to your degree?', a: 'Detailed in the "Course Relations" section of the Final Report (accessible from sidebar).' },
          ].map(item => (
            <div key={item.q} style={{ padding: '12px 14px', borderRadius: 9, background: 'var(--bg3)', border: '1px solid var(--border)' }}>
              <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--accent2)', marginBottom: 5 }}>Q: {item.q}</div>
              <div style={{ fontSize: 12, color: 'var(--t2)', lineHeight: 1.55 }}>A: {item.a}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
