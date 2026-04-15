import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import User from '@/models/User';
import { signToken } from '@/lib/auth';

export async function POST(req: NextRequest) {
  try {
    await connectDB();
    const { email, password } = await req.json();
    const user = await User.findOne({ email });
    if (!user || !(await user.comparePassword(password)))
      return NextResponse.json({ error: 'Invalid email or password' }, { status: 401 });
    const token = signToken(String(user._id));
    const u = await User.findById(user._id).select('-password').lean();
    return NextResponse.json({ token, user: u });
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}
