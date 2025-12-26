// lib/services/auth/auth.types.ts
export interface RegisterInput {
  name: string;
  email: string;
  password: string;
}

export interface LoginInput {
  email: string;
  password: string;
}

export interface AuthResponse {
  success: boolean;
  message: string;
  data?: {
    user: {
      id: string;
      name: string;
      email: string;
      role: string;
      createdAt: Date;
    };
    token: string;
  };
  error?: string;
}

export interface UserSession {
  id: string;
  email: string;
  name: string;
  role: string;
  iat?: number;
  exp?: number;
}