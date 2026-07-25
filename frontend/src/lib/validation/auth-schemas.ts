/**
 * Schémas de validation pour les formulaires d'authentification.
 * Toujours valider côté client (UX) ET côté serveur (sécurité réelle) :
 * ce fichier ne remplace jamais la validation Pydantic du backend.
 */
import { z } from "zod";

export const loginSchema = z.object({
  email: z.string().email("Email invalide"),
  password: z.string().min(1, "Mot de passe requis"),
});

export const registerSchema = z
  .object({
    email: z.string().email("Email invalide"),
    fullName: z.string().min(2, "Nom trop court").max(255),
    role: z.enum(["student", "teacher"], {
      required_error: "Veuillez choisir un rôle",
    }),
    password: z
      .string()
      .min(8, "8 caractères minimum")
      .regex(/[A-Z]/, "Doit contenir une majuscule")
      .regex(/[0-9]/, "Doit contenir un chiffre"),
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Les mots de passe ne correspondent pas",
    path: ["confirmPassword"],
  });

export type LoginInput = z.infer<typeof loginSchema>;
export type RegisterInput = z.infer<typeof registerSchema>;
