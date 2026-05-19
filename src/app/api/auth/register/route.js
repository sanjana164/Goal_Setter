import { NextResponse } from 'next/server';
import connectToDatabase from '@/lib/mongodb';
import User from '@/models/User';
import bcrypt from 'bcryptjs';
import { encrypt } from '@/lib/auth';

export async function POST(request) {
  try {
    const { name, email, password, role, managerId } = await request.json();

    if (!name || !email || !password) {
      return NextResponse.json({ error: 'Please provide all required fields' }, { status: 400 });
    }

    await connectToDatabase();

    // Check if user already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return NextResponse.json({ error: 'User with this email already exists' }, { status: 400 });
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    const userObj = {
      name,
      email,
      password: hashedPassword,
      role: role || 'Employee',
    };

    if (managerId) {
      userObj.managerId = managerId;
    }

    const user = await User.create(userObj);

    // Create JWT
    const payload = {
      userId: user._id.toString(),
      role: user.role,
      email: user.email,
      name: user.name,
    };
    
    const token = await encrypt(payload);

    // Set cookie
    const response = NextResponse.json({ success: true, user: payload }, { status: 201 });
    response.cookies.set({
      name: 'token',
      value: token,
      httpOnly: true,
      path: '/',
      sameSite: 'lax',
      secure: process.env.NODE_ENV === 'production',
    });

    return response;
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: 'Server error during registration' }, { status: 500 });
  }
}
