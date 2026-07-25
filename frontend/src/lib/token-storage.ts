/**
 * Stockage des tokens d'authentification.
 *
 * ⚠️ SÉCURITÉ : localStorage est vulnérable au XSS. Pour une vraie
 * application en production, il est fortement recommandé de faire gérer
 * les tokens par des cookies httpOnly + Secure + SameSite définis par le
 * backend, plutôt que de les manipuler en JS côté client.
 * Ce fichier centralise l'accès aux tokens pour pouvoir migrer facilement
 * vers cette approche plus tard sans toucher au reste du code.
 */

const ACCESS_TOKEN_KEY = "access_token";
const REFRESH_TOKEN_KEY = "refresh_token";

const isBrowser = typeof window !== "undefined";

export function getAccessToken(): string | null {
  if (!isBrowser) return null;
  return window.localStorage.getItem(ACCESS_TOKEN_KEY);
}

export function getRefreshToken(): string | null {
  if (!isBrowser) return null;
  return window.localStorage.getItem(REFRESH_TOKEN_KEY);
}

export function setTokens(accessToken: string, refreshToken: string): void {
  if (!isBrowser) return;
  window.localStorage.setItem(ACCESS_TOKEN_KEY, accessToken);
  window.localStorage.setItem(REFRESH_TOKEN_KEY, refreshToken);
}

export function clearTokens(): void {
  if (!isBrowser) return;
  window.localStorage.removeItem(ACCESS_TOKEN_KEY);
  window.localStorage.removeItem(REFRESH_TOKEN_KEY);
}
