"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";

import {
  IconBook,
  IconCheckCircle,
  IconGraduationCap,
  IconUsers,
} from "@/components/ui/icons";
import * as authService from "@/services/auth-service";

type Role = "teacher" | "student";

interface FieldErrors {
  email?: string;
  fullName?: string;
  password?: string;
  confirmPassword?: string;
  role?: string;
}

function validateForm(
  fullName: string,
  email: string,
  password: string,
  confirmPassword: string,
  role: Role | null
): FieldErrors {
  const errors: FieldErrors = {};
  if (fullName.length < 2) errors.fullName = "Au moins 2 caractères.";
  if (!email.includes("@")) errors.email = "Email invalide.";
  if (password.length < 8) errors.password = "8 caractères minimum.";
  else if (!/[A-Z]/.test(password)) errors.password = "Doit contenir une majuscule.";
  else if (!/[0-9]/.test(password)) errors.password = "Doit contenir un chiffre.";
  if (password !== confirmPassword) errors.confirmPassword = "Les mots de passe ne correspondent pas.";
  if (!role) errors.role = "Veuillez choisir un rôle.";
  return errors;
}

const ROLES: { value: Role; label: string; subtitle: string; icon: typeof IconBook }[] = [
  {
    value: "teacher",
    label: "Enseignant",
    subtitle: "Créez et gérez vos cours",
    icon: IconBook,
  },
  {
    value: "student",
    label: "Étudiant",
    subtitle: "Apprenez à votre rythme",
    icon: IconUsers,
  },
];

export default function RegisterPage() {
  const router = useRouter();

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [role, setRole] = useState<Role | null>(null);
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setServerError(null);

    const errors = validateForm(fullName, email, password, confirmPassword, role);
    setFieldErrors(errors);
    if (Object.keys(errors).length > 0) return;

    setIsLoading(true);
    try {
      await authService.register({
        email,
        fullName,
        password,
        confirmPassword,
        role: role!,
      });
      // Connexion automatique après inscription
      await authService.login({ email, password });
      router.push(role === "teacher" ? "/teacher" : "/student");
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { detail?: string } } })?.response?.data?.detail;
      setServerError(msg ?? "Impossible de créer le compte. Réessayez.");
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-gray-50 px-4 py-12">
      <div className="w-full max-w-md">
        {/* Logo */}
        <div className="mb-8 flex flex-col items-center gap-3">
          <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#0F2E64] shadow-lg">
            <IconGraduationCap className="h-7 w-7 text-amber-400" />
          </span>
          <div className="text-center">
            <h1 className="text-2xl font-bold text-gray-900">Classroom</h1>
            <p className="mt-1 text-sm text-gray-500">Créez votre compte</p>
          </div>
        </div>

        {/* Card */}
        <div className="rounded-2xl bg-white p-8 shadow-sm ring-1 ring-gray-100">
          <form onSubmit={handleSubmit} className="flex flex-col gap-5" noValidate>

            {/* Choix du rôle */}
            <div>
              <p className="mb-2 text-sm font-medium text-gray-700">
                Je suis…
                {fieldErrors.role && (
                  <span className="ml-2 text-xs font-normal text-rose-600">{fieldErrors.role}</span>
                )}
              </p>
              <div className="grid grid-cols-2 gap-3">
                {ROLES.map(({ value, label, subtitle, icon: Icon }) => {
                  const selected = role === value;
                  return (
                    <button
                      key={value}
                      type="button"
                      onClick={() => setRole(value)}
                      className={`relative flex flex-col items-center gap-2 rounded-xl border-2 px-4 py-4 text-center transition-all ${
                        selected
                          ? "border-[#0F2E64] bg-[#0F2E64]/5"
                          : "border-gray-200 hover:border-gray-300 hover:bg-gray-50"
                      }`}
                    >
                      {selected && (
                        <IconCheckCircle className="absolute right-2 top-2 h-4 w-4 text-[#0F2E64]" />
                      )}
                      <span
                        className={`flex h-9 w-9 items-center justify-center rounded-lg ${
                          selected ? "bg-[#0F2E64] text-white" : "bg-gray-100 text-gray-600"
                        }`}
                      >
                        <Icon className="h-5 w-5" />
                      </span>
                      <div>
                        <p
                          className={`text-sm font-semibold ${
                            selected ? "text-[#0F2E64]" : "text-gray-700"
                          }`}
                        >
                          {label}
                        </p>
                        <p className="text-[11px] text-gray-400">{subtitle}</p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Nom complet */}
            <div>
              <label htmlFor="fullName" className="mb-1.5 block text-sm font-medium text-gray-700">
                Nom complet
              </label>
              <input
                id="fullName"
                type="text"
                autoComplete="name"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Marie Dupont"
                className={`w-full rounded-xl border px-3.5 py-2.5 text-sm text-gray-800 shadow-sm placeholder:text-gray-400 focus:outline-none focus:ring-2 ${
                  fieldErrors.fullName
                    ? "border-rose-300 focus:ring-rose-100"
                    : "border-gray-200 focus:border-blue-300 focus:ring-blue-100"
                }`}
              />
              {fieldErrors.fullName && (
                <p className="mt-1 text-xs text-rose-600">{fieldErrors.fullName}</p>
              )}
            </div>

            {/* Email */}
            <div>
              <label htmlFor="email" className="mb-1.5 block text-sm font-medium text-gray-700">
                Adresse email
              </label>
              <input
                id="email"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="vous@exemple.com"
                className={`w-full rounded-xl border px-3.5 py-2.5 text-sm text-gray-800 shadow-sm placeholder:text-gray-400 focus:outline-none focus:ring-2 ${
                  fieldErrors.email
                    ? "border-rose-300 focus:ring-rose-100"
                    : "border-gray-200 focus:border-blue-300 focus:ring-blue-100"
                }`}
              />
              {fieldErrors.email && (
                <p className="mt-1 text-xs text-rose-600">{fieldErrors.email}</p>
              )}
            </div>

            {/* Mot de passe */}
            <div>
              <label htmlFor="password" className="mb-1.5 block text-sm font-medium text-gray-700">
                Mot de passe
              </label>
              <input
                id="password"
                type="password"
                autoComplete="new-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className={`w-full rounded-xl border px-3.5 py-2.5 text-sm text-gray-800 shadow-sm placeholder:text-gray-400 focus:outline-none focus:ring-2 ${
                  fieldErrors.password
                    ? "border-rose-300 focus:ring-rose-100"
                    : "border-gray-200 focus:border-blue-300 focus:ring-blue-100"
                }`}
              />
              {fieldErrors.password ? (
                <p className="mt-1 text-xs text-rose-600">{fieldErrors.password}</p>
              ) : (
                <p className="mt-1 text-xs text-gray-400">8 caractères min., 1 majuscule, 1 chiffre</p>
              )}
            </div>

            {/* Confirmation */}
            <div>
              <label
                htmlFor="confirmPassword"
                className="mb-1.5 block text-sm font-medium text-gray-700"
              >
                Confirmer le mot de passe
              </label>
              <input
                id="confirmPassword"
                type="password"
                autoComplete="new-password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="••••••••"
                className={`w-full rounded-xl border px-3.5 py-2.5 text-sm text-gray-800 shadow-sm placeholder:text-gray-400 focus:outline-none focus:ring-2 ${
                  fieldErrors.confirmPassword
                    ? "border-rose-300 focus:ring-rose-100"
                    : "border-gray-200 focus:border-blue-300 focus:ring-blue-100"
                }`}
              />
              {fieldErrors.confirmPassword && (
                <p className="mt-1 text-xs text-rose-600">{fieldErrors.confirmPassword}</p>
              )}
            </div>

            {/* Erreur serveur */}
            {serverError && (
              <p className="rounded-lg bg-rose-50 px-3.5 py-2.5 text-sm text-rose-700">
                {serverError}
              </p>
            )}

            {/* Bouton */}
            <button
              type="submit"
              disabled={isLoading}
              className="mt-1 w-full rounded-xl bg-[#0F2E64] py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#123a80] disabled:opacity-60"
            >
              {isLoading ? "Création du compte…" : "Créer mon compte"}
            </button>
          </form>

          <p className="mt-5 text-center text-sm text-gray-500">
            Déjà un compte ?{" "}
            <Link href="/login" className="font-medium text-[#0F2E64] hover:underline">
              Se connecter
            </Link>
          </p>
        </div>
      </div>
    </main>
  );
}
