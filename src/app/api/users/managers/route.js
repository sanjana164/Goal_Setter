import { NextResponse } from 'next/server';
import connectToDatabase from '@/lib/mongodb';
import User from '@/models/User';

export async function GET() {
  try {
    await connectToDatabase();
    
    // Fetch users who are Managers or Admins to be selected as managers
    const managers = await User.find({ role: { $in: ['Manager', 'Admin'] } }).select('name _id');
    
    return NextResponse.json(managers);
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch managers' }, { status: 500 });
  }
}
