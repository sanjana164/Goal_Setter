import { NextResponse } from 'next/server';
import connectToDatabase from '@/lib/mongodb';
import Goal from '@/models/Goal';
import { decrypt } from '@/lib/auth';

export async function GET(request) {
  try {
    const token = request.cookies.get('token')?.value;
    if (!token) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    const user = await decrypt(token);
    
    await connectToDatabase();
    const goals = await Goal.find({ employeeId: user.userId }).sort({ createdAt: -1 });
    
    return NextResponse.json(goals);
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch goals' }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    const token = request.cookies.get('token')?.value;
    if (!token) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    const user = await decrypt(token);
    
    if (user.role === 'Admin') {
      return NextResponse.json({ error: 'Admins cannot create personal goals' }, { status: 403 });
    }

    const body = await request.json();
    await connectToDatabase();

    // Validations
    const currentGoals = await Goal.find({ employeeId: user.userId });
    
    if (currentGoals.length >= 8) {
      return NextResponse.json({ error: 'Maximum of 8 goals allowed' }, { status: 400 });
    }

    const currentWeightage = currentGoals.reduce((sum, g) => sum + g.weightage, 0);
    const newWeightage = Number(body.weightage);

    if (newWeightage < 10) {
      return NextResponse.json({ error: 'Minimum weightage per goal is 10%' }, { status: 400 });
    }

    // We allow saving draft even if total < 100, but submission needs exactly 100
    // This is just creating a goal
    
    const goal = await Goal.create({
      employeeId: user.userId,
      thrustArea: body.thrustArea,
      title: body.title,
      description: body.description,
      uom: body.uom,
      target: Number(body.target),
      weightage: newWeightage,
      status: 'Draft'
    });

    return NextResponse.json(goal, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to create goal' }, { status: 500 });
  }
}
