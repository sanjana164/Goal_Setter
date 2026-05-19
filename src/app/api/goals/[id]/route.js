import { NextResponse } from 'next/server';
import connectToDatabase from '@/lib/mongodb';
import Goal from '@/models/Goal';
import { decrypt } from '@/lib/auth';

export async function DELETE(request, { params }) {
  try {
    const token = request.cookies.get('token')?.value;
    if (!token) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    const user = await decrypt(token);

    const { id } = params;

    await connectToDatabase();

    const goal = await Goal.findById(id);
    if (!goal) {
      return NextResponse.json({ error: 'Goal not found' }, { status: 404 });
    }

    // RBAC: Admin can delete any goals, Employee can only delete their own draft/pending goals.
    if (user.role === 'Admin') {
      await Goal.findByIdAndDelete(id);
      return NextResponse.json({ success: true });
    }

    if (goal.employeeId.toString() !== user.userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
    }

    if (goal.status === 'Approved') {
      return NextResponse.json({ error: 'Cannot delete approved goals' }, { status: 403 });
    }

    await Goal.findByIdAndDelete(id);
    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to delete goal' }, { status: 500 });
  }
}
