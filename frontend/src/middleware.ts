/**
 * Middleware Next.js — protection des routes par token.
 *
 * Stratégie :
 * - Le token d'accès est stocké dans localStorage côté client (voir token-storage.ts).
 * - Le middleware Edge ne peut pas lire localStorage → on utilise un cookie léger
 *   "auth_present" (sans valeur sensible) posé côté client au login pour signaler
 *   qu'une session existe.
 * - La vérification réelle (expiration, rôle) est faite par chaque page côté client :
 *   useAuth() pour charger l'utilisateur, RequireRole pour vérifier le rôle exact.
 *   Le middleware ne fait qu'une garde superficielle pour éviter les flashs de
 *   contenu non authentifié.
 */
import { NextRequest, NextResponse } from "next/server";

/** Routes accessibles uniquement quand NON connecté. */
const PUBLIC_ONLY = ["/login", "/register"];

/** Routes nécessitant d'être connecté. */
const PROTECTED_PREFIXES = ["/teacher", "/student", "/admin"];

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const isAuthenticated = !!request.cookies.get("auth_present")?.value;

  const isProtected = PROTECTED_PREFIXES.some((p) => pathname.startsWith(p));
  const isPublicOnly = PUBLIC_ONLY.some((p) => pathname === p);

  // Non connecté → accès refusé aux routes protégées
  if (isProtected && !isAuthenticated) {
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set("redirect", pathname);
    return NextResponse.redirect(loginUrl);
  }

  // Connecté → inutile de revenir sur /login ou /register
  // (redirection par défaut vers /teacher ; le bon espace est ensuite
  // résolu côté client via RequireRole selon le rôle réel de l'utilisateur)
  if (isPublicOnly && isAuthenticated) {
    return NextResponse.redirect(new URL("/teacher", request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/teacher/:path*", "/student/:path*", "/admin/:path*", "/login", "/register"],
};
