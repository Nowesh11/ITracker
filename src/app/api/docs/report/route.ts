import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import { FinalReport } from '@/models/Documents';
import { requireAuth } from '@/lib/auth';

export async function GET(req: NextRequest) {
  try {
    await connectDB();
    const userId = requireAuth(req);
    const report = await FinalReport.findOne({ userId }).lean();
    return NextResponse.json({ report: report || null });
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}

export async function PUT(req: NextRequest) {
  try {
    await connectDB();
    const userId = requireAuth(req);
    const body = await req.json();
    delete body._id; delete body.userId;
    const report = await FinalReport.findOneAndUpdate(
      { userId }, { ...body, userId }, { new: true, upsert: true }
    ).lean();
    return NextResponse.json({ report });
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}
