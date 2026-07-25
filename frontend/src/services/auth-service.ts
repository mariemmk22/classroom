import { apiClient } from "@/lib/api-client";
import { setTokens, clearTokens } from "@/lib/token-storage";
import type { LoginInput, RegisterInput } from "@/lib/validation/auth-schemas";
import type { AuthTokens, LoginResult, MfaEnableResult, User } from "@/types/auth";

/** Cookie léger lu par le middleware Edge pour détecter une session active. */
function setAuthCookie() {
  if (typeof document !== "undefined") {
    document.cookie = "auth_present=1; path=/; SameSite=Lax";
  }
}

function clearAuthCookie() {
  if (typeof document !== "undefined") {
    document.cookie = "auth_present=; path=/; max-age=0; SameSite=Lax";
  }
}

/**
 * Étape 1 de la connexion.
 * - Si le MFA n'est pas activé pour ce compte : les tokens sont déjà valides,
 *   on les enregistre immédiatement.
 * - Si le MFA est activé : aucun token n'est utilisable pour accéder aux
 *   ressources ; il faut appeler `verifyMfa` avec le `temp_token` renvoyé.
 */
export async function login(credentials: LoginInput): Promise<LoginResult> {
  const { data } = await apiClient.post<LoginResult>("/auth/login", credentials);
  if (!data.mfa_required && data.access_token && data.refresh_token) {
    setTokens(data.access_token, data.refresh_token);
    setAuthCookie();
  }
  return data;
}

/** Étape 2 de la connexion (uniquement si `login` a renvoyé mfa_required: true). */
export async function verifyMfa(tempToken: string, code: string): Promise<AuthTokens> {
  const { data } = await apiClient.post<AuthTokens>("/auth/mfa/verify", {
    temp_token: tempToken,
    code,
  });
  setTokens(data.access_token, data.refresh_token);
  setAuthCookie();
  return data;
}

export async function register(payload: RegisterInput): Promise<User> {
  const { data } = await apiClient.post<User>("/auth/register", {
    email: payload.email,
    full_name: payload.fullName,
    password: payload.password,
    role: payload.role,
  });
  return data;
}

export async function getCurrentUser(): Promise<User> {
  const { data } = await apiClient.get<User>("/users/me");
  return data;
}

/** Active le MFA pour l'utilisateur connecté et renvoie le secret + l'URL du QR code. */
export async function enableMfa(): Promise<MfaEnableResult> {
  const { data } = await apiClient.post<MfaEnableResult>("/users/me/mfa/enable");
  return data;
}

export async function disableMfa(): Promise<User> {
  const { data } = await apiClient.post<User>("/users/me/mfa/disable");
  return data;
}

export function logout(): void {
  clearTokens();
  clearAuthCookie();
}
