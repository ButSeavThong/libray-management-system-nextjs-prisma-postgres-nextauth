// lib/services/auth/auth.service.ts
import prisma from '@/lib/prisma'; // Make sure this import path is correct
import { hashPassword, verifyPassword, generateToken } from '@/lib/auth-utils';
import { 
  RegisterInput, 
  LoginInput, 
  AuthResponse 
} from './auth.types';

export class AuthService {
  
  // Register a new user
  async register(data: RegisterInput): Promise<AuthResponse> {
    try {
      // Check if user already exists
      const existingUser = await prisma.user.findUnique({
        where: { email: data.email }
      });

      if (existingUser) {
        return {
          success: false,
          message: 'User with this email already exists',
          error: 'EMAIL_ALREADY_EXISTS'
        };
      }

      // Hash password
      const hashedPassword = await hashPassword(data.password);

      // Create new user
      const user = await prisma.user.create({
        data: {
          name: data.name,
          email: data.email,
          password: hashedPassword,
          role: 'USER' // Default role from your schema
        },
        select: {
          id: true,
          name: true,
          email: true,
          role: true,
          createdAt: true
        }
      });

      // Generate JWT token
      const token = generateToken({
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role
      });

      return {
        success: true,
        message: 'Registration successful',
        data: {
          user,
          token
        }
      };

    } catch (error: any) {
      console.error('Registration error:', error);
      return {
        success: false,
        message: 'Registration failed',
        error: error.message || 'UNKNOWN_ERROR'
      };
    }
  }

  // Login user
  async login(data: LoginInput): Promise<AuthResponse> {
    try {
      // Find user by email
      const user = await prisma.user.findUnique({
        where: { email: data.email },
        select: {
          id: true,
          name: true,
          email: true,
          password: true,
          role: true,
          createdAt: true
        }
      });

      if (!user) {
        return {
          success: false,
          message: 'Invalid email or password',
          error: 'INVALID_CREDENTIALS'
        };
      }

      // Verify password
      const isPasswordValid = await verifyPassword(data.password, user.password);
      
      if (!isPasswordValid) {
        return {
          success: false,
          message: 'Invalid email or password',
          error: 'INVALID_CREDENTIALS'
        };
      }

      // Generate JWT token
      const token = generateToken({
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role
      });

      // Remove password from response
      const { password, ...userWithoutPassword } = user;

      return {
        success: true,
        message: 'Login successful',
        data: {
          user: userWithoutPassword,
          token
        }
      };

    } catch (error: any) {
      console.error('Login error:', error);
      return {
        success: false,
        message: 'Login failed',
        error: error.message || 'UNKNOWN_ERROR'
      };
    }
  }

  // Get user profile (protected)
  async getProfile(userId: string) {
    try {
      const user = await prisma.user.findUnique({
        where: { id: userId },
        select: {
          id: true,
          name: true,
          email: true,
          role: true,
          createdAt: true,
          updatedAt: true
        }
      });

      if (!user) {
        return {
          success: false,
          message: 'User not found',
          error: 'USER_NOT_FOUND'
        };
      }

      return {
        success: true,
        message: 'Profile retrieved successfully',
        data: user
      };

    } catch (error: any) {
      console.error('Get profile error:', error);
      return {
        success: false,
        message: 'Failed to get profile',
        error: error.message || 'UNKNOWN_ERROR'
      };
    }
  }
}

// Export singleton instance
export const authService = new AuthService();