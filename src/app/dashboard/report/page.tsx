'use client';
import { useEffect, useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import { api } from '@/lib/api';
import { generateReportSection } from '@/lib/gemini';
import { buildFinalReportHTML } from '@/lib/pdfExport';
import type { FinalReport } from '@/types';
import { Save, Download, Sparkles, ChevronDown, ChevronUp } from 'lucide-react';

const SECTIONS = [
  { key: 'abstract', label: '1. Abstract', hint: 'Brief summary of your internship experience, company, what you worked on and gained' },
  { key: 'acknowledgement', label: '2. Acknowledgement', hint: 'Thank your company supervisor, faculty supervisor, colleagues and family' },
  { key: 'companyHistory', label: '3.1 Company History', hint: 'When was the company founded, key milestones, growth story' },
  { key: 'companyVision', label: '3.2 Vision', hint: "Company's vision statement and what it means" },
  { key: 'companyMission', label: '3.3 Mission', hint: "Company's mission and core values" },
  { key: 'companyBusiness', label: '3.4 Business', hint: "Company's main products, services and business model" },
  { key: 'companyClients', label: '3.5 Clients', hint: "Company's major clients and target markets" },
  { key: 'orgStructure', label: '3.6 Organizational Structure', hint: 'Describe the department structure, your team, reporting hierarchy' },
  { key: 'internRole', label: '3.7 Intern Role', hint: 'Your specific role, responsibilities and position within the team' },
  { key: 'tasksAssigned', label: '4.1 Tasks Assigned', hint: 'All major projects and tasks you worked on during 24 weeks' },
  { key: 'devicesUsed', label: '4.2 Devices & Systems Used', hint: 'Hardware, software, tools, platforms you used' },
  { key: 'problemsFaced', label: '4.3 Problems Faced & Solutions', hint: 'Technical and non-technical challenges and how you solved them' },
  { key: 'courseRelations', label: '4.4 Relation to University Courses', hint: 'How internship work relates to your degree subjects' },
  { key: 'artifacts', label: '4.5 Artifacts Produced', hint: 'Deliverables, systems, reports, code, documentation you produced' },
  { key: 'skillsGained', label: '5.1 Skills Gained', hint: 'Technical and soft skills developed during internship' },
  { key: 'initiatives', label: '5.2 Initiatives Taken', hint: 'Extra things you did beyond assigned tasks, improvements you suggested' },
  { key: 'conclusion', label: '6. Conclusion', hint: 'Overall reflection on the internship experience and outcomes' },
  { key: 'suggestions', label: '6.1 Suggestions', hint: 'Recommendations for company or future interns' },
  { key: 'references', label: '7. References', hint: 'List any references, websites, tools or documents cited' },
] as const;

const EMPTY: FinalReport = SECTIONS.reduce((acc, s) => ({ ...acc, [s.key]: '' }), {} as FinalReport);

export default function ReportPage() {
  const { user } = useAuth();
  const [report, setReport] = useState<FinalReport>(EMPTY);
  const [saving, setSaving] = useState(false);
  const [aiKey, setAiKey] = useState<string | null>(null);
  const [pdfLoading, setPdfLoading] = useState(false);
  const [expanded, setExpanded] = useState<Set<string>>(new Set(['abstract']));
  const [msg, setMsg] = useState<{ text: string; type: 'ok' | 'err' } | null>(null);

  const showMsg = (text: string, type: 'ok' | 'err' = 'ok') => { setMsg({ text, type }); setTimeout(() => setMsg(null), 3500); };

  useEffect(() => {
    api.docs.getReport().then(({ report: r }) => { if (r) setReport(r); }).catch(() => {});
  }, []);

  const set = (key: string, val: string) => setReport(r => ({ ...r, [key]: val }));
  const toggle = (key: string) => setExpanded(s => { const n = new Set(s); n.has(key) ? n.delete(key) : n.add(key); return n; });

  const save = async () => {
    setSaving(true);
    try { await api.docs.saveReport(report); showMsg('✅ Report saved!'); }
    catch (e: any) { showMsg(e.message, 'err'); }
    finally { setSaving(false); }
  };

  const aiExpand = async (sectionKey: string, label: string) => {
    if (!user?.geminiApiKey) { showMsg('Add Gemini API key in Settings', 'err'); return; }
    const current = (report as any)[sectionKey];
    if (!current?.trim()) { showMsg('Enter brief notes first', 'err'); return; }
    setAiKey(sectionKey);
    try {
      const expanded = await generateReportSection(user.geminiApiKey, user as any, label, current);
      set(sectionKey, expanded);
      showMsg('✨ Section expanded!');
    } catch (e: any) { showMsg(e.message, 'err'); }
    finally { setAiKey(null); }
  };

  const exportPdf = () => {
    if (!user) return;
    setPdfLoading(true);
    const html = buildFinalReportHTML(user as any, report);
    const win = window.open('', '_blank');
    if (!win) { showMsg('Allow popups to export', 'err'); setPdfLoading(false); return; }
    win.document.write(html);
    win.document.close();
    setTimeout(() => { win.print(); setPdfLoading(false); }, 800);
  };

  const filled = SECTIONS.filter(s => (report as any)[s.key]?.trim()).length;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', flexWrap: 'wrap', gap: 14 }}>
        <div>
          <h1 style={{ fontWeight: 800, fontSize: 24, marginBottom: 4 }}>Final Report</h1>
          <p style={{ color: 'var(--t3)', fontSize: 13.5 }}>UM FSKTM Industrial Training Final Report — {filled}/{SECTIONS.length} sections filled</p>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <button onClick={save} disabled={saving} className="btn btn-secondary btn-sm">
            {saving ? <span className="spin" /> : <Save size={14} />} Save All
          </button>
          <button onClick={exportPdf} disabled={pdfLoading} className="btn btn-primary btn-sm">
            {pdfLoading ? <span className="spin" /> : <Download size={14} />} Export PDF
          </button>
        </div>
      </div>

      {/* Progress */}
      <div>
        <div className="progress" style={{ height: 8 }}>
          <div className="progress-fill" style={{ width: `${(filled / SECTIONS.length) * 100}%` }} />
        </div>
        <div style={{ fontSize: 12, color: 'var(--t3)', marginTop: 5 }}>{filled} of {SECTIONS.length} sections completed</div>
      </div>

      {msg && <div style={{ padding: '10px 16px', borderRadius: 8, fontSize: 13.5, background: msg.type === 'ok' ? 'var(--green2)' : 'var(--red2)', color: msg.type === 'ok' ? 'var(--green)' : 'var(--red)', border: `1px solid ${msg.type === 'ok' ? 'rgba(16,217,160,0.25)' : 'rgba(248,113,113,0.25)'}` }}>{msg.text}</div>}

      <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        {SECTIONS.map(s => {
          const val = (report as any)[s.key] || '';
          const isOpen = expanded.has(s.key);
          const hasContent = val.trim().length > 0;
          return (
            <div key={s.key} className="card" style={{ overflow: 'hidden', border: hasContent ? '1px solid rgba(16,217,160,0.2)' : '1px solid var(--border)' }}>
              <button onClick={() => toggle(s.key)} style={{ width: '100%', display: 'flex', alignItems: 'center', gap: 12, padding: '14px 18px', background: 'none', border: 'none', cursor: 'pointer', fontFamily: 'inherit', color: 'var(--t1)' }}>
                <div style={{ width: 10, height: 10, borderRadius: '50%', background: hasContent ? 'var(--green)' : 'var(--bg5)', flexShrink: 0 }} />
                <span style={{ fontWeight: 600, fontSize: 13.5, flex: 1, textAlign: 'left' }}>{s.label}</span>
                {isOpen ? <ChevronUp size={15} style={{ color: 'var(--t3)' }} /> : <ChevronDown size={15} style={{ color: 'var(--t3)' }} />}
              </button>
              {isOpen && (
                <div style={{ padding: '0 18px 16px' }}>
                  <div style={{ fontSize: 12, color: 'var(--t3)', marginBottom: 8 }}>💡 {s.hint}</div>
                  <textarea className="inp" rows={6} placeholder={`${s.hint}...`}
                    value={val} onChange={e => set(s.key, e.target.value)}
                    style={{ minHeight: 120, marginBottom: 8 }} />
                  <button onClick={() => aiExpand(s.key, s.label)} disabled={!!aiKey || !val.trim()} className="btn btn-secondary btn-sm">
                    {aiKey === s.key ? <span className="spin" /> : <Sparkles size={13} />}
                    {val.trim() ? 'AI Expand to Full Paragraph' : 'Enter notes first, then AI Expand'}
                  </button>
                </div>
              )}
            </div>
          );
        })}
      </div>

      <div style={{ display: 'flex', gap: 10, paddingBottom: 32 }}>
        <button onClick={save} disabled={saving} className="btn btn-secondary"><Save size={15} /> Save Report</button>
        <button onClick={exportPdf} disabled={pdfLoading} className="btn btn-primary"><Download size={15} /> Export PDF</button>
      </div>
    </div>
  );
}
