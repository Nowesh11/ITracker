'use client';
import { useEffect, useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import { api } from '@/lib/api';
import { generatePlanWeek } from '@/lib/gemini';
import { buildPlanHTML } from '@/lib/pdfExport';
import type { PlanWeek } from '@/types';
import { Save, Download, Sparkles } from 'lucide-react';

const DEFAULT_WEEKS: PlanWeek[] = [
  { weekRange: '1 – 4', tasks: '', department: 'OSS Engineering, Operations and Assurance' },
  { weekRange: '5 – 8', tasks: '', department: 'OSS Engineering, Operations and Assurance' },
  { weekRange: '9 – 12', tasks: '', department: 'OSS Engineering, Operations and Assurance' },
  { weekRange: '13 – 16', tasks: '', department: 'OSS Engineering, Operations and Assurance' },
  { weekRange: '17 – 20', tasks: '', department: 'OSS Engineering, Operations and Assurance' },
  { weekRange: '21 – 24', tasks: '', department: 'OSS Engineering, Operations and Assurance' },
];

export default function TasksPage() {
  const { user } = useAuth();
  const [planWeeks, setPlanWeeks] = useState<PlanWeek[]>(DEFAULT_WEEKS);
  const [saving, setSaving] = useState(false);
  const [aiIdx, setAiIdx] = useState<number | null>(null);
  const [pdfLoading, setPdfLoading] = useState(false);
  const [msg, setMsg] = useState<{ text: string; type: 'ok' | 'err' } | null>(null);

  const showMsg = (text: string, type: 'ok' | 'err' = 'ok') => { setMsg({ text, type }); setTimeout(() => setMsg(null), 3500); };

  useEffect(() => {
    api.docs.getPlan().then(({ plan }) => { if (plan?.weeks?.length) setPlanWeeks(plan.weeks); }).catch(() => {});
  }, []);

  const upd = (i: number, patch: Partial<PlanWeek>) => {
    setPlanWeeks(ws => ws.map((w, idx) => idx === i ? { ...w, ...patch } : w));
  };

  const save = async () => {
    setSaving(true);
    try { await api.docs.savePlan({ weeks: planWeeks }); showMsg('✅ Plan saved!'); }
    catch (e: any) { showMsg(e.message, 'err'); }
    finally { setSaving(false); }
  };

  const aiExpand = async (i: number) => {
    if (!user?.geminiApiKey) { showMsg('Add Gemini API key in Settings', 'err'); return; }
    const w = planWeeks[i];
    if (!w.tasks.trim()) { showMsg('Enter brief tasks first', 'err'); return; }
    setAiIdx(i);
    try {
      const expanded = await generatePlanWeek(user.geminiApiKey, user as any, w.weekRange, w.tasks, w.department);
      upd(i, { tasks: expanded });
      showMsg('✨ AI expanded tasks!');
    } catch (e: any) { showMsg(e.message, 'err'); }
    finally { setAiIdx(null); }
  };

  const aiExpandAll = async () => {
    if (!user?.geminiApiKey) { showMsg('Add Gemini API key in Settings', 'err'); return; }
    setAiIdx(-1);
    try {
      for (let i = 0; i < planWeeks.length; i++) {
        const w = planWeeks[i];
        if (w.tasks.trim()) {
          const expanded = await generatePlanWeek(user.geminiApiKey, user as any, w.weekRange, w.tasks, w.department);
          setPlanWeeks(ws => ws.map((x, idx) => idx === i ? { ...x, tasks: expanded } : x));
        }
      }
      showMsg('✨ All weeks expanded!');
    } catch (e: any) { showMsg(e.message, 'err'); }
    finally { setAiIdx(null); }
  };

  const exportPdf = () => {
    if (!user) return;
    setPdfLoading(true);
    const html = buildPlanHTML(user as any, { weeks: planWeeks });
    const win = window.open('', '_blank');
    if (!win) { showMsg('Allow popups to export', 'err'); setPdfLoading(false); return; }
    win.document.write(html);
    win.document.close();
    setTimeout(() => { win.print(); setPdfLoading(false); }, 800);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', flexWrap: 'wrap', gap: 14 }}>
        <div>
          <h1 style={{ fontWeight: 800, fontSize: 24, marginBottom: 4 }}>Plan of Tasks</h1>
          <p style={{ color: 'var(--t3)', fontSize: 13.5 }}>UM FSKTM Industrial Training — 24-week plan</p>
        </div>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <button onClick={aiExpandAll} disabled={aiIdx !== null} className="btn btn-secondary btn-sm">
            {aiIdx === -1 ? <span className="spin" /> : <Sparkles size={14} />} AI Expand All
          </button>
          <button onClick={save} disabled={saving} className="btn btn-secondary btn-sm">
            {saving ? <span className="spin" /> : <Save size={14} />} Save
          </button>
          <button onClick={exportPdf} disabled={pdfLoading} className="btn btn-primary btn-sm">
            {pdfLoading ? <span className="spin" /> : <Download size={14} />} Export PDF
          </button>
        </div>
      </div>

      {msg && <div style={{ padding: '10px 16px', borderRadius: 8, fontSize: 13.5, background: msg.type === 'ok' ? 'var(--green2)' : 'var(--red2)', color: msg.type === 'ok' ? 'var(--green)' : 'var(--red)', border: `1px solid ${msg.type === 'ok' ? 'rgba(16,217,160,0.25)' : 'rgba(248,113,113,0.25)'}` }}>{msg.text}</div>}

      <div style={{ padding: '14px 18px', borderRadius: 10, background: 'var(--glow)', border: '1px solid rgba(99,102,241,0.2)', fontSize: 13, color: 'var(--t2)' }}>
        <strong style={{ color: 'var(--accent2)' }}>Tip:</strong> Enter brief task notes for each period, then use AI Expand to generate professional bullet points matching the UM FSKTM format.
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        {planWeeks.map((week, i) => (
          <div key={i} className="card" style={{ padding: '18px 20px' }}>
            <div style={{ display: 'flex', gap: 10, marginBottom: 12, flexWrap: 'wrap', alignItems: 'flex-end' }}>
              <div style={{ minWidth: 130 }}>
                <label className="inp-label">Week Range</label>
                <input className="inp" placeholder="e.g. 1 – 4" value={week.weekRange} onChange={e => upd(i, { weekRange: e.target.value })} />
              </div>
              <div style={{ flex: 1, minWidth: 200 }}>
                <label className="inp-label">Department</label>
                <input className="inp" placeholder="e.g. OSS Engineering" value={week.department} onChange={e => upd(i, { department: e.target.value })} />
              </div>
              <button onClick={() => aiExpand(i)} disabled={aiIdx !== null || !week.tasks.trim()} className="btn btn-secondary btn-sm">
                {aiIdx === i ? <span className="spin" /> : <Sparkles size={13} />} AI Expand
              </button>
            </div>
            <div>
              <label className="inp-label">Tasks / Activities</label>
              <textarea className="inp" rows={5} placeholder="Enter brief tasks (AI will expand into professional bullet points)&#10;e.g. Learn company systems, attend onboarding, shadow senior engineers, complete e-learning courses..."
                value={week.tasks} onChange={e => upd(i, { tasks: e.target.value })}
                style={{ minHeight: 100, fontSize: 13 }} />
            </div>
          </div>
        ))}
      </div>

      <div style={{ display: 'flex', gap: 10, paddingBottom: 32 }}>
        <button onClick={save} disabled={saving} className="btn btn-secondary"><Save size={15} /> Save Plan</button>
        <button onClick={exportPdf} disabled={pdfLoading} className="btn btn-primary"><Download size={15} /> Export PDF</button>
      </div>
    </div>
  );
}
