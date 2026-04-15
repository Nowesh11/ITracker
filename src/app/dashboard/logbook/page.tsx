'use client';
import { useEffect, useState, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { api } from '@/lib/api';
import { generateDayActivity, generateTaskSummary, generateFullWeek } from '@/lib/gemini';
import { buildLogbookHTML } from '@/lib/pdfExport';
import type { WeekData, DayEntry, TaskSummary } from '@/types';
import { Sparkles, Save, Download, Plus, Trash2, CheckCircle2, ChevronDown, ChevronUp, AlertTriangle, Zap } from 'lucide-react';

const LB_CONFIG = { 1: { start: 1, end: 8 }, 2: { start: 9, end: 16 }, 3: { start: 17, end: 24 } };

function blankDay(dayNum: number): DayEntry {
  return { dayNum, date: '', status: 'work', briefNotes: '', generatedActivity: '', aiGenerated: false };
}
function blankTask(taskNo: number): TaskSummary {
  return { taskNo, taskAssigned: '', problemsAndSolutions: '', lessonsLearnt: '', supervisorComments: '', mark: '', aiGenerated: false };
}
function getDefaultWeek(weekNum: number): WeekData {
  const lb = weekNum <= 8 ? 1 : weekNum <= 16 ? 2 : 3;
  return { weekNum, logbookNum: lb, days: Array.from({ length: 5 }, (_, i) => blankDay(i + 1)), taskSummaries: [blankTask(1), blankTask(2)], supervisorOverallComment: '', overallMark: '', isComplete: false, weekBrief: '', skillsLearned: [], toolsUsed: [], workingDays: 0, productivityScore: 0 };
}

function LogbookInner() {
  const { user } = useAuth();
  const params = useSearchParams();
  const lb = (Number(params.get('lb') || '1') as 1 | 2 | 3);
  const { start, end } = LB_CONFIG[lb] || LB_CONFIG[1];
  const [activeWeek, setActiveWeek] = useState(start);
  const [weeks, setWeeks] = useState<Record<number, WeekData>>({});
  const [saving, setSaving] = useState(false);
  const [aiLoading, setAiLoading] = useState<string | null>(null);
  const [pdfLoading, setPdfLoading] = useState(false);
  const [msg, setMsg] = useState<{ text: string; type: 'ok' | 'err' } | null>(null);
  const [expandedDays, setExpandedDays] = useState<Set<number>>(new Set());

  const showMsg = (text: string, type: 'ok' | 'err' = 'ok') => {
    setMsg({ text, type }); setTimeout(() => setMsg(null), 3500);
  };

  useEffect(() => {
    const wn = Number(params.get('week'));
    if (wn >= start && wn <= end) setActiveWeek(wn);
  }, [params, start, end]);

  useEffect(() => {
    Promise.all(Array.from({ length: end - start + 1 }, (_, i) => api.weeks.get(start + i)))
      .then(results => {
        const map: Record<number, WeekData> = {};
        results.forEach(({ week }, i) => { map[start + i] = week || getDefaultWeek(start + i); });
        setWeeks(map);
      });
  }, [lb, start, end]);

  const cur = weeks[activeWeek] || getDefaultWeek(activeWeek);
  const upd = (w: WeekData) => setWeeks(p => ({ ...p, [activeWeek]: w }));
  const updDay = (i: number, patch: Partial<DayEntry>) => {
    const days = [...cur.days]; days[i] = { ...days[i], ...patch }; upd({ ...cur, days });
  };
  const updTask = (i: number, patch: Partial<TaskSummary>) => {
    const t = [...cur.taskSummaries]; t[i] = { ...t[i], ...patch }; upd({ ...cur, taskSummaries: t });
  };

  const save = async (complete = false) => {
    setSaving(true);
    try {
      const toSave = { ...cur, isComplete: complete || cur.isComplete };
      await api.weeks.save(activeWeek, toSave);
      upd(toSave);
      showMsg(complete ? '✅ Week marked complete!' : '✅ Saved!');
    } catch (e: any) { showMsg(e.message, 'err'); }
    finally { setSaving(false); }
  };

  // AI: generate single day
  const aiDay = async (idx: number) => {
    if (!user?.geminiApiKey) { showMsg('Add Gemini API key in Settings', 'err'); return; }
    const d = cur.days[idx];
    if (!d.briefNotes.trim()) { showMsg('Enter brief notes first', 'err'); return; }
    setAiLoading(`day-${idx}`);
    try {
      const gen = await generateDayActivity(user.geminiApiKey, user as any, activeWeek, d.dayNum, d.date, d.briefNotes);
      updDay(idx, { generatedActivity: gen, aiGenerated: true });
      setExpandedDays(s => new Set([...s, idx]));
      showMsg('✨ AI generated!');
    } catch (e: any) { showMsg(e.message, 'err'); }
    finally { setAiLoading(null); }
  };

  // AI: generate entire week from brief
  const aiWeek = async () => {
    if (!user?.geminiApiKey) { showMsg('Add Gemini API key in Settings', 'err'); return; }
    if (!cur.weekBrief.trim()) { showMsg('Enter a weekly overview brief first', 'err'); return; }
    setAiLoading('week');
    try {
      const dates = cur.days.filter(d => d.status === 'work').map(d => d.date);
      const entries = await generateFullWeek(user.geminiApiKey, user as any, activeWeek, dates, cur.weekBrief);
      const days = [...cur.days];
      let ei = 0;
      days.forEach((d, i) => {
        if (d.status === 'work' && entries[ei]) {
          days[i] = { ...d, generatedActivity: entries[ei++], aiGenerated: true };
        }
      });
      upd({ ...cur, days });
      setExpandedDays(new Set(days.map((_, i) => i)));
      showMsg('✨ Full week generated!');
    } catch (e: any) { showMsg(e.message, 'err'); }
    finally { setAiLoading(null); }
  };

  // AI: generate task summary
  const aiTask = async (idx: number) => {
    if (!user?.geminiApiKey) { showMsg('Add Gemini API key in Settings', 'err'); return; }
    const t = cur.taskSummaries[idx];
    if (!t.taskAssigned.trim()) { showMsg('Enter task description first', 'err'); return; }
    setAiLoading(`task-${idx}`);
    try {
      const gen = await generateTaskSummary(user.geminiApiKey, user as any, activeWeek, t.taskAssigned, t.problemsAndSolutions, t.lessonsLearnt);
      updTask(idx, { taskAssigned: gen.task, problemsAndSolutions: gen.problems, lessonsLearnt: gen.lessons, aiGenerated: true });
      showMsg('✨ Task expanded!');
    } catch (e: any) { showMsg(e.message, 'err'); }
    finally { setAiLoading(null); }
  };

  const printPdf = () => {
    if (!user) return;
    setPdfLoading(true);
    const allWeeks = Object.values(weeks).filter(w => w.weekNum >= start && w.weekNum <= end).sort((a, b) => a.weekNum - b.weekNum);
    if (allWeeks.length === 0) { showMsg('No data to export', 'err'); setPdfLoading(false); return; }
    const html = buildLogbookHTML(user as any, allWeeks, lb, start, end);
    const win = window.open('', '_blank');
    if (!win) { showMsg('Allow popups to export PDF', 'err'); setPdfLoading(false); return; }
    win.document.write(html);
    win.document.close();
    setTimeout(() => { win.print(); setPdfLoading(false); }, 800);
  };

  const totalWks = end - start + 1;
  const doneCount = Object.values(weeks).filter(w => w.weekNum >= start && w.weekNum <= end && w.isComplete).length;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', flexWrap: 'wrap', gap: 14 }}>
        <div>
          <h1 style={{ fontWeight: 800, fontSize: 24, marginBottom: 6 }}>
            Log Book {lb} <span style={{ color: 'var(--t3)', fontSize: 15, fontWeight: 400 }}>Week {start}–{end}</span>
          </h1>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div className="progress" style={{ width: 130, height: 7 }}>
              <div className="progress-fill" style={{ width: `${(doneCount / totalWks) * 100}%` }} />
            </div>
            <span style={{ fontSize: 12.5, color: 'var(--t3)' }}>{doneCount}/{totalWks} weeks complete</span>
          </div>
        </div>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <button onClick={aiWeek} disabled={!!aiLoading} className="btn btn-secondary btn-sm">
            {aiLoading === 'week' ? <span className="spin" /> : <Zap size={14} />} AI Generate Week
          </button>
          <button onClick={() => save(false)} disabled={saving} className="btn btn-secondary btn-sm">
            {saving ? <span className="spin" /> : <Save size={14} />} Save
          </button>
          <button onClick={() => save(true)} disabled={saving} className="btn btn-success btn-sm">
            <CheckCircle2 size={14} /> Mark Complete
          </button>
          <button onClick={printPdf} disabled={pdfLoading} className="btn btn-primary btn-sm">
            {pdfLoading ? <span className="spin" /> : <Download size={14} />} Export PDF
          </button>
        </div>
      </div>

      {msg && <div style={{ padding: '10px 16px', borderRadius: 8, fontSize: 13.5, background: msg.type === 'ok' ? 'var(--green2)' : 'var(--red2)', color: msg.type === 'ok' ? 'var(--green)' : 'var(--red)', border: `1px solid ${msg.type === 'ok' ? 'rgba(16,217,160,0.25)' : 'rgba(248,113,113,0.25)'}` }}>{msg.text}</div>}

      {!user?.geminiApiKey && (
        <div style={{ padding: '12px 16px', borderRadius: 10, background: 'var(--amber2)', border: '1px solid rgba(245,158,11,0.25)', display: 'flex', gap: 10, alignItems: 'center' }}>
          <AlertTriangle size={15} style={{ color: 'var(--amber)', flexShrink: 0 }} />
          <span style={{ fontSize: 13, color: 'var(--amber)' }}>No Gemini API key — go to <strong>Settings</strong> to add your free key from aistudio.google.com</span>
        </div>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: '170px 1fr', gap: 18, alignItems: 'start' }}>
        {/* Week selector */}
        <div className="card" style={{ padding: 10, position: 'sticky', top: 20 }}>
          <div style={{ fontSize: 10, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', color: 'var(--t4)', marginBottom: 8, paddingLeft: 4 }}>Weeks</div>
          {Array.from({ length: totalWks }, (_, i) => {
            const wn = start + i;
            const w = weeks[wn];
            const done = w?.isComplete;
            return (
              <button key={wn} onClick={() => setActiveWeek(wn)}
                style={{ width: '100%', padding: '8px 10px', borderRadius: 7, marginBottom: 2, border: 'none', cursor: 'pointer', textAlign: 'left', fontSize: 13, fontFamily: 'inherit', display: 'flex', alignItems: 'center', gap: 8, transition: 'all 0.15s',
                  background: activeWeek === wn ? 'var(--glow)' : 'transparent',
                  color: activeWeek === wn ? 'var(--accent2)' : done ? 'var(--t2)' : 'var(--t3)',
                  fontWeight: activeWeek === wn ? 600 : 400 }}>
                {done ? <CheckCircle2 size={13} style={{ color: 'var(--green)', flexShrink: 0 }} /> : <div style={{ width: 13, height: 13, borderRadius: '50%', border: '1.5px solid var(--border2)', flexShrink: 0 }} />}
                Week {wn}
              </button>
            );
          })}
        </div>

        {/* Editor */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div style={{ fontWeight: 700, fontSize: 17, display: 'flex', alignItems: 'center', gap: 10 }}>
            Week {activeWeek}
            {cur.isComplete && <span className="badge badge-green">✓ Complete</span>}
          </div>

          {/* Week brief for AI */}
          <div className="card" style={{ padding: '18px 20px', border: '1px solid rgba(99,102,241,0.2)', background: 'rgba(99,102,241,0.04)' }}>
            <div style={{ fontWeight: 700, fontSize: 14, marginBottom: 4, color: 'var(--accent2)' }}>⚡ Quick AI Generation</div>
            <div style={{ fontSize: 12, color: 'var(--t3)', marginBottom: 10 }}>Describe what you did this week in a few words — AI will generate all 5 days of the logbook</div>
            <textarea className="inp" rows={2} placeholder="e.g. Worked on SelenOSS frontend in React, fixed CORS issues, did Postman API testing, attended weekly standup..." value={cur.weekBrief} onChange={e => upd({ ...cur, weekBrief: e.target.value })} style={{ marginBottom: 10 }} />
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              {/* Skills + Tools (TAG SYSTEM FIXED) */}
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              
              {/* SKILLS */}
              <div style={{ flex: 1, minWidth: 200 }}>
                <label className="inp-label">Skills Learned</label>

                {/* TAGS */}
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 8 }}>
                  {(cur.skillsLearned || []).map((tag, i) => (
                    <div
                      key={i}
                      style={{
                        padding: '5px 10px',
                        background: 'rgba(99,102,241,0.15)',
                        border: '1px solid rgba(99,102,241,0.3)',
                        borderRadius: 20,
                        fontSize: 12,
                        display: 'flex',
                        alignItems: 'center',
                        gap: 6
                      }}
                    >
                      {tag}
                      <span
                        onClick={() => {
                          const updated = (cur.skillsLearned || []).filter((_, idx) => idx !== i);
                          upd({ ...cur, skillsLearned: updated });
                        }}
                        style={{ cursor: 'pointer', fontWeight: 700 }}
                      >
                        ×
                      </span>
                    </div>
                  ))}
                </div>

                {/* INPUT */}
                <input
                  className="inp"
                  placeholder="Type skill and press Enter"
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      const value = e.currentTarget.value.trim();
                      if (!value) return;

                      const updated = [...(cur.skillsLearned || []), value];
                      upd({ ...cur, skillsLearned: updated });

                      e.currentTarget.value = '';
                    }
                  }}
                />
              </div>

              {/* TOOLS */}
              <div style={{ flex: 1, minWidth: 200 }}>
                <label className="inp-label">Tools Used</label>

                {/* TAGS */}
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 8 }}>
                  {(cur.toolsUsed || []).map((tag, i) => (
                    <div
                      key={i}
                      style={{
                        padding: '5px 10px',
                        background: 'rgba(34,197,94,0.15)',
                        border: '1px solid rgba(34,197,94,0.3)',
                        borderRadius: 20,
                        fontSize: 12,
                        display: 'flex',
                        alignItems: 'center',
                        gap: 6
                      }}
                    >
                      {tag}
                      <span
                        onClick={() => {
                          const updated = (cur.toolsUsed || []).filter((_, idx) => idx !== i);
                          upd({ ...cur, toolsUsed: updated });
                        }}
                        style={{ cursor: 'pointer', fontWeight: 700 }}
                      >
                        ×
                      </span>
                    </div>
                  ))}
                </div>

                {/* INPUT */}
                <input
                  className="inp"
                  placeholder="Type tool and press Enter"
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      const value = e.currentTarget.value.trim();
                      if (!value) return;

                      const updated = [...(cur.toolsUsed || []), value];
                      upd({ ...cur, toolsUsed: updated });

                      e.currentTarget.value = '';
                    }
                  }}
                />
              </div>

            </div>
            </div>
            <button onClick={aiWeek} disabled={!!aiLoading || !cur.weekBrief.trim()} className="btn btn-primary btn-sm" style={{ marginTop: 12 }}>
              {aiLoading === 'week' ? <span className="spin" /> : <Sparkles size={13} />}
              Generate Full Week Logbook
            </button>
          </div>

          {/* Daily log */}
          <div className="card" style={{ padding: '20px 22px' }}>
            <div style={{ fontWeight: 700, fontSize: 14, marginBottom: 16 }}>📅 Daily Log</div>
            {cur.days.map((day, idx) => (
              <div key={idx} style={{ borderBottom: idx < cur.days.length - 1 ? '1px solid var(--border)' : 'none', paddingBottom: 16, marginBottom: 16 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8, flexWrap: 'wrap' }}>
                  <span style={{ fontWeight: 600, fontSize: 13, color: 'var(--t2)', minWidth: 44 }}>Day {day.dayNum}</span>
                  <input className="inp" type="date" value={day.date ? day.date.split('/').reverse().join('-') : ''} onChange={e => { const [y, m, d] = e.target.value.split('-'); updDay(idx, { date: `${d}/${m}/${y}` }); }} style={{ width: 150 }} />
                  <select className="inp" value={day.status} onChange={e => updDay(idx, { status: e.target.value as any })} style={{ width: 150 }}>
                    <option value="work">Working Day</option>
                    <option value="leave">Annual Leave</option>
                    <option value="holiday">Public Holiday</option>
                    <option value="medical">Medical Leave</option>
                  </select>
                  {day.aiGenerated && <span className="badge badge-accent" style={{ fontSize: 10 }}>AI ✓</span>}
                  <button onClick={() => setExpandedDays(s => { const n = new Set(s); n.has(idx) ? n.delete(idx) : n.add(idx); return n; })} className="btn btn-ghost btn-icon btn-sm" style={{ marginLeft: 'auto' }}>
                    {expandedDays.has(idx) ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                  </button>
                </div>
                {day.status === 'work' && (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                    <textarea className="inp" rows={2} placeholder="Brief notes: what did you do today? (AI will expand this into a full log entry)" value={day.briefNotes} onChange={e => updDay(idx, { briefNotes: e.target.value })} style={{ minHeight: 60 }} />
                    {expandedDays.has(idx) && day.generatedActivity && (
                      <div style={{ background: 'var(--bg3)', border: '1px solid rgba(99,102,241,0.2)', borderRadius: 8, padding: '12px 14px' }}>
                        <div style={{ fontSize: 10, fontWeight: 700, color: 'var(--accent2)', marginBottom: 6, textTransform: 'uppercase', letterSpacing: '0.06em' }}>✨ AI Generated — click to edit</div>
                        <textarea className="inp" value={day.generatedActivity} onChange={e => updDay(idx, { generatedActivity: e.target.value })} style={{ background: 'transparent', border: 'none', padding: 0, fontSize: 13, minHeight: 90, boxShadow: 'none' }} />
                      </div>
                    )}
                    <div style={{ display: 'flex', gap: 8 }}>
                      <button onClick={() => aiDay(idx)} disabled={!!aiLoading || !day.briefNotes.trim()} className="btn btn-secondary btn-sm">
                        {aiLoading === `day-${idx}` ? <span className="spin" /> : <Sparkles size={13} />}
                        {day.generatedActivity ? 'Re-generate' : 'AI Expand'}
                      </button>
                      {day.generatedActivity && (
                        <button onClick={() => { setExpandedDays(s => new Set([...s, idx])); }} className="btn btn-ghost btn-sm" style={{ fontSize: 12 }}>
                          {expandedDays.has(idx) ? 'Hide' : 'Show'} Generated
                        </button>
                      )}
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>

          {/* Task summaries */}
          <div className="card" style={{ padding: '20px 22px' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
              <div style={{ fontWeight: 700, fontSize: 14 }}>📋 Task Summaries</div>
              <button onClick={() => upd({ ...cur, taskSummaries: [...cur.taskSummaries, blankTask(cur.taskSummaries.length + 1)] })} className="btn btn-ghost btn-sm"><Plus size={13} /> Add Task</button>
            </div>
            {cur.taskSummaries.map((task, idx) => (
              <div key={idx} style={{ border: '1px solid var(--border)', borderRadius: 10, padding: 16, marginBottom: 12, background: 'var(--bg3)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 12 }}>
                  <span style={{ fontWeight: 600, fontSize: 13.5 }}>Task {task.taskNo} {task.aiGenerated && <span className="badge badge-accent" style={{ fontSize: 10, verticalAlign: 'middle' }}>AI ✓</span>}</span>
                  <button onClick={() => upd({ ...cur, taskSummaries: cur.taskSummaries.filter((_, i) => i !== idx).map((t, i) => ({ ...t, taskNo: i + 1 })) })} className="btn btn-ghost btn-icon btn-sm"><Trash2 size={13} style={{ color: 'var(--red)' }} /></button>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                  <div>
                    <label className="inp-label">Task Assigned</label>
                    <textarea className="inp" rows={3} placeholder="Brief description of the task..." value={task.taskAssigned} onChange={e => updTask(idx, { taskAssigned: e.target.value })} style={{ minHeight: 70 }} />
                  </div>
                  <div>
                    <label className="inp-label">Lessons Learnt</label>
                    <textarea className="inp" rows={3} placeholder="Key takeaways and skills gained..." value={task.lessonsLearnt} onChange={e => updTask(idx, { lessonsLearnt: e.target.value })} style={{ minHeight: 70 }} />
                  </div>
                  <div style={{ gridColumn: '1 / -1' }}>
                    <label className="inp-label">Problems Encountered & Solutions</label>
                    <textarea className="inp" rows={2} placeholder="Issues faced and how you resolved them..." value={task.problemsAndSolutions} onChange={e => updTask(idx, { problemsAndSolutions: e.target.value })} />
                  </div>
                </div>
                <div style={{ display: 'flex', gap: 10, marginTop: 10, alignItems: 'flex-end', flexWrap: 'wrap' }}>
                  <button onClick={() => aiTask(idx)} disabled={!!aiLoading || !task.taskAssigned.trim()} className="btn btn-secondary btn-sm">
                    {aiLoading === `task-${idx}` ? <span className="spin" /> : <Sparkles size={13} />} AI Expand
                  </button>
                  <div>
                    <label className="inp-label">Supervisor Comments</label>
                    <input className="inp" placeholder="Comments..." value={task.supervisorComments} onChange={e => updTask(idx, { supervisorComments: e.target.value })} style={{ width: 200 }} />
                  </div>
                  <div>
                    <label className="inp-label">Mark</label>
                    <select className="inp" value={task.mark} onChange={e => updTask(idx, { mark: e.target.value })} style={{ width: 80 }}>
                      <option value="">—</option>
                      {['1', '2', '3', '4', '5'].map(n => <option key={n} value={n}>{n}</option>)}
                    </select>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Supervisor overall */}
          <div className="card" style={{ padding: '18px 20px' }}>
            <div style={{ fontWeight: 700, fontSize: 14, marginBottom: 12 }}>🏷️ Supervisor Overall</div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 130px', gap: 12 }}>
              <div>
                <label className="inp-label">Overall Comment</label>
                <textarea className="inp" rows={2} placeholder="Supervisor's overall comment..." value={cur.supervisorOverallComment} onChange={e => upd({ ...cur, supervisorOverallComment: e.target.value })} />
              </div>
              <div>
                <label className="inp-label">Overall Mark</label>
                <select className="inp" value={cur.overallMark} onChange={e => upd({ ...cur, overallMark: e.target.value })}>
                  <option value="">—</option>
                  {['1', '2', '3', '4', '5'].map(n => <option key={n} value={n}>{n}</option>)}
                </select>
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', gap: 10, paddingBottom: 32 }}>
            <button onClick={() => save(false)} disabled={saving} className="btn btn-secondary"><Save size={15} /> Save Progress</button>
            <button onClick={() => save(true)} disabled={saving} className="btn btn-success"><CheckCircle2 size={15} /> Mark Week {activeWeek} Complete</button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function LogbookPage() {
  return <Suspense fallback={<div style={{ padding: 40, color: 'var(--t3)' }}>Loading...</div>}><LogbookInner /></Suspense>;
}
