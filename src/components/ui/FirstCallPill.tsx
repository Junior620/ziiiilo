import { cn } from "@/lib/cn";

/**
 * Mention « Premier échange » (§12 ter, v3.6 ; héros Accueil 635:5336 / 635:5339, héros IA
 * 635:5342 / 635:5345, Contact 635:5361 / 635:5365). Depuis v3.7 (§12 quater) : simple ligne de
 * texte gris, sans pastille ni point. Texte court sous 768 px (« … · 30 min »), complet au-delà
 * (« … · sans engagement »). Validé par ZIIIILO le 07/12/2026.
 */
export function FirstCallPill({
  text,
  textShort,
  theme = "dark",
  className,
}: {
  text: string;
  /** Version mobile, sans « sans engagement ». */
  textShort?: string;
  theme?: "dark" | "light";
  className?: string;
}) {
  return (
    <p
      className={cn(
        "font-medium text-body-s",
        theme === "dark" ? "text-text-inverse-muted" : "text-text-secondary",
        className,
      )}
    >
      {textShort ? (
        <>
          <span className="tablet:hidden">{textShort}</span>
          <span className="max-tablet:hidden">{text}</span>
        </>
      ) : (
        text
      )}
    </p>
  );
}
