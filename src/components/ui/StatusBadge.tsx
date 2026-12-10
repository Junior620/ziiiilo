import { cn } from "@/lib/cn";

/**
 * Statut (Figma Badge 4:565) rendu en ligne de méta depuis v3.7 (10/12/2026, §12 quater) : texte
 * gris, sans fond, sans contour ni point. Deux statuts voisins sont séparés par un point médian
 * (`.status-meta`, globals.css). La couleur suit la surface : gris clair sur fond sombre quand
 * `tone="dark"`, `dark` ou un parent `data-surface="dark"`, gris moyen sinon.
 * `tone` et `pulse` restent acceptés pour ne pas changer les appels : seul « dark » compte.
 */
export type BadgeTone = "available" | "development" | "planned" | "product" | "neutral" | "teal" | "dark";

export function StatusBadge({
  tone,
  children,
  dark,
  className,
}: {
  tone: BadgeTone;
  children: React.ReactNode;
  /** Ancien point pulsant : sans effet depuis v3.7. */
  pulse?: boolean;
  /** Posé sur un fond sombre sans `tone="dark"` ni parent `data-surface="dark"`. */
  dark?: boolean;
  className?: string;
}) {
  const onDark = dark ?? tone === "dark";
  return (
    <span
      className={cn(
        "status-meta inline-flex w-fit shrink-0 items-center font-medium whitespace-nowrap text-body-s",
        onDark
          ? "text-text-inverse-muted"
          : "text-text-secondary in-data-[surface=dark]:text-text-inverse-muted",
        className,
      )}
    >
      {children}
    </span>
  );
}
