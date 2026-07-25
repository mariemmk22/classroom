export type UserRole = "student" | "teacher" | "admin";

export interface User {
  id: number;
  email: string;
  full_name: string | null;
  is_active: boolean;
  role: UserRole;
  mfa_enabled: boolean;
}

/** Réponse de /auth/login : soit des tokens directement, soit une étape MFA. */
export interface LoginResult {
  mfa_required: boolean;
  access_token: string | null;
  refresh_token: string | null;
  temp_token: string | null;
  token_type: string;
}

export interface AuthTokens {
  access_token: string;
  refresh_token: string;
  token_type: string;
}

export interface MfaEnableResult {
  secret: string;
  qr_code_url: string;
}
