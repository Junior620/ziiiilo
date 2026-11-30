import { Sparkles } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { Reveal } from "@/components/motion/text";
import { Button } from "@/components/ui/Button";
import { IconTile } from "@/components/ui/IconTile";
import type { IA_LINKED_ETUDES, IA_LINKED_SERVICES } from "@/data/ia";

/**
 * Lien vers l'offre IA, en bandeau juste avant le pied de page ou l'appel à l'action :
 * - études qui relèvent de l'IA (v3.2, 525:9961 et suivants) : SCPB Commercial, Golden Beans,
 *   Prévisions, CocoaTrack ;
 * - pages de service voisines (brief SEO du 30/11/2026) : logiciels sur mesure, transformation
 *   digitale, automatisation sans IA. Leur bouton porte un libellé descriptif de l'offre.
 */
export async function IaEtudeLink({
  slug,
  kind = "etude",
}: {
  slug: (typeof IA_LINKED_ETUDES)[number] | (typeof IA_LINKED_SERVICES)[number];
  kind?: "etude" | "service";
}) {
  const t = await getTranslations("ia.etudeLink");
  const titleId = `ia-offer-link-${slug}`;
  return (
    <aside aria-labelledby={titleId} className="bg-background-subtle py-40 desktop:py-56">
      <Reveal
        as="div"
        className="container flex flex-col items-start gap-20 tablet:flex-row tablet:items-center tablet:gap-24"
      >
        <IconTile icon={Sparkles} tone="violet" />
        <div className="flex flex-1 flex-col gap-4">
          <p id={titleId} className="text-text-primary text-h5">
            {t(`intro.${slug}`)}
          </p>
          <p className="text-text-secondary text-body-m">{t(kind === "service" ? "serviceText" : "text")}</p>
        </div>
        <Button href="/services/ia-automatisation" variant="secondary" className="w-full tablet:w-auto">
          {t(kind === "service" ? "serviceCta" : "cta")}
        </Button>
      </Reveal>
    </aside>
  );
}
