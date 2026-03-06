export interface User {
  id: number;
  email: string;
  name: string;
  company?: string;
  phone?: string;
  emailVerified: boolean;
  status: string;
}

export interface AuthResponse {
  token: string;
  tokenType: string;
  refreshToken?: string;
  userId: number;
  email: string;
  name: string;
  emailVerified: boolean;
  /** Solo en registro; para que el monolito cree suscripción y envíe email */
  verificationToken?: string;
  /** Si true, el usuario puede acceder al panel de super admin (/admin). */
  superAdmin?: boolean;
}

export interface RegisterRequest {
  email: string;
  password: string;
  name: string;
  company?: string;
  phone?: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}
