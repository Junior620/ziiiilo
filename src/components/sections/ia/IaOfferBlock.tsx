import { getTranslations } from "next-intl/server";
import { Reveal } from "@/components/motion/text";
import { Button } from "@/components/ui/Button";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { cn } from "@/lib/cn";
import { IaEcosystem, type EcosystemTexts } from "./IaEcosystem";

/**
 * Bloc/Offre IA (525:322 ; desktop 525:87, mobile 525:213) : carte sombre avec badge, titre,
 * description, cinq pastilles et bouton vers la page de l'offre, visuel d'écosystème compact.
 * Placé après les expertises de l'accueil et après l'en-tête de la page Services (§7 v3.2).
 */
export async function IaOfferBlock({
  variant,
  className,
}: {
  variant: "home" | "services";
  className?: string;
}) {
  const t = await getTranslations("ia");
  const chips = t.raw("offer.chips") as string[];
  const titleId = `ia-offer-${variant}`;
  return (
    <section
      aria-labelledby={titleId}
      className={cn(
        // Accueil : prolonge le fond des expertises ; Services : entre l'en-tête et la liste.
        variant === "home" ? "bg-background-subtle pb-64 desktop:pb-120" : "py-32 desktop:pt-64 desktop:pb-0",
        className,
      )}
    >
      <div className="container">
        <Reveal
          as="div"
          className="relative isolate grid items-center gap-32 overflow-hidden rounded-2xl bg-(image:--gradient-hero) p-24 text-text-inverse shadow-lg tablet:p-40 desktop:grid-cols-[minmax(0,1fr)_minmax(0,30rem)] desktop:gap-56 desktop:p-56"
        >
          <span
            aria-hidden
            className="absolute top-[-30%] right-[-10%] -z-10 size-520 rounded-full bg-[radial-gradient(circle,var(--color-primary-brand)_0%,transparent_65%)] opacity-25"
          />
          <div className="flex flex-col items-start gap-20">
            <StatusBadge tone="dark" pulse>
              {t(`offer.${variant}.eyebrow`)}
            </StatusBadge>
            <h2 id={titleId} className="text-h2 text-text-inverse">
              {t(`offer.${variant}.title`)}
            </h2>
            <p className="max-w-[36rem] text-body-l text-text-inverse-muted">{t(`offer.${variant}.text`)}</p>
            <ul className="flex flex-wrap gap-8">
              {chips.map((chip) => (
                <li
                  key={chip}
                  className="rounded-full border border-glass-inverse-border bg-glass-inverse px-14 py-6 text-text-inverse text-label-s"
                >
                  {chip}
                </li>
              ))}
            </ul>
            <Button href="/services/ia-automatisation" variant="inverse" className="w-full tablet:w-auto">
              {t(`offer.${variant}.cta`)}
            </Button>
          </div>
          <IaEcosystem texts={t.raw("ecosystem") as EcosystemTexts} compact className="max-tablet:hidden" />
        </Reveal>
      </div>
    </section>
  );
}
