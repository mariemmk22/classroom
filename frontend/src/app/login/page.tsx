"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState, type FormEvent, Suspense } from "react";

import { IconBook, IconGraduationCap, IconUsers } from "@/components/ui/icons";
import * as authService from "@/services/auth-service";

function DASHBOARD_PATH(role: string) {
  if (role === "admin") return "/admin";
  if (role === "teacher") return "/teacher";
  return "/student";
}

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectTo = searchParams.get("redirect");

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Étape MFA (uniquement si le compte l'a activé)
  const [tempToken, setTempToken] = useState<string | null>(null);
  const [mfaCode, setMfaCode] = useState("");

  async function redirectAfterAuth() {
    const user = await authService.getCurrentUser();
    router.push(redirectTo || DASHBOARD_PATH(user.role));
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setIsLoading(true);

    try {
      const result = await authService.login({ email, password });
      if (result.mfa_required && result.temp_token) {
        setTempToken(result.temp_token);
      } else {
        await redirectAfterAuth();
      }
    } catch {
      setError("Email ou mot de passe incorrect.");
    } finally {
      setIsLoading(false);
    }
  }

  async function handleMfaSubmit(e: FormEvent) {
    e.preventDefault();
    if (!tempToken) return;
    setError(null);
    setIsLoading(true);

    try {
      await authService.verifyMfa(tempToken, mfaCode);
      await redirectAfterAuth();
    } catch {
      setError("Code MFA invalide ou expiré.");
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div className="w-full max-w-md">
      {/* Logo */}
      <div className="mb-8 flex flex-col items-center gap-3">
        <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#0F2E64] shadow-lg">
          <IconGraduationCap className="h-7 w-7 text-amber-400" />
        </span>
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-900">Classroom</h1>
          <p className="mt-1 text-sm text-gray-500">
            {tempToken ? "Vérification en deux étapes" : "Connectez-vous à votre espace"}
          </p>
        </div>
      </div>

      {/* Card */}
      <div className="rounded-2xl bg-white p-8 shadow-sm ring-1 ring-gray-100">
        {tempToken ? (
          <form onSubmit={handleMfaSubmit} className="flex flex-col gap-5">
            <div className="rounded-xl bg-blue-50 px-4 py-3 text-sm text-blue-700">
              Entrez le code à 6 chiffres généré par votre application d&apos;authentification.
            </div>
            <div>
              <label htmlFor="mfaCode" className="mb-1.5 block text-sm font-medium text-gray-700">
                Code de vérification
              </label>
              <input
                id="mfaCode"
                type="text"
                inputMode="numeric"
                maxLength={6}
                autoFocus
                required
                value={mfaCode}
                onChange={(e) => setMfaCode(e.target.value)}
                placeholder="123456"
                className="w-full rounded-xl border border-gray-200 px-3.5 py-2.5 text-center text-lg tracking-[0.4em] text-gray-800 shadow-sm placeholder:tracking-normal placeholder:text-gray-400 focus:border-blue-300 focus:outline-none focus:ring-2 focus:ring-blue-100"
              />
            </div>
            {error && (
              <p className="rounded-lg bg-rose-50 px-3.5 py-2.5 text-sm text-rose-700">{error}</p>
            )}
            <button
              type="submit"
              disabled={isLoading}
              className="w-full rounded-xl bg-[#0F2E64] py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#123a80] disabled:opacity-60"
            >
              {isLoading ? "Vérification…" : "Vérifier le code"}
            </button>
            <button
              type="button"
              onClick={() => {
                setTempToken(null);
                setMfaCode("");
                setError(null);
              }}
              className="text-center text-sm text-gray-400 hover:text-gray-600"
            >
              ← Retour
            </button>
          </form>
        ) : (
          <form onSubmit={handleSubmit} className="flex flex-col gap-5">
            <div>
              <label htmlFor="email" className="mb-1.5 block text-sm font-medium text-gray-700">
                Adresse email
              </label>
              <input
                id="email"
                type="email"
                autoComplete="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="vous@exemple.com"
                className="w-full rounded-xl border border-gray-200 px-3.5 py-2.5 text-sm text-gray-800 shadow-sm placeholder:text-gray-400 focus:border-blue-300 focus:outline-none focus:ring-2 focus:ring-blue-100"
              />
            </div>

            <div>
              <label htmlFor="password" className="mb-1.5 block text-sm font-medium text-gray-700">
                Mot de passe
              </label>
              <input
                id="password"
                type="password"
                autoComplete="current-password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full rounded-xl border border-gray-200 px-3.5 py-2.5 text-sm text-gray-800 shadow-sm placeholder:text-gray-400 focus:border-blue-300 focus:outline-none focus:ring-2 focus:ring-blue-100"
              />
            </div>

            {error && (
              <p className="rounded-lg bg-rose-50 px-3.5 py-2.5 text-sm text-rose-700">{error}</p>
            )}

            <button
              type="submit"
              disabled={isLoading}
              className="mt-1 w-full rounded-xl bg-[#0F2E64] py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#123a80] disabled:opacity-60"
            >
              {isLoading ? "Connexion…" : "Se connecter"}
            </button>
          </form>
        )}

        {!tempToken && (
          <p className="mt-5 text-center text-sm text-gray-500">
            Pas encore de compte ?{" "}
            <Link href="/register" className="font-medium text-[#0F2E64] hover:underline">
              Créer un compte
            </Link>
          </p>
        )}
      </div>

      {/* Espaces disponibles */}
      {!tempToken && (
        <div className="mt-6 grid grid-cols-2 gap-3">
          <div className="flex items-center gap-2.5 rounded-xl border border-dashed border-gray-200 bg-white px-4 py-3">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
              <IconBook className="h-4 w-4" />
            </span>
            <div>
              <p className="text-xs font-semibold text-gray-700">Enseignant</p>
              <p className="text-[11px] text-gray-400">Gérez vos cours</p>
            </div>
          </div>
          <div className="flex items-center gap-2.5 rounded-xl border border-dashed border-gray-200 bg-white px-4 py-3">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-amber-50 text-amber-600">
              <IconUsers className="h-4 w-4" />
            </span>
            <div>
              <p className="text-xs font-semibold text-gray-700">Étudiant</p>
              <p className="text-[11px] text-gray-400">Apprenez à votre rythme</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function LoginPage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-gray-50 px-4 py-12">
      <Suspense>
        <LoginForm />
      </Suspense>
    </main>
  );
}
