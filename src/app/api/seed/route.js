import { NextResponse } from 'next/server';
import connectToDatabase from '@/lib/mongodb';
import User from '@/models/User';
import bcrypt from 'bcryptjs';

export async function GET() {
  try {
    await connectToDatabase();
    
    // Check if seeded
    const count = await User.countDocuments();
    if (count > 0) {
      return NextResponse.json({ message: 'Database already seeded' });
    }

    const salt = await bcrypt.genSalt(10);
    const password = await bcrypt.hash('password123', salt);

    // Create Admin
    const admin = await User.create({
      name: 'Admin User',
      email: 'admin@atomquest.com',
      password,
      role: 'Admin',
    });

    // Create Manager
    const manager = await User.create({
      name: 'Manager User',
      email: 'manager@atomquest.com',
      password,
      role: 'Manager',
    });

    // Create Employee assigned to Manager
    const employee = await User.create({
      name: 'Employee User',
      email: 'employee@atomquest.com',
      password,
      role: 'Employee',
      managerId: manager._id,
    });

    // Create another employee for testing shared goals
    const employee2 = await User.create({
      name: 'Employee Two',
      email: 'employee2@atomquest.com',
      password,
      role: 'Employee',
      managerId: manager._id,
    });

    return NextResponse.json({ 
      message: 'Database seeded successfully',
      users: [
        { email: admin.email, role: admin.role },
        { email: manager.email, role: manager.role },
        { email: employee.email, role: employee.role },
        { email: employee2.email, role: employee2.role },
      ]
    });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: 'Failed to seed database' }, { status: 500 });
  }
}
