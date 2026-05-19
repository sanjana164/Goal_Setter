import { NextResponse } from 'next/server';
import connectToDatabase from '@/lib/mongodb';
import Goal from '@/models/Goal';
import { decrypt } from '@/lib/auth';

export async function POST(request) {
  try {
    const token = request.cookies.get('token')?.value;
    if (!token) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    const user = await decrypt(token);

    await connectToDatabase();
    
    const currentGoals = await Goal.find({ employeeId: user.userId, status: 'Draft' });
    
    if (currentGoals.length === 0) {
      return NextResponse.json({ error: 'No draft goals to submit' }, { status: 400 });
    }

    const totalWeightage = currentGoals.reduce((sum, g) => sum + g.weightage, 0);

    if (totalWeightage !== 100) {
      return NextResponse.json({ error: `Total weightage must be exactly 100%. Current total is ${totalWeightage}%` }, { status: 400 });
    }

    // Update all draft goals to 'Pending Approval'
    await Goal.updateMany(
      { employeeId: user.userId, status: 'Draft' },
      { $set: { status: 'Pending Approval' } }
    );

    return NextResponse.json({ success: true, message: 'Goals submitted successfully' });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to submit goals' }, { status: 500 });
  }
}
