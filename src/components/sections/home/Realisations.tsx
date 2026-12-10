import { getTranslations } from "next-intl/server";
import { CompactRealisationCard, RealisationCard } from "@/components/cards/RealisationCard";
import { SectionHeader } from "@/components/layout/SectionHeader";
import { Button } from "@/components/ui/Button";
import { CarouselControls } from "@/components/ui/CarouselControls";
import { RingMotif } from "@/components/ui/RingMotif";
import { getFeaturedRealisations, getRealisations } from "@/data/realisations";

/** Visuels des cartes vedettes, exportés de Figma (101:2089, 317:1238, 243:88, 283:88). */
export const CARD_IMAGES: Record<string, string> = {
  fleetrent: "/media/realisations/fleetrent-carte.webp",
  cocoatrack: "/media/realisations/cocoatrack-carte.webp",
  "ste-scpb": "/media/realisations/ste-scpb-carte.webp",
  "ninety-one-foot-academy": "/media/realisations/ninety-one-foot-academy-carte.webp",
};

/**
 * « Autres réalisations » de l'accueil : 4 au plus, le reste est dans le portfolio (bouton
 * « Voir nos réalisations »), choix du 02/12/2026. Projets en ligne ou en production qui
 * complètent les vedettes (data et IA, santé, export B2B), plus le second produit ZIIIILO.
 */
const HOME_OTHERS = [
  "previsions-cacao-robusta",
  "institut-africain-du-medicament",
  "golden-beans",
  "doccloud",
] as const;

/**
 * Section : Nos réalisations (Figma 12:305 desktop, 22:283 mobile) : 4 réalisations mises en avant
 * (cartes vedettes), 4 autres en cartes compactes (carrousel sur mobile et tablette, rangée de 4
 * sur desktop), mention des maquettes et lien vers le portfolio.
 * Les cartes masquées (`published: false`, ex. CocoaTrack sans accord) disparaissent d'elles-mêmes.
 */
export async function HomeRealisations() {
  const t = await getTranslations("home.realisations");
  const p = await getTranslations("portfolio");
  const a11y = await getTranslations("a11y");
  const featured = getFeaturedRealisations();
  const all = getRealisations();
  const others = HOME_OTHERS.flatMap((slug) => all.filter((r) => r.slug === slug && !r.featured));

  return (
    <section
      aria-labelledby="realisations-title"
      className="relative isolate overflow-hidden bg-(image:--gradient-dark-section) py-64 text-text-inverse desktop:py-120"
    >
      <RingMotif className="absolute top-[-5%] right-[-40%] -z-10 size-520 opacity-10 desktop:right-[-12%] desktop:h-[56rem] desktop:w-[56rem]" />
      <div className="container flex flex-col gap-28 desktop:gap-56">
        <SectionHeader
          id="realisations-title"
          theme="dark"
          eyebrow={t("eyebrow")}
          title={t("title")}
          description={t("description")}
          descriptionClassName="hidden tablet:block"
        />

        <div className="flex flex-col gap-48 desktop:gap-80">
          <div className="flex flex-col gap-16 desktop:gap-24">
            <h3 className="text-text-inverse-muted text-label-l">{t("featured")}</h3>
            <ul className="grid gap-24 desktop:grid-cols-2">
              {featured.map((r, i) => {
                const key = `items.${r.slug}` as const;
                return (
                  <li key={r.slug} className="flex">
                    <RealisationCard
                      realisation={r}
                      image={CARD_IMAGES[r.slug]}
                      imageAlt={p(`${key}.imageAlt`)}
                      typeBadge={p(`${key}.typeBadge`)}
                      extraBadge={p.has(`${key}.extraBadge`) ? p(`${key}.extraBadge`) : undefined}
                      statutLabel={p(`statuts.${r.statut}`)}
                      domains={p(`${key}.domains`)}
                      description={p(`${key}.description`)}
                      ctaLabel={p(`cta.${p(`${key}.cta`)}`)}
                      visitLabel={p("cta.visiterSite")}
                      newTabLabel={a11y("newTab")}
                      headingLevel="h4"
                      priority={i === 0}
                      className="w-full"
                    />
                  </li>
                );
              })}
            </ul>
          </div>

          {/* Carrousel aimanté sur mobile (contrôles sous la liste) et tablette (à droite du titre) ;
              rangée de 4 sur desktop, sans contrôles. */}
          <div className="grid gap-y-24 tablet:grid-cols-[minmax(0,1fr)_auto] tablet:items-end tablet:gap-x-24">
            <h3 className="text-text-inverse-muted text-label-l">{t("others")}</h3>
            <CarouselControls
              targetId="realisations-autres"
              count={others.length}
              labels={t.raw("carousel") as { previous: string; next: string; position: string }}
              className="order-last tablet:order-none desktop:hidden"
            />
            <ul
              id="realisations-autres"
              className="scrollbar-none flex min-w-0 snap-x snap-mandatory gap-16 overflow-x-auto max-tablet:-mx-(--container-gutter) max-tablet:scroll-px-(--container-gutter) max-tablet:px-(--container-gutter) tablet:col-span-2 desktop:grid desktop:grid-cols-4 desktop:gap-24 desktop:overflow-visible"
            >
              {others.map((r) => (
                <li
                  key={r.slug}
                  className="flex w-[min(20rem,85vw)] shrink-0 snap-start tablet:w-[calc((100%_-_var(--space-16))/2)] desktop:w-auto"
                >
                  <CompactRealisationCard
                    realisation={r}
                    domains={p(`items.${r.slug}.domains`)}
                    description={p(`items.${r.slug}.short`)}
                    linkLabel={p("cta.voirRealisation")}
                    className="w-full"
                  />
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="flex flex-col-reverse gap-24 desktop:flex-row desktop:items-center desktop:justify-between desktop:gap-32">
          <p className="max-w-[45rem] text-text-inverse-muted text-body-xs">{t("note")}</p>
          <Button href="/realisations" variant="inverse-outline" className="w-full desktop:w-auto">
            {t("all")}
          </Button>
        </div>
      </div>
    </section>
  );
}
