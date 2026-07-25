import Link from "next/link";

import { Badge } from "@/components/ui/Badge";
import {
  IconChevronRight,
  IconGraduationCap,
  IconLayers,
} from "@/components/ui/icons";
import type { Course } from "@/types/course";

/** Palette de dégradés utilisée en couverture quand le cours n'a pas d'image. */
const GRADIENTS = [
  "from-blue-600 to-blue-800",
  "from-violet-600 to-indigo-800",
  "from-amber-500 to-orange-700",
  "from-emerald-600 to-teal-800",
  "from-rose-500 to-pink-800",
  "from-sky-600 to-cyan-800",
];

function gradientFor(id: number): string {
  return GRADIENTS[id % GRADIENTS.length];
}

function initials(title: string): string {
  return title
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase())
    .join("");
}

interface CourseCardBaseProps {
  course: Course;
  href: string;
  /** Contenu additionnel affiché dans le pied de carte (ex : progression, modules). */
  footer?: React.ReactNode;
  /** Étiquette d'état affichée en haut à droite de la couverture. */
  statusBadge?: React.ReactNode;
}

export function CourseCard({ course, href, footer, statusBadge }: CourseCardBaseProps) {
  const coverUrl = course.cover_image_url;

  return (
    <Link
      href={href}
      className="group flex flex-col overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-gray-100 transition-all hover:-translate-y-0.5 hover:shadow-md"
    >
      <div
        className={`relative flex h-32 items-center justify-center bg-gradient-to-br ${gradientFor(
          course.id
        )} bg-cover bg-center`}
        style={coverUrl ? { backgroundImage: `url(${coverUrl})` } : undefined}
      >
        {!coverUrl && (
          <span className="text-3xl font-bold tracking-wide text-white/90">
            {initials(course.title) || <IconGraduationCap className="h-8 w-8" />}
          </span>
        )}
        <div className="absolute inset-0 bg-black/0 transition-colors group-hover:bg-black/10" />
        {statusBadge && <div className="absolute right-3 top-3">{statusBadge}</div>}
      </div>

      <div className="flex flex-1 flex-col p-5">
        <h3 className="line-clamp-2 text-base font-semibold text-gray-900">
          {course.title}
        </h3>
        <p className="mt-1.5 line-clamp-2 flex-1 text-sm text-gray-500">
          {course.description || "Aucune description pour ce cours."}
        </p>

        <div className="mt-4 border-t border-gray-100 pt-4">
          {footer ?? (
            <span className="inline-flex items-center gap-1.5 text-sm text-gray-400">
              <IconLayers className="h-4 w-4" />
              Cours
            </span>
          )}
        </div>

        <div className="mt-3 flex items-center justify-between">
          <span className="text-xs text-gray-400">
            Mis à jour le{" "}
            {new Date(course.updated_at).toLocaleDateString("fr-FR", {
              day: "2-digit",
              month: "short",
              year: "numeric",
            })}
          </span>
          <span className="inline-flex items-center gap-0.5 text-sm font-medium text-blue-700 opacity-0 transition-opacity group-hover:opacity-100">
            Ouvrir <IconChevronRight className="h-4 w-4" />
          </span>
        </div>
      </div>
    </Link>
  );
}

export { Badge };
