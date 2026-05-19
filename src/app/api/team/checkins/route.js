import { NextResponse } from 'next/server';
import connectToDatabase from '@/lib/mongodb';
import CheckIn from '@/models/CheckIn';
import Goal from '@/models/Goal';
import User from '@/models/User';
import { decrypt } from '@/lib/auth';

export async function GET(request) {
  try {
    const token = request.cookies.get('token')?.value;
    if (!token) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    const user = await decrypt(token);

    if (user.role === 'Employee') return NextResponse.json({ error: 'Forbidden' }, { status: 403 });

    const url = new URL(request.url);
    const quarter = url.searchParams.get('quarter') || 'Q1';

    await connectToDatabase();
    
    const teamMembers = await User.find({ managerId: user.userId });
    const teamMemberIds = teamMembers.map(m => m._id);

    // Get all check-ins for this quarter for team members
    const checkIns = await CheckIn.find({ 
      employeeId: { $in: teamMemberIds },
      quarter 
    }).populate('goalId').populate('employeeId', 'name');

    return NextResponse.json(checkIns);
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch team check-ins' }, { status: 500 });
  }
}

export async function PUT(request) {
  try {
    const token = request.cookies.get('token')?.value;
    if (!token) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    const user = await decrypt(token);

    if (user.role === 'Employee') return NextResponse.json({ error: 'Forbidden' }, { status: 403 });

    const { checkInId, managerComment } = await request.json();

    await connectToDatabase();
    
    const checkIn = await CheckIn.findByIdAndUpdate(
      checkInId, 
      { 
        managerComment,
        checkInStatus: 'Reviewed'
      }, 
      { new: true }
    ).populate('goalId').populate('employeeId', 'name');
    
    return NextResponse.json(checkIn);
  } catch (error) {
    return NextResponse.json({ error: 'Failed to update check-in' }, { status: 500 });
  }
}
