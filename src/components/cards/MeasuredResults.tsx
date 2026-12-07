import { useTranslations } from "next-intl";
import { Reveal } from "@/components/motion/text";
import { getMeasuredResults } from "@/data/measured-results";
import { cn } from "@/lib/cn";

/**
 * Encart/Résultats mesurés (633:10595, §12 ter v3.6) : en fin d'étude de cas, jusqu'à trois
 * indicateurs (valeur, libellé, période, méthode) et la source. Ne rend rien tant que
 * `src/data/measured-results.ts` n'a pas de mesures complètes avec l'accord écrit du client
 * (instance masquée dans l'étude Prévisions, 633:13510).
 */
export function MeasuredResults({ slug, className }: { slug: string; className?: string }) {
  const t = useTranslations("measuredResults");
  const indicators = getMeasuredResults(slug);
  if (!indicators) return null;
  const titleId = `${slug}-resultats-mesures`;
  return (
    <section
      aria-labelledby={titleId}
      className={cn(
        "flex flex-col gap-20 rounded-xl border border-primary-brand/20 bg-primary-subtle p-20 tablet:p-32",
        className,
      )}
    >
      <p className="text-overline text-primary-default">{t("eyebrow")}</p>
      <h3 id={titleId} className="text-text-primary text-h3">
        {t("title")}
      </h3>
      <ul className="grid gap-16 tablet:grid-cols-3">
        {indicators.map((it, i) => (
          <Reveal
            as="li"
            key={it.label}
            delay={i * 80}
            className="flex flex-col gap-6 rounded-lg bg-surface-default p-20"
          >
            <span className="text-stat text-text-primary">{it.value}</span>
            <span className="text-text-primary text-label-l">{it.label}</span>
            <span className="text-text-secondary text-body-xs">{t("period", { period: it.period })}</span>
            <span className="text-text-secondary text-body-xs">{t("method", { method: it.method })}</span>
          </Reveal>
        ))}
      </ul>
      <p className="text-text-secondary text-body-xs">{t("source")}</p>
    </section>
  );
}
