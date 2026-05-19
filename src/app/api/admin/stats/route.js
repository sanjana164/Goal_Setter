import { NextResponse } from 'next/server';
import connectToDatabase from '@/lib/mongodb';
import User from '@/models/User';
import Goal from '@/models/Goal';
import CheckIn from '@/models/CheckIn';
import { decrypt } from '@/lib/auth';

export async function GET(request) {
  try {
    const token = request.cookies.get('token')?.value;
    if (!token) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    const user = await decrypt(token);

    if (user.role !== 'Admin') return NextResponse.json({ error: 'Forbidden' }, { status: 403 });

    await connectToDatabase();
    
    // Fetch all users
    const users = await User.find().select('-password').populate('managerId', 'name');
    
    // Fetch system totals
    const totalGoals = await Goal.countDocuments();
    const approvedGoals = await Goal.countDocuments({ status: 'Approved' });
    const totalCheckIns = await CheckIn.countDocuments();
    const reviewedCheckIns = await CheckIn.countDocuments({ checkInStatus: 'Reviewed' });

    return NextResponse.json({
      users,
      stats: {
        totalUsers: users.length,
        totalGoals,
        approvedGoals,
        totalCheckIns,
        reviewedCheckIns
      }
    });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch admin stats' }, { status: 500 });
  }
}
