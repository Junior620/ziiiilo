import { cn } from "@/lib/cn";

/**
 * Pastille « Premier échange » (§12 ter, v3.6 ; héros Accueil 635:5336 / 635:5339, héros IA
 * 635:5342 / 635:5345, Contact 635:5361 / 635:5365). Point cyan, texte court sous 768 px
 * (« … · 30 min »), complet au-delà (« … · sans engagement »). Validé par ZIIIILO le 07/12/2026.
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
        "inline-flex w-fit items-center gap-8 rounded-full border px-14 py-8 font-medium text-body-s",
        theme === "dark"
          ? "border-glass-inverse-border bg-glass-inverse text-text-inverse"
          : "border-primary-default/25 bg-primary-default/8 text-text-primary",
        className,
      )}
    >
      <span aria-hidden className="size-8 shrink-0 rounded-full bg-accent-cyan" />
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
