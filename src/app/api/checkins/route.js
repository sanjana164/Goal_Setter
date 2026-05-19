import { NextResponse } from 'next/server';
import connectToDatabase from '@/lib/mongodb';
import CheckIn from '@/models/CheckIn';
import Goal from '@/models/Goal';
import { decrypt } from '@/lib/auth';

export async function GET(request) {
  try {
    const token = request.cookies.get('token')?.value;
    if (!token) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    const user = await decrypt(token);

    // Get the requested quarter from query params, default to Q1 for demo
    const url = new URL(request.url);
    const quarter = url.searchParams.get('quarter') || 'Q1';

    await connectToDatabase();
    
    // Ensure we only fetch for Approved goals
    const goals = await Goal.find({ employeeId: user.userId, status: 'Approved' });
    const goalIds = goals.map(g => g._id);

    const checkIns = await CheckIn.find({ 
      employeeId: user.userId, 
      goalId: { $in: goalIds },
      quarter 
    }).populate('goalId');

    // If check-ins don't exist for a goal for this quarter, we should probably return the goals anyway
    // so the frontend can display forms for them.
    
    return NextResponse.json({ checkIns, goals });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch check-ins' }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    const token = request.cookies.get('token')?.value;
    if (!token) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    const user = await decrypt(token);

    const { goalId, quarter, actualAchievement, progressStatus } = await request.json();

    await connectToDatabase();

    const goal = await Goal.findById(goalId);
    if (!goal || goal.employeeId.toString() !== user.userId) {
      return NextResponse.json({ error: 'Invalid goal' }, { status: 400 });
    }

    // Upsert Check-in
    const checkIn = await CheckIn.findOneAndUpdate(
      { goalId, employeeId: user.userId, quarter },
      { 
        actualAchievement: Number(actualAchievement), 
        progressStatus,
        checkInStatus: 'Submitted'
      },
      { new: true, upsert: true }
    );

    return NextResponse.json(checkIn, { status: 200 });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to save check-in' }, { status: 500 });
  }
}
