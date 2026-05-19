import { NextResponse } from 'next/server';
import connectToDatabase from '@/lib/mongodb';
import Goal from '@/models/Goal';
import User from '@/models/User';
import { decrypt } from '@/lib/auth';

export async function GET(request) {
  try {
    const token = request.cookies.get('token')?.value;
    if (!token) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    const user = await decrypt(token);

    if (user.role === 'Employee') {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    await connectToDatabase();
    
    // Find users managed by this manager
    const teamMembers = await User.find({ managerId: user.userId });
    const teamMemberIds = teamMembers.map(member => member._id);

    // Find goals pending approval for these members
    const pendingGoals = await Goal.find({ 
      employeeId: { $in: teamMemberIds },
      status: 'Pending Approval' 
    }).populate('employeeId', 'name email');

    return NextResponse.json(pendingGoals);
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch team goals' }, { status: 500 });
  }
}

export async function PUT(request) {
  try {
    const token = request.cookies.get('token')?.value;
    if (!token) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    const user = await decrypt(token);

    if (user.role === 'Employee') {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    const { goalId, action, target, weightage } = await request.json();

    if (!['Approved', 'Returned'].includes(action)) {
      return NextResponse.json({ error: 'Invalid action' }, { status: 400 });
    }

    await connectToDatabase();
    
    // Ideally verify if the goal belongs to a team member managed by this user
    
    const goal = await Goal.findById(goalId);
    
    if (!goal) {
      return NextResponse.json({ error: 'Goal not found' }, { status: 404 });
    }
    
    if (goal.status === 'Approved') {
      return NextResponse.json({ error: 'Cannot modify a goal after final approval lock' }, { status: 403 });
    }
    
    if (action === 'Approved') {
      if (target !== undefined) goal.target = target;
      if (weightage !== undefined) goal.weightage = weightage;
    }
    
    goal.status = action;
    await goal.save();
    
    return NextResponse.json(goal);
  } catch (error) {
    return NextResponse.json({ error: 'Failed to update goal status' }, { status: 500 });
  }
}
