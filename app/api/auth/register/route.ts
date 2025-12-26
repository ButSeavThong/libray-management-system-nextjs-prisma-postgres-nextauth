// app/api/auth/register/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { authService } from '@/lib/services/auth/auth.service';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    
    // Basic validation
    if (!body.name || !body.email || !body.password) {
      return NextResponse.json(
        {
          success: false,
          message: 'Missing required fields: name, email, password',
          error: 'VALIDATION_ERROR'
        },
        { status: 400 }
      );
    }

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(body.email)) {
      return NextResponse.json(
        {
          success: false,
          message: 'Invalid email format',
          error: 'INVALID_EMAIL'
        },
        { status: 400 }
      );
    }

    // Validate password length
    if (body.password.length < 6) {
      return NextResponse.json(
        {
          success: false,
          message: 'Password must be at least 6 characters',
          error: 'WEAK_PASSWORD'
        },
        { status: 400 }
      );
    }

    // Validate name length
    if (body.name.trim().length < 2) {
      return NextResponse.json(
        {
          success: false,
          message: 'Name must be at least 2 characters',
          error: 'INVALID_NAME'
        },
        { status: 400 }
      );
    }

    // Call auth service
    const result = await authService.register({
      name: body.name.trim(),
      email: body.email.toLowerCase().trim(),
      password: body.password
    });

    if (!result.success) {
      return NextResponse.json(
        result,
        { status: 400 }
      );
    }

    // Return success response
    return NextResponse.json(result, { status: 201 });

  } catch (error: any) {
    console.error('Register API error:', error);
    return NextResponse.json(
      {
        success: false,
        message: 'Internal server error',
        error: 'INTERNAL_ERROR'
      },
      { status: 500 }
    );
  }
}