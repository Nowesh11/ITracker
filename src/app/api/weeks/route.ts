import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import WeekData from '@/models/WeekData';
import { requireAuth } from '@/lib/auth';

export async function GET(req: NextRequest) {
  try {
    await connectDB();
    const userId = requireAuth(req);
    const weeks = await WeekData.find({ userId }).sort({ weekNum: 1 }).lean();
    return NextResponse.json({ weeks });
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}
