import { NextResponse } from 'next/server';
import connectToDatabase from '@/lib/mongodb';
import Goal from '@/models/Goal';
import CheckIn from '@/models/CheckIn';
import User from '@/models/User';
import { decrypt } from '@/lib/auth';

export async function GET(request) {
  try {
    const token = request.cookies.get('token')?.value;
    if (!token) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    const user = await decrypt(token);

    await connectToDatabase();

    let userFilter = {};
    let employeeIds = [];

    if (user.role === 'Admin') {
      // Admin sees everything
      const allUsers = await User.find({});
      employeeIds = allUsers.map(u => u._id);
    } else if (user.role === 'Manager') {
      // Manager sees their team
      const teamMembers = await User.find({ managerId: user.userId });
      employeeIds = teamMembers.map(u => u._id);
    } else {
      // Employee sees only themselves
      employeeIds = [user.userId];
    }

    const goals = await Goal.find({ employeeId: { $in: employeeIds } }).populate('employeeId', 'name department');
    const goalIds = goals.map(g => g._id);
    const checkins = await CheckIn.find({ goalId: { $in: goalIds } });

    // 1. Goal Status Distribution & Completion
    let completedGoals = 0;
    let notStarted = 0;
    let onTrack = 0;

    // To determine a goal's latest status, look at its most recent check-in
    goals.forEach(goal => {
      const goalCheckins = checkins.filter(c => c.goalId.toString() === goal._id.toString());
      if (goalCheckins.length === 0) {
        notStarted++;
      } else {
        // Sort by quarter theoretically, but for simplicity just take the latest created
        const latestCheckin = goalCheckins.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))[0];
        if (latestCheckin.progressStatus === 'Completed') completedGoals++;
        else if (latestCheckin.progressStatus === 'Not Started') notStarted++;
        else onTrack++;
      }
    });

    // 2. Quarterly Progress Analytics (Assuming we want average completion % per quarter)
    // For simplicity, we just count how many checkins were submitted per quarter
    const quarterly = { Q1: 0, Q2: 0, Q3: 0, Q4: 0 };
    checkins.forEach(c => {
      if (quarterly[c.quarter] !== undefined && c.checkInStatus === 'Reviewed') {
        quarterly[c.quarter]++;
      }
    });

    // 3. Department/Team Performance (Mocked aggregation by counting approved goals per dept/manager)
    // Group goals by department if available, else by manager's team
    const departmentPerformance = {};
    goals.forEach(g => {
      // Using employee name or mock department for chart purposes
      const dept = g.employeeId?.department || 'General';
      if (!departmentPerformance[dept]) departmentPerformance[dept] = 0;
      if (g.status === 'Approved') departmentPerformance[dept]++;
    });

    // 4. Shared Goal Analytics
    const sharedGoalsCount = goals.filter(g => g.isSharedGoal).length;

    return NextResponse.json({
      role: user.role,
      distribution: {
        completed: completedGoals,
        onTrack: onTrack,
        notStarted: notStarted,
      },
      completionRate: goals.length ? Math.round((completedGoals / goals.length) * 100) : 0,
      quarterly: [quarterly.Q1, quarterly.Q2, quarterly.Q3, quarterly.Q4],
      departmentPerformance,
      totalGoals: goals.length,
      sharedGoalsCount
    });

  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: 'Failed to fetch analytics' }, { status: 500 });
  }
}
