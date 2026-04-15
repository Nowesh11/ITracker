const GEMINI_URL = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-lite:generateContent';
async function ask(apiKey: string, prompt: string, maxTokens = 1500): Promise<string> {
  const res = await fetch(`${GEMINI_URL}?key=${apiKey}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      contents: [{ parts: [{ text: prompt }] }],
      generationConfig: { temperature: 0.7, topP: 0.9, maxOutputTokens: maxTokens },
    }),
  });
  if (!res.ok) {
    const e = await res.json().catch(() => ({}));
    throw new Error((e as any)?.error?.message || 'Gemini API error');
  }
  const d = await res.json();
  return d?.candidates?.[0]?.content?.parts?.[0]?.text?.trim() || '';
}

interface UserCtx {
  name: string;
  company: string;
  degree: string;
  specialisation: string;
  supervisorName: string;
  supervisorDept: string;
}

function persona(user: UserCtx): string {
  return `You are ${user.name}, a ${user.degree} (${user.specialisation}) student from University of Malaya (UM FSKTM) doing a 24-week industrial training at ${user.company} under ${user.supervisorName} (${user.supervisorDept}). Write in first-person, past tense, professional Malaysian English, specific to telecom/software engineering.`;
}

// Generate a full day activity log from brief notes
export async function generateDayActivity(
  apiKey: string,
  user: UserCtx,
  weekNum: number,
  dayNum: number,
  date: string,
  brief: string
): Promise<string> {
  const prompt = `${persona(user)}

Week ${weekNum}, Day ${dayNum} (${date}). My brief notes: "${brief}"

Expand into 3-5 professional bullet points for a UM FSKTM Industrial Training Log Book.
Each bullet must:
- Start with "- "
- Be a complete sentence in past tense, first person
- Be specific about what was done, why, and the outcome
- Sound authentic, not generic AI text
- Reference ${user.company} context where appropriate

Return ONLY the bullet points, nothing else.`;
  return ask(apiKey, prompt, 600);
}

// Generate task summary
export async function generateTaskSummary(
  apiKey: string,
  user: UserCtx,
  weekNum: number,
  taskBrief: string,
  problemBrief: string,
  lessonBrief: string
): Promise<{ task: string; problems: string; lessons: string }> {
  const prompt = `${persona(user)}

Week ${weekNum} task entry for UM FSKTM Log Book.
Task: "${taskBrief}"
Problems/Solutions: "${problemBrief}"
Lessons: "${lessonBrief}"

Expand each into 1-2 professional sentences. Return ONLY valid JSON (no markdown fences):
{"task":"...","problems":"...","lessons":"..."}`;
  const raw = await ask(apiKey, prompt, 500);
  try {
    return JSON.parse(raw.replace(/```json|```/g, '').trim());
  } catch {
    return { task: taskBrief, problems: problemBrief, lessons: lessonBrief };
  }
}

// Generate an entire week from a brief overview
export async function generateFullWeek(
  apiKey: string,
  user: UserCtx,
  weekNum: number,
  weekDates: string[],
  weekBrief: string
): Promise<string[]> {
  const dayCount = weekDates.length || 5;
  const prompt = `${persona(user)}

Week ${weekNum} of industrial training. Overview of what I did this week: "${weekBrief}"
Dates: ${weekDates.join(', ')}

Generate exactly ${dayCount} daily log entries (one per working day) for the UM FSKTM Log Book.
Each day should have 2-4 bullet points starting with "- ".
Make the activities progress logically through the week.
Separate each day's entry with exactly "---DAY---" on its own line.

Return ONLY the entries separated by ---DAY---, nothing else.`;
  const raw = await ask(apiKey, prompt, 2000);
  const days = raw.split('---DAY---').map((d: string) => d.trim()).filter(Boolean);
  while (days.length < dayCount) {
    days.push(`- Continued work on assigned tasks for Week ${weekNum}.\n- Completed documentation and updated progress records.`);
  }
  return days.slice(0, dayCount);
}

// Generate plan of tasks bullet points
export async function generatePlanWeek(
  apiKey: string,
  user: UserCtx,
  weekRange: string,
  brief: string,
  dept: string
): Promise<string> {
  const prompt = `${persona(user)}

Internship Plan of Tasks for Week ${weekRange} (Department: ${dept}) at ${user.company}.
Brief tasks: "${brief}"

Write 4-6 bullet points of planned activities. Each starts with "• ".
Be professional and specific to ${user.company} ${dept} context.
Return ONLY the bullet points, nothing else.`;
  return ask(apiKey, prompt, 400);
}

// Generate a final report section
export async function generateReportSection(
  apiKey: string,
  user: UserCtx,
  section: string,
  brief: string
): Promise<string> {
  const prompt = `${persona(user)}

Write the "${section}" section of a UM FSKTM Industrial Training Final Report.
Notes/brief: "${brief}"

Write 150-250 words: formal academic English, first-person, past tense, flowing paragraphs (no bullets, no headers).
Be specific and authentic to the internship experience at ${user.company}.
Return ONLY the paragraph text, nothing else.`;
  return ask(apiKey, prompt, 700);
}
