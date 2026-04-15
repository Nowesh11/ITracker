'use client';
import { useEffect, useState } from 'react';
import { api } from '@/lib/api';
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, BarChart, Bar, PieChart, Pie, Cell, Legend } from 'recharts';

const COLORS = ['#6366f1', '#10d9a0', '#f59e0b', '#f87171', '#38bdf8', '#f472b6'];

export default function AnalyticsPage() {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.weeks.analytics().then(setData).finally(() => setLoading(false));
  }, []);

  if (loading) return <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>{[200, 200, 200].map((h, i) => <div key={i} className="shimmer" style={{ height: h }} />)}</div>;
  if (!data) return <div style={{ color: 'var(--t3)', padding: 40 }}>No data yet. Start logging weeks!</div>;

  const ov = data.overview;
  const leaveData = [
    { name: 'Working Days', value: data.leaveSummary?.work || 0 },
    { name: 'Annual Leave', value: data.leaveSummary?.leave || 0 },
    { name: 'Public Holiday', value: data.leaveSummary?.holiday || 0 },
    { name: 'Medical Leave', value: data.leaveSummary?.medical || 0 },
  ].filter(d => d.value > 0);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
      <div>
        <h1 style={{ fontWeight: 800, fontSize: 24, marginBottom: 4 }}>Analytics</h1>
        <p style={{ color: 'var(--t3)', fontSize: 13.5 }}>Your internship performance overview</p>
      </div>

      {/* KPI row */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: 12 }}>
        {[
          { label: 'Weeks Logged', value: ov?.totalWeeks || 0, color: 'var(--accent2)' },
          { label: 'Completed', value: ov?.completedWeeks || 0, color: 'var(--green)' },
          { label: 'Avg Score', value: `${ov?.avgProductivity || 0}%`, color: 'var(--amber)' },
          { label: 'Tasks Done', value: ov?.totalTasks || 0, color: '#f472b6' },
          { label: 'Days Left', value: ov?.daysRemaining || 0, color: 'var(--blue)' },
        ].map(k => (
          <div key={k.label} className="stat-card" style={{ textAlign: 'center' }}>
            <div style={{ fontSize: 24, fontWeight: 800, color: k.color }}>{k.value}</div>
            <div style={{ fontSize: 12.5, color: 'var(--t2)', marginTop: 4 }}>{k.label}</div>
          </div>
        ))}
      </div>

      {/* Productivity trend */}
      <div className="card" style={{ padding: '22px 24px' }}>
        <div style={{ fontWeight: 700, fontSize: 14, marginBottom: 4 }}>Productivity Trend</div>
        <div style={{ fontSize: 12, color: 'var(--t3)', marginBottom: 16 }}>Week-by-week score (max 100)</div>
        {data.weeklyProductivity?.length > 0 ? (
          <ResponsiveContainer width="100%" height={200}>
            <AreaChart data={data.weeklyProductivity}>
              <defs>
                <linearGradient id="grad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#6366f1" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                </linearGradient>
              </defs>
              <XAxis dataKey="week" tick={{ fill: 'var(--t3)', fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: 'var(--t3)', fontSize: 11 }} axisLine={false} tickLine={false} domain={[0, 100]} />
              <Tooltip contentStyle={{ background: 'var(--bg3)', border: '1px solid var(--border)', borderRadius: 8, fontSize: 12 }} />
              <Area type="monotone" dataKey="score" stroke="#6366f1" strokeWidth={2.5} fill="url(#grad)" dot={{ fill: '#6366f1', r: 4 }} />
            </AreaChart>
          </ResponsiveContainer>
        ) : <div style={{ height: 200, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--t3)' }}>No data yet</div>}
      </div>

      {/* Logbook progress + Leave breakdown */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
        <div className="card" style={{ padding: '22px 24px' }}>
          <div style={{ fontWeight: 700, fontSize: 14, marginBottom: 4 }}>Logbook Completion</div>
          <div style={{ fontSize: 12, color: 'var(--t3)', marginBottom: 16 }}>Weeks completed per logbook</div>
          {data.logbookProgress?.length > 0 ? (
            <ResponsiveContainer width="100%" height={180}>
              <BarChart data={data.logbookProgress} barSize={40}>
                <XAxis dataKey="name" tick={{ fill: 'var(--t3)', fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: 'var(--t3)', fontSize: 11 }} axisLine={false} tickLine={false} domain={[0, 8]} />
                <Tooltip contentStyle={{ background: 'var(--bg3)', border: '1px solid var(--border)', borderRadius: 8, fontSize: 12 }} />
                <Bar dataKey="complete" fill="#6366f1" radius={[6, 6, 0, 0]} name="Completed" />
                <Bar dataKey="total" fill="var(--bg5)" radius={[6, 6, 0, 0]} name="Total" />
              </BarChart>
            </ResponsiveContainer>
          ) : <div style={{ height: 180, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--t3)' }}>No data yet</div>}
          <div style={{ marginTop: 10 }}>
            {(data.logbookProgress || []).map((lb: any) => (
              <div key={lb.name} style={{ marginBottom: 10 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 5 }}>
                  <span style={{ fontSize: 13 }}>{lb.name}</span>
                  <span style={{ fontSize: 12, color: 'var(--t3)' }}>{lb.complete}/{lb.total}</span>
                </div>
                <div className="progress" style={{ height: 6 }}>
                  <div className="progress-fill" style={{ width: `${(lb.complete / lb.total) * 100}%` }} />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="card" style={{ padding: '22px 24px' }}>
          <div style={{ fontWeight: 700, fontSize: 14, marginBottom: 4 }}>Attendance Breakdown</div>
          <div style={{ fontSize: 12, color: 'var(--t3)', marginBottom: 16 }}>Days by status</div>
          {leaveData.length > 0 ? (
            <>
              <ResponsiveContainer width="100%" height={180}>
                <PieChart>
                  <Pie data={leaveData} cx="50%" cy="50%" outerRadius={75} dataKey="value" label={({ name, value }) => `${value}`}>
                    {leaveData.map((_, i) => <Cell key={i} fill={COLORS[i]} />)}
                  </Pie>
                  <Tooltip contentStyle={{ background: 'var(--bg3)', border: '1px solid var(--border)', borderRadius: 8, fontSize: 12 }} />
                </PieChart>
              </ResponsiveContainer>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, marginTop: 10 }}>
                {leaveData.map((d, i) => (
                  <div key={d.name} style={{ display: 'flex', alignItems: 'center', gap: 7, fontSize: 12 }}>
                    <div style={{ width: 10, height: 10, borderRadius: '50%', background: COLORS[i], flexShrink: 0 }} />
                    <span style={{ color: 'var(--t2)' }}>{d.name}</span>
                    <span style={{ fontWeight: 700, marginLeft: 'auto' }}>{d.value}</span>
                  </div>
                ))}
              </div>
            </>
          ) : <div style={{ height: 180, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--t3)' }}>No leave data yet</div>}
        </div>
      </div>

      {/* Top skills and tools */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
        {[
          { title: 'Top Skills Learned', items: data.topSkills || [], colorClass: 'badge-accent' },
          { title: 'Top Tools Used', items: data.topTools || [], colorClass: 'badge-green' },
        ].map(section => (
          <div key={section.title} className="card" style={{ padding: '20px 22px' }}>
            <div style={{ fontWeight: 700, fontSize: 14, marginBottom: 14 }}>{section.title}</div>
            {section.items.length === 0 ? (
              <div style={{ color: 'var(--t3)', fontSize: 13 }}>Add {section.title.toLowerCase()} when logging weeks</div>
            ) : (
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                {section.items.map((item: string) => <span key={item} className={`badge ${section.colorClass}`} style={{ fontSize: 12.5 }}>{item}</span>)}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
