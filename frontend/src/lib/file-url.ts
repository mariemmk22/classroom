/**
 * Le backend sert deux types de fichiers depuis le disque local :
 *
 * 1. Fichiers PUBLICS (images de couverture) :
 *    - Le backend renvoie directement `cover_image_url` (ex: "/static/...")
 *      dans les objets `Course`. Utiliser `course.cover_image_url` tel quel.
 *
 * 2. Fichiers PRIVÉS (vidéos / documents de leçons) :
 *    - Passent par l'endpoint protégé ci-dessous (Bearer token), qui renvoie
 *      directement les octets du fichier (pas une redirection). Le frontend
 *      les récupère via fetch() + Authorization, puis en fait un blob URL
 *      local pour l'utiliser en `src` de `<video>`/`<canvas>` (pdf.js).
 *    → voir useLeconFileUrl() pour la récupération + le rafraîchissement.
 *
 * (Une intégration MinIO existe dans le backend pour une migration future
 * vers du stockage objet, mais n'est pas active : ce flux local reste la
 * seule source de vérité pour l'instant.)
 */
import { env } from "@/config/env";

const API_BASE = env.NEXT_PUBLIC_API_URL.replace(/\/$/, "");

/**
 * Construit l'URL de l'endpoint backend qui sert le fichier d'une leçon
 * (vidéo/document), protégé par authentification.
 *
 * Route : GET /api/v1/courses/{courseId}/modules/{moduleId}/chapitres/{chapitreId}/lecons/{leconId}/file
 */
export function getLeconFileUrlEndpoint(
  courseId: number,
  moduleId: number,
  chapitreId: number,
  leconId: number
): string {
  return `${API_BASE}/courses/${courseId}/modules/${moduleId}/chapitres/${chapitreId}/lecons/${leconId}/file`;
}
