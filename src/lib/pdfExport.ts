import type { UserProfile, WeekData, PlanOfTasks, FinalReport } from '@/types';

function pageBreak() { return '<div style="page-break-after:always;"></div>'; }

function coverPage(user: UserProfile, lbNum: 1 | 2 | 3, wkStart: number, wkEnd: number, startDate: string, endDate: string) {
  return `
<div class="cover-page">
  <div class="um-header">
    <p class="um-title">Industrial Training</p>
    <p class="um-subtitle">Faculty of Computer Science and Information Technology</p>
    <p class="um-subtitle">University of Malaya</p>
  </div>
  <div class="lb-title">
    <h1>Log Book</h1>
    <p class="lb-range">Week ${wkStart} (${startDate}) to Week ${wkEnd} (${endDate})</p>
  </div>
  <div class="cover-details">
    <table class="info-table">
      <tr><td class="info-label">Student Name:</td><td class="info-value">${user.name}</td></tr>
      <tr><td class="info-label">Matriculation Number:</td><td class="info-value">${user.matric}</td></tr>
      <tr><td class="info-label">Degree:</td><td class="info-value">${user.degree}</td></tr>
      <tr><td class="info-label">Specialisation:</td><td class="info-value">${user.specialisation}</td></tr>
      <tr><td class="info-label">Supervisor from the Faculty:</td><td class="info-value">${user.facultySupervisor}</td></tr>
      <tr><td class="info-label">Company Name:</td><td class="info-value">${user.company}</td></tr>
    </table>
    <div class="supervisor-box">
      <p><strong>Details of Supervisor from the Company</strong></p>
      <table class="info-table">
        <tr><td class="info-label">Name:</td><td class="info-value">${user.supervisorName}</td></tr>
        <tr><td class="info-label">Designation:</td><td class="info-value">${user.supervisorDesignation}</td></tr>
        <tr><td class="info-label">Department:</td><td class="info-value">${user.supervisorDept}</td></tr>
      </table>
    </div>
    <div class="note-box">
      <p><strong>Important Note to Student:</strong></p>
      <p>The purpose of the Log Book is for the student to record his/her activities and tasks undertaken during Industrial Training.</p>
    </div>
  </div>
</div>`;
}

function dailyLogPage(week: WeekData) {
  const rows = week.days.map(d => {
    const activity = d.status !== 'work'
      ? `<em>${d.status === 'leave' ? 'Annual Leave' : d.status === 'holiday' ? 'Public Holiday' : 'Medical Leave'}</em>`
      : (d.generatedActivity || d.briefNotes || '').replace(/\n/g, '<br>');
    return `
    <tr>
      <td class="day-cell">${d.dayNum}</td>
      <td class="date-cell">${d.date}</td>
      <td class="activity-cell">${activity}</td>
    </tr>`;
  }).join('');

  return `
<div class="log-page">
  <h2 class="week-title">Week ${week.weekNum} Daily Log</h2>
  <table class="log-table">
    <thead>
      <tr>
        <th class="th-day">Day</th>
        <th class="th-date">Date</th>
        <th class="th-activity">Activity</th>
      </tr>
    </thead>
    <tbody>${rows}</tbody>
  </table>
</div>`;
}

function taskSummaryPage(week: WeekData) {
  const rows = week.taskSummaries.map(t => `
  <tr>
    <td class="task-no">${t.taskNo}</td>
    <td class="task-cell">${(t.taskAssigned || '').replace(/\n/g, '<br>')}</td>
    <td class="task-cell">${(t.problemsAndSolutions || '').replace(/\n/g, '<br>')}</td>
    <td class="task-cell">${(t.lessonsLearnt || '').replace(/\n/g, '<br>')}</td>
  </tr>`).join('');

  return `
<div class="task-page">
  <h2 class="week-title">Week ${week.weekNum} Tasks Summary</h2>
  <table class="task-table">
    <thead>
      <tr>
        <th class="th-no">No.</th>
        <th class="th-task">Task Assigned</th>
        <th class="th-task">Problems Encountered and Solutions</th>
        <th class="th-task">Lessons Learnt</th>
      </tr>
    </thead>
    <tbody>${rows || '<tr><td colspan="4" style="text-align:center;color:#999;">No tasks recorded</td></tr>'}</tbody>
  </table>
  <div class="supervisor-row">
    <div class="mark-box">
      <span>Mark<sup>^</sup>: ________</span>
    </div>
    <div class="sig-box">
      <span>Supervisor's Signature: ____________________</span>
    </div>
  </div>
</div>`;
}

const CSS = `
  @import url('https://fonts.googleapis.com/css2?family=Times+New+Roman&family=Arial:wght@400;700&display=swap');
  * { box-sizing: border-box; margin: 0; padding: 0; }
  body { font-family: Arial, sans-serif; font-size: 11pt; color: #000; background: #fff; }
  @media print {
    body { margin: 0; }
    .cover-page, .log-page, .task-page { page-break-after: always; }
  }
  .cover-page { padding: 60px 80px; min-height: 100vh; display: flex; flex-direction: column; }
  .um-header { text-align: center; margin-bottom: 40px; border-bottom: 2px solid #000; padding-bottom: 20px; }
  .um-title { font-size: 16pt; font-weight: bold; margin-bottom: 6px; }
  .um-subtitle { font-size: 13pt; }
  .lb-title { text-align: center; margin: 40px 0; }
  .lb-title h1 { font-size: 28pt; font-weight: bold; letter-spacing: 2px; }
  .lb-range { font-size: 13pt; margin-top: 10px; }
  .info-table { width: 100%; border-collapse: collapse; margin-bottom: 16px; }
  .info-label { width: 45%; font-weight: bold; padding: 5px 0; vertical-align: top; }
  .info-value { padding: 5px 0; }
  .supervisor-box { border: 1px solid #000; padding: 12px 16px; margin: 20px 0; }
  .note-box { background: #f5f5f5; border: 1px solid #ccc; padding: 12px 16px; margin-top: 20px; font-size: 10pt; }
  .log-page, .task-page { padding: 40px 60px; min-height: 100vh; }
  .week-title { font-size: 14pt; font-weight: bold; margin-bottom: 16px; text-align: center; border-bottom: 2px solid #000; padding-bottom: 8px; }
  .log-table { width: 100%; border-collapse: collapse; }
  .log-table th, .log-table td { border: 1px solid #000; padding: 8px 10px; vertical-align: top; }
  .th-day { width: 8%; text-align: center; background: #e8e8e8; font-weight: bold; }
  .th-date { width: 15%; text-align: center; background: #e8e8e8; font-weight: bold; }
  .th-activity { background: #e8e8e8; font-weight: bold; }
  .day-cell { text-align: center; font-weight: bold; }
  .date-cell { text-align: center; white-space: nowrap; }
  .activity-cell { font-size: 10.5pt; line-height: 1.6; }
  .task-table { width: 100%; border-collapse: collapse; margin-top: 10px; }
  .task-table th, .task-table td { border: 1px solid #000; padding: 8px 10px; vertical-align: top; }
  .th-no { width: 6%; text-align: center; background: #e8e8e8; font-weight: bold; }
  .th-task { background: #e8e8e8; font-weight: bold; text-align: center; }
  .task-no { text-align: center; font-weight: bold; }
  .task-cell { font-size: 10.5pt; line-height: 1.6; }
  .supervisor-row { display: flex; justify-content: space-between; margin-top: 20px; padding-top: 10px; border-top: 1px solid #ccc; }
  .mark-box, .sig-box { font-size: 11pt; }
`;

export function buildLogbookHTML(
  user: UserProfile,
  weeks: WeekData[],
  lbNum: 1 | 2 | 3,
  wkStart: number,
  wkEnd: number
): string {
  const sorted = [...weeks].sort((a, b) => a.weekNum - b.weekNum);
  const firstWeek = sorted[0];
  const lastWeek = sorted[sorted.length - 1];
  const startDate = firstWeek?.days?.[0]?.date || '';
  const endDate = lastWeek?.days?.[lastWeek.days.length - 1]?.date || '';

  const pages = [coverPage(user, lbNum, wkStart, wkEnd, startDate, endDate)];
  sorted.forEach(w => {
    pages.push(dailyLogPage(w));
    pages.push(taskSummaryPage(w));
  });

  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<title>Log Book ${lbNum} - ${user.name}</title>
<style>${CSS}</style>
</head>
<body>${pages.join('')}</body>
</html>`;
}

export function buildPlanHTML(user: UserProfile, plan: PlanOfTasks): string {
  const rows = (plan.weeks || []).map(w => `
  <tr>
    <td class="plan-week">${w.weekRange}</td>
    <td class="plan-tasks">${(w.tasks || '').replace(/•/g, '•').replace(/\n/g, '<br>')}</td>
    <td class="plan-dept">${w.department}</td>
  </tr>`).join('');

  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<title>Plan of Tasks - ${user.name}</title>
<style>
  body { font-family: Arial, sans-serif; font-size: 11pt; color: #000; padding: 60px 80px; }
  .header { text-align: center; border-bottom: 2px solid #000; padding-bottom: 20px; margin-bottom: 30px; }
  h1 { font-size: 20pt; }
  .info-section { margin-bottom: 30px; }
  .info-table { width: 100%; border-collapse: collapse; margin-bottom: 10px; }
  .info-label { width: 40%; font-weight: bold; padding: 5px 0; }
  .info-value { padding: 5px 0; }
  .plan-table { width: 100%; border-collapse: collapse; }
  .plan-table th, .plan-table td { border: 1px solid #000; padding: 10px 12px; vertical-align: top; }
  .plan-table th { background: #e8e8e8; font-weight: bold; text-align: center; }
  .plan-week { text-align: center; font-weight: bold; white-space: nowrap; }
  .plan-tasks { font-size: 10.5pt; line-height: 1.6; }
  .plan-dept { text-align: center; font-size: 10.5pt; }
  .sign-section { margin-top: 40px; }
</style>
</head>
<body>
<div class="header">
  <p>Faculty of Computer Science and Information Technology</p>
  <p>University of Malaya</p>
  <h1>Plan of Tasks for Industrial Training</h1>
</div>
<div class="info-section">
  <table class="info-table">
    <tr><td class="info-label">Semester:</td><td class="info-value">${user.semester}</td></tr>
    <tr><td class="info-label">Session:</td><td class="info-value">${user.session}</td></tr>
    <tr><td class="info-label">Training Start Date:</td><td class="info-value">${user.trainStart}</td></tr>
    <tr><td class="info-label">Training End Date:</td><td class="info-value">${user.trainEnd}</td></tr>
    <tr><td class="info-label">Student Name:</td><td class="info-value">${user.name}</td></tr>
    <tr><td class="info-label">Matriculation Number:</td><td class="info-value">${user.matric}</td></tr>
    <tr><td class="info-label">Degree:</td><td class="info-value">${user.degree}</td></tr>
    <tr><td class="info-label">Specialisation:</td><td class="info-value">${user.specialisation}</td></tr>
  </table>
  <p><strong>Details of Supervisor from the Company</strong></p>
  <table class="info-table">
    <tr><td class="info-label">Name:</td><td class="info-value">${user.supervisorName}</td></tr>
    <tr><td class="info-label">Designation:</td><td class="info-value">${user.supervisorDesignation}</td></tr>
    <tr><td class="info-label">Department:</td><td class="info-value">${user.supervisorDept}</td></tr>
    <tr><td class="info-label">Company Name:</td><td class="info-value">${user.company}</td></tr>
  </table>
</div>
<table class="plan-table">
  <thead>
    <tr>
      <th style="width:12%">Week</th>
      <th>Tasks to be Assigned</th>
      <th style="width:22%">Department to be attached</th>
    </tr>
  </thead>
  <tbody>${rows}</tbody>
</table>
<div class="sign-section">
  <p>Prepared by:</p>
  <p>Name: ${user.supervisorName}</p>
  <p>Designation: ${user.supervisorDesignation}, ${user.supervisorDept}</p>
</div>
</body>
</html>`;
}

export function buildFinalReportHTML(user: UserProfile, r: FinalReport): string {
  const section = (num: number, title: string, content: string) => `
  <div class="section">
    <h2 class="section-title">${num}. ${title}</h2>
    <div class="section-content">${(content || '<em>Not yet filled</em>').replace(/\n/g, '<br>')}</div>
  </div>`;

  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<title>Final Report - ${user.name}</title>
<style>
  body { font-family: Arial, sans-serif; font-size: 11pt; color: #000; padding: 60px 80px; line-height: 1.6; }
  .cover { text-align: center; min-height: 100vh; display: flex; flex-direction: column; justify-content: center; padding: 80px 0; border-bottom: 3px solid #000; margin-bottom: 40px; }
  .cover h1 { font-size: 16pt; font-weight: bold; letter-spacing: 1px; margin-bottom: 10px; }
  .cover h2 { font-size: 14pt; margin-bottom: 30px; }
  .cover p { font-size: 12pt; margin: 4px 0; }
  .section { margin-bottom: 36px; page-break-inside: avoid; }
  .section-title { font-size: 13pt; font-weight: bold; border-bottom: 1px solid #000; padding-bottom: 6px; margin-bottom: 12px; }
  .section-content { font-size: 11pt; text-align: justify; }
  @media print { .section { page-break-inside: avoid; } }
</style>
</head>
<body>
<div class="cover">
  <h1>FACULTY OF COMPUTER SCIENCE AND INFORMATION TECHNOLOGY</h1>
  <h1>UNIVERSITY MALAYA</h1>
  <br><br>
  <h2>INDUSTRIAL TRAINING FINAL REPORT</h2>
  <h2>${user.semester?.toUpperCase()} ${user.session?.toUpperCase()}</h2>
  <br><br>
  <p style="font-size:14pt;font-weight:bold;">${user.name.toUpperCase()}</p>
  <p style="font-size:13pt;">${user.matric}</p>
  <br>
  <p>SUPERVISOR FROM THE FACULTY:</p>
  <p>${user.facultySupervisor?.toUpperCase()}</p>
</div>
${section(1, 'Abstract', r.abstract)}
${section(2, 'Acknowledgement', r.acknowledgement)}
${section(3, 'Overview of Company', '')}
${section(0, '3.1 History', r.companyHistory)}
${section(0, '3.2 Vision and Mission', r.companyVision + '\n\n' + r.companyMission)}
${section(0, '3.3 Business', r.companyBusiness)}
${section(0, '3.4 Clients', r.companyClients)}
${section(4, 'Work Experience', '')}
${section(0, '4.1 Tasks Assigned', r.tasksAssigned)}
${section(0, '4.2 Devices and Systems Used', r.devicesUsed)}
${section(0, '4.3 Problems Faced and Solutions', r.problemsFaced)}
${section(0, '4.4 Relation to University Courses', r.courseRelations)}
${section(0, '4.5 List of Artifacts Produced', r.artifacts)}
${section(5, 'Skills Gained, Initiatives Taken and Guidance', '')}
${section(0, '5.1 Skills Gained', r.skillsGained)}
${section(0, '5.2 Initiatives Taken and Guidance', r.initiatives)}
${section(6, 'Conclusion and Suggestion', r.conclusion + '\n\n' + r.suggestions)}
${section(7, 'References', r.references)}
</body>
</html>`;
}
