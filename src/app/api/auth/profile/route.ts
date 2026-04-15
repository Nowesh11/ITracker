import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import User from '@/models/User';
import { requireAuth } from '@/lib/auth';

export async function PUT(req: NextRequest) {
  try {
    await connectDB();
    const userId = requireAuth(req);
    const body = await req.json();
    delete body.password; delete body.email; delete body._id;
    const user = await User.findByIdAndUpdate(userId, body, { new: true }).select('-password').lean();
    return NextResponse.json({ user });
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}
