export interface RegisterRequest {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
}

export interface RegisterResponse {
  token: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface LoginResponse {
  accessToken: string;
  refreshToken: string;
  isVerified: boolean;
}

export interface VerifyEmailRequest {
  email: string;
  code: string;
}

export interface ApiResponse<T> {
  data: T;
  meta?: {
    name?: string;
    description?: string;
    website?: string;
    location?: string;
    email?: string;
  };
}