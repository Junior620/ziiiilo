import { getTranslations } from "next-intl/server";
import { Reveal } from "@/components/motion/text";
import { Button } from "@/components/ui/Button";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { IA_ANCHORS, IA_SECTOR_PARAM, IA_SECTORS } from "@/data/ia";
import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/cn";
import { IaEcosystem, type EcosystemTexts } from "./IaEcosystem";

/**
 * Bloc/Offre IA (525:322 ; desktop 525:87, mobile 525:213) : carte sombre avec badge, titre,
 * description, cinq pastilles et bouton vers la page de l'offre, visuel d'écosystème.
 * Placé après les expertises de l'accueil et après l'en-tête de la page Services (§7 v3.2).
 * Accueil (v3.6, 632:300 / 632:535) : rangée « Votre secteur » sous la carte, 12 liens vers la
 * section Secteurs de la page IA, secteur présélectionné ; aucun indicateur chiffré.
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
          <IaEcosystem texts={t.raw("ecosystem") as EcosystemTexts} className="max-tablet:hidden" />
        </Reveal>
        {variant === "home" && (
          <Reveal as="div" className="flex flex-col gap-14 pt-24 desktop:pt-32">
            <h3 id={`${titleId}-sectors`} className="text-text-primary text-label-l desktop:text-h5">
              {t("offer.sectorsLabel")}
            </h3>
            <ul aria-labelledby={`${titleId}-sectors`} className="flex flex-wrap gap-10">
              {IA_SECTORS.map((id) => (
                <li key={id}>
                  <Link
                    href={{
                      pathname: "/services/ia-automatisation",
                      query: { [IA_SECTOR_PARAM]: id },
                      hash: IA_ANCHORS.sectors,
                    }}
                    className="flex min-h-40 items-center rounded-full border border-border-strong bg-surface-sunken px-16 py-8 font-medium text-text-primary transition-colors duration-200 ease-ui text-body-s hover:border-primary-brand hover:bg-primary-subtle hover:text-primary-default tablet:text-body-m"
                  >
                    {t(`sectors.items.${id}.label`)}
                  </Link>
                </li>
              ))}
            </ul>
          </Reveal>
        )}
      </div>
    </section>
  );
}
