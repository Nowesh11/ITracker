import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import WeekData from '@/models/WeekData';
import User from '@/models/User';
import { requireAuth } from '@/lib/auth';

export async function GET(req: NextRequest) {
  try {
    await connectDB();
    const userId = requireAuth(req);

    const [weeks, userRaw] = await Promise.all([
      WeekData.find({ userId }).sort({ weekNum: 1 }).lean(),
      User.findById(userId).select('trainStart trainEnd').lean(),
    ]);
    const user = userRaw as { trainStart?: string; trainEnd?: string } | null;

    const completedWeeks = weeks.filter((w: any) => w.isComplete).length;
    const totalTasks = weeks.reduce((s: number, w: any) => s + (w.taskSummaries?.length || 0), 0);
    const avgProductivity = weeks.length > 0
      ? Math.round(weeks.reduce((s: number, w: any) => s + (w.productivityScore || 0), 0) / weeks.length) : 0;

    const today = new Date();
    const trainStart = user?.trainStart ? new Date(user.trainStart) : null;
    const trainEnd = user?.trainEnd ? new Date(user.trainEnd) : null;
    const daysTotal = trainStart && trainEnd
      ? Math.floor((trainEnd.getTime() - trainStart.getTime()) / 86400000) : 168;
    const daysElapsed = trainStart
      ? Math.max(0, Math.floor((today.getTime() - trainStart.getTime()) / 86400000)) : 0;
    const daysRemaining = Math.max(0, daysTotal - daysElapsed);

    const lb1 = weeks.filter((w: any) => w.weekNum <= 8);
    const lb2 = weeks.filter((w: any) => w.weekNum >= 9 && w.weekNum <= 16);
    const lb3 = weeks.filter((w: any) => w.weekNum >= 17);

    const leaveSummary = { work: 0, leave: 0, holiday: 0, medical: 0 };
    weeks.forEach((w: any) => (w.days || []).forEach((d: any) => {
      if (d.status === 'work') leaveSummary.work++;
      else if (d.status === 'leave') leaveSummary.leave++;
      else if (d.status === 'holiday') leaveSummary.holiday++;
      else if (d.status === 'medical') leaveSummary.medical++;
    }));

    const skillMap: Record<string, number> = {};
    const toolMap: Record<string, number> = {};
    weeks.forEach((w: any) => {
      (w.skillsLearned || []).forEach((s: string) => { skillMap[s] = (skillMap[s] || 0) + 1; });
      (w.toolsUsed || []).forEach((t: string) => { toolMap[t] = (toolMap[t] || 0) + 1; });
    });
    const topSkills = Object.entries(skillMap).sort((a, b) => b[1] - a[1]).slice(0, 10).map(([s]) => s);
    const topTools = Object.entries(toolMap).sort((a, b) => b[1] - a[1]).slice(0, 10).map(([t]) => t);

    return NextResponse.json({
      weeklyProductivity: weeks.map((w: any) => ({
        week: `W${w.weekNum}`,
        score: w.productivityScore || 0,
        complete: w.isComplete,
      })),
      logbookProgress: [
        { name: 'Log Book 1', complete: lb1.filter((w: any) => w.isComplete).length, total: 8 },
        { name: 'Log Book 2', complete: lb2.filter((w: any) => w.isComplete).length, total: 8 },
        { name: 'Log Book 3', complete: lb3.filter((w: any) => w.isComplete).length, total: 8 },
      ],
      leaveSummary,
      topSkills,
      topTools,
      overview: {
        totalWeeks: weeks.length,
        completedWeeks,
        avgProductivity,
        totalTasks,
        daysElapsed,
        daysTotal,
        daysRemaining,
        timeProgress: Math.min(100, Math.round((daysElapsed / daysTotal) * 100)),
        logbookProgress: Math.round((completedWeeks / 24) * 100),
      },
    });
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}
