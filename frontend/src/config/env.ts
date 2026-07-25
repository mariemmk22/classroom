/**
 * Validation stricte des variables d'environnement au démarrage.
 * Si une variable requise manque ou est invalide, l'app plante immédiatement
 * plutôt que de tourner avec une config incorrecte en production.
 */
import { z } from "zod";

const envSchema = z.object({
  NEXT_PUBLIC_API_URL: z.string().url(),
  NODE_ENV: z.enum(["development", "production", "test"]).default("development"),
});

const parsed = envSchema.safeParse({
  NEXT_PUBLIC_API_URL: process.env.NEXT_PUBLIC_API_URL,
  NODE_ENV: process.env.NODE_ENV,
});

if (!parsed.success) {
  console.error(
    "❌ Variables d'environnement invalides :",
    parsed.error.flatten().fieldErrors
  );
  throw new Error("Configuration d'environnement invalide.");
}

export const env = parsed.data;
