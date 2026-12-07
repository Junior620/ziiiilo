import { Lightbulb } from "lucide-react";
import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { ReadingProgress } from "@/components/layout/PageAids";
import { ProductHero } from "@/components/produits/parts";
import { IaEcosystem, type EcosystemTexts } from "@/components/sections/ia/IaEcosystem";
import { IaFormLink } from "@/components/sections/ia/IaPreselect";
import {
  IaConstat,
  IaDemonstrations,
  IaFaq,
  IaMethod,
  IaProfiles,
  IaProjectCta,
  IaRealisations,
  IaSectors,
  IaSolutions,
  IaTechnologies,
  IaTrust,
  IaUseCases,
} from "@/components/sections/ia/IaSections";
import { Deliverables, type DeliverablesTexts } from "@/components/sections/services/Deliverables";
import { Button } from "@/components/ui/Button";
import { FirstCallPill } from "@/components/ui/FirstCallPill";
import { Breadcrumb } from "@/components/ui/Misc";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { IA_ANCHORS } from "@/data/ia";
import { buildMetadata } from "@/lib/seo";

export async function generateMetadata(): Promise<Metadata> {
  // Comme les autres pages : titre et chapô affichés pour l'Open Graph ; le title et la
  // description de recherche viennent de `seo.service-ia-automatisation` (buildMetadata).
  const t = await getTranslations("ia.hero");
  return buildMetadata({
    title: t("title"),
    description: t("lead"),
    href: "/services/ia-automatisation",
  });
}

/**
 * Offre « IA & Automatisation » (docs/DESIGN.md §7 v3.2) : Figma desktop 508:32074, mobile
 * 523:26110, tablette = mobile élargi. Hero (texte du brief SEO du 30/11/2026) → constat →
 * pour qui → cas d'usage → solutions → secteurs → démonstrations (données fictives) → méthode
 * → technologies → réalisations → confiance → questions → CTA et formulaire Projet IA.
 * Aucun chiffre de productivité, aucun agent autonome.
 */
export default async function IaAutomationPage() {
  const t = await getTranslations("ia");
  const nav = await getTranslations("nav");
  const a11y = await getTranslations("a11y");
  const cta = await getTranslations("cta");

  return (
    <>
      <ReadingProgress />
      <ProductHero
        breadcrumb={
          <Breadcrumb
            theme="dark"
            label={a11y("breadcrumb")}
            items={[
              { label: nav("home"), href: "/" },
              { label: nav("services"), href: "/services" },
              { label: t("breadcrumb") },
            ]}
          />
        }
        badges={
          <StatusBadge tone="dark" pulse>
            <span className="tablet:hidden">{t("hero.badgeShort")}</span>
            <span className="max-tablet:hidden">{t("hero.badge")}</span>
          </StatusBadge>
        }
        title={t("hero.title")}
        lead={t("hero.lead")}
        leadShort={t("hero.leadShort")}
        actions={
          <div className="flex flex-col gap-20">
            <div className="flex flex-col gap-12 tablet:flex-row">
              <IaFormLink variant="inverse" size="L" className="w-full tablet:w-auto">
                {t("hero.primary")}
              </IaFormLink>
              <Button
                externalHref={`#${IA_ANCHORS.solutions}`}
                variant="inverse-outline"
                icon={null}
                className="w-full tablet:w-auto"
              >
                {t("hero.secondary")}
              </Button>
            </div>
            <FirstCallPill text={cta("firstCallPill")} textShort={cta("firstCallPillShort")} />
            <p className="flex max-w-[36rem] items-start gap-12 rounded-lg border border-glass-inverse-border bg-glass-inverse px-16 py-14 text-text-inverse text-body-s">
              <Lightbulb
                aria-hidden
                size={18}
                strokeWidth={1.75}
                className="mt-2 shrink-0 text-accent-orange"
              />
              <span className="tablet:hidden">{t("hero.noteShort")}</span>
              <span className="max-tablet:hidden">{t("hero.note")}</span>
            </p>
          </div>
        }
        visual={<IaEcosystem texts={t.raw("ecosystem") as EcosystemTexts} />}
      />
      <IaConstat />
      <IaProfiles />
      <IaUseCases />
      <IaSolutions />
      <IaSectors />
      <IaDemonstrations />
      <IaMethod />
      <IaTechnologies />
      <IaRealisations />
      <IaTrust />
      {/* Ce que vous recevez (v3.6, 636:1241) : entre la confiance et la FAQ, donc avant le CTA */}
      <Deliverables texts={t.raw("receive") as DeliverablesTexts} />
      <IaFaq />
      <IaProjectCta />
    </>
  );
}
