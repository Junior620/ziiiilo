import type { Metadata } from "next";
import { getLocale, getTranslations } from "next-intl/server";
import { CtaSection } from "@/components/layout/CtaSection";
import { OrganizationJsonLd } from "@/components/layout/OrganizationJsonLd";
import { HomeExpertises } from "@/components/sections/home/Expertises";
import { HomeHero } from "@/components/sections/home/Hero";
import { HomeMethod } from "@/components/sections/home/Method";
import { HomePresentation } from "@/components/sections/home/Presentation";
import { HomeRealisations } from "@/components/sections/home/Realisations";
import { HomeWhy } from "@/components/sections/home/Why";
import { IaOfferBlock } from "@/components/sections/ia/IaOfferBlock";
import type { Locale } from "@/i18n/routing";
import { buildMetadata } from "@/lib/seo";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("meta");
  const hero = await getTranslations("home.hero");
  return buildMetadata({
    title: { absolute: t("defaultTitle") },
    description: t("defaultDescription"),
    href: "/",
    // Titre fort des aperçus de partage : le titre du hero (Figma 11:2).
    shareTitle: `${hero("title").replace(/\.$/, "")} | ${t("siteName")}`,
  });
}

/** Accueil : Figma 11:2 (desktop), 22:2 (mobile), 77:7513 (tablette). Ordre des sections §7. */
export default async function HomePage() {
  const locale = (await getLocale()) as Locale;
  return (
    <>
      <OrganizationJsonLd locale={locale} />
      <HomeHero />
      <HomePresentation />
      <HomeExpertises />
      <IaOfferBlock variant="home" />
      <HomeRealisations />
      <HomeWhy />
      <HomeMethod />
      <CtaSection />
    </>
  );
}
