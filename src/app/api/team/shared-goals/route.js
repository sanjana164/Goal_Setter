import { NextResponse } from 'next/server';
import connectToDatabase from '@/lib/mongodb';
import Goal from '@/models/Goal';
import User from '@/models/User';
import { decrypt } from '@/lib/auth';

export async function POST(request) {
  try {
    const token = request.cookies.get('token')?.value;
    if (!token) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    const user = await decrypt(token);

    if (user.role === 'Employee') return NextResponse.json({ error: 'Forbidden' }, { status: 403 });

    const body = await request.json();
    const { thrustArea, title, description, uom, target, employeeIds } = body;

    if (!title || !target || !employeeIds || employeeIds.length === 0) {
      return NextResponse.json({ error: 'Missing required fields or employees' }, { status: 400 });
    }

    await connectToDatabase();
    
    // Create a goal for each selected employee
    const goalsToCreate = employeeIds.map(empId => ({
      employeeId: empId,
      thrustArea,
      title,
      description,
      uom,
      target: Number(target),
      weightage: 10, // Default minimum weightage, employee can adjust later
      status: 'Draft', // Shared goals start as draft so employee can balance weightage to 100%
      isSharedGoal: true,
      parentGoalId: null // We could track the master goal ID here, but for simplicity we just flag it
    }));

    const result = await Goal.insertMany(goalsToCreate);

    return NextResponse.json({ success: true, count: result.length });
  } catch (error) {
    console.error('Shared goal error:', error);
    return NextResponse.json({ error: 'Failed to push shared goal' }, { status: 500 });
  }
}

export async function GET(request) {
  try {
    const token = request.cookies.get('token')?.value;
    if (!token) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    const user = await decrypt(token);

    if (user.role === 'Employee') return NextResponse.json({ error: 'Forbidden' }, { status: 403 });

    await connectToDatabase();
    
    // Get list of direct reports for the manager to select from
    const teamMembers = await User.find({ managerId: user.userId }).select('name _id email');
    
    return NextResponse.json(teamMembers);
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch team members' }, { status: 500 });
  }
}
