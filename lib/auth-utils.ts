// lib/auth-utils.ts
import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';

// Validate JWT_SECRET exists
const JWT_SECRET = process.env.JWT_SECRET;
const JWT_EXPIRES_IN = '7d';

// Throw error if JWT_SECRET is not set (in production)
if (!JWT_SECRET) {
  console.error('WARNING: JWT_SECRET is not set in environment variables');
}

export interface AuthPayload {
  id: string;
  email: string;
  name: string;
  role: string;
}

// Hash password
export async function hashPassword(password: string): Promise<string> {
  const saltRounds = parseInt(process.env.BCRYPT_SALT_ROUNDS || '10');
  return await bcrypt.hash(password, saltRounds);
}

// Verify password
export async function verifyPassword(
  plainPassword: string,
  hashedPassword: string
): Promise<boolean> {
  return await bcrypt.compare(plainPassword, hashedPassword);
}

// Generate JWT token
export function generateToken(user: AuthPayload): string {
  if (!JWT_SECRET) {
    throw new Error('JWT_SECRET is not configured');
  }
  
  return jwt.sign(
    {
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role
    },
    JWT_SECRET,
    { expiresIn: JWT_EXPIRES_IN }
  );
}

// Verify JWT token
export function verifyToken(token: string): AuthPayload | null {
  if (!JWT_SECRET) {
    console.error('JWT_SECRET is not configured');
    return null;
  }
  
  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    
    // Type guard to ensure decoded is an object with required properties
    if (typeof decoded === 'object' && decoded !== null) {
      const payload = decoded as jwt.JwtPayload;
      
      // Check if required properties exist
      if (payload.id && payload.email && payload.name && payload.role) {
        return {
          id: String(payload.id),
          email: String(payload.email),
          name: String(payload.name),
          role: String(payload.role)
        };
      }
    }
    
    console.error('Invalid token payload structure');
    return null;
  } catch (error) {
    console.error('Token verification failed:', error);
    return null;
  }
}

// Extract token from headers
export function extractTokenFromHeader(headers: Headers): string | null {
  const authHeader = headers.get('authorization');
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return null;
  }
  return authHeader.substring(7);
}

// Alternative: Type-safe verify function
export function verifyTokenSafe(token: string): AuthPayload | null {
  if (!JWT_SECRET) {
    console.error('JWT_SECRET is not configured');
    return null;
  }
  
  try {
    const decoded = jwt.verify(token, JWT_SECRET) as any;
    
    // Validate the decoded object has required fields
    if (
      decoded &&
      typeof decoded === 'object' &&
      typeof decoded.id === 'string' &&
      typeof decoded.email === 'string' &&
      typeof decoded.name === 'string' &&
      typeof decoded.role === 'string'
    ) {
      return {
        id: decoded.id,
        email: decoded.email,
        name: decoded.name,
        role: decoded.role
      };
    }
    
    return null;
  } catch (error) {
    console.error('Token verification failed:', error);
    return null;
  }
}