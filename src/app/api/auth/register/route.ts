import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import User from '@/models/User';
import { signToken } from '@/lib/auth';

export async function POST(req: NextRequest) {
  try {
    await connectDB();
    const { name, email, password } = await req.json();
    if (!name || !email || !password)
      return NextResponse.json({ error: 'All fields required' }, { status: 400 });
    if (await User.findOne({ email }))
      return NextResponse.json({ error: 'Email already registered' }, { status: 409 });
    const user = await User.create({ name, email, password });
    const token = signToken(String(user._id));
    const u = await User.findById(user._id).select('-password').lean();
    return NextResponse.json({ token, user: u });
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}
