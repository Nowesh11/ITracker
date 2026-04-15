import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import WeekData from '@/models/WeekData';
import { requireAuth } from '@/lib/auth';

export async function GET(req: NextRequest, { params }: { params: { weekNum: string } }) {
  try {
    await connectDB();
    const userId = requireAuth(req);
    const weekNum = Number(params.weekNum);
    const week = await WeekData.findOne({ userId, weekNum }).lean();
    return NextResponse.json({ week: week || null });
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}

export async function PUT(req: NextRequest, { params }: { params: { weekNum: string } }) {
  try {
    await connectDB();
    const userId = requireAuth(req);
    const weekNum = Number(params.weekNum);
    const body = await req.json();

    const workingDays = (body.days || []).filter((d: any) => d.status === 'work').length;
    const productivityScore = Math.min(100,
      (workingDays / 5) * 50 +
      (body.taskSummaries?.length || 0) * 10 +
      (body.isComplete ? 20 : 0)
    );

    const logbookNum = weekNum <= 8 ? 1 : weekNum <= 16 ? 2 : 3;

    const update = { ...body, userId, weekNum, logbookNum, workingDays, productivityScore };
    delete update._id;

    const week = await WeekData.findOneAndUpdate(
      { userId, weekNum },
      update,
      { new: true, upsert: true, setDefaultsOnInsert: true }
    ).lean();
    return NextResponse.json({ week });
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}
