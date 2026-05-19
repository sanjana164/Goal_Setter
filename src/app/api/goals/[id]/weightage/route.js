import { NextResponse } from 'next/server';
import connectToDatabase from '@/lib/mongodb';
import Goal from '@/models/Goal';
import { decrypt } from '@/lib/auth';

export async function PATCH(request, { params }) {
  try {
    const token = request.cookies.get('token')?.value;
    if (!token) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    const user = await decrypt(token);

    const { id } = params;
    const { weightage } = await request.json();

    if (Number(weightage) < 10) {
      return NextResponse.json({ error: 'Minimum weightage is 10%' }, { status: 400 });
    }

    await connectToDatabase();

    const goal = await Goal.findOneAndUpdate(
      { _id: id, employeeId: user.userId, status: 'Draft' }, // Only allow edits on Drafts
      { weightage: Number(weightage) },
      { new: true }
    );

    if (!goal) {
      return NextResponse.json({ error: 'Goal not found or cannot be edited' }, { status: 404 });
    }

    return NextResponse.json(goal);
  } catch (error) {
    return NextResponse.json({ error: 'Failed to update weightage' }, { status: 500 });
  }
}
