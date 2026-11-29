import { Sparkles } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { Reveal } from "@/components/motion/text";
import { Button } from "@/components/ui/Button";
import { IconTile } from "@/components/ui/IconTile";
import type { IA_LINKED_ETUDES } from "@/data/ia";

/**
 * Lien offre IA (v3.2, 525:9961 et suivants) : bandeau en fin des études qui relèvent de l'IA
 * (SCPB Commercial, Golden Beans, Prévisions, CocoaTrack), juste avant le pied de page.
 */
export async function IaEtudeLink({ slug }: { slug: (typeof IA_LINKED_ETUDES)[number] }) {
  const t = await getTranslations("ia.etudeLink");
  return (
    <aside aria-labelledby="ia-etude-link" className="bg-background-subtle py-40 desktop:py-56">
      <Reveal
        as="div"
        className="container flex flex-col items-start gap-20 tablet:flex-row tablet:items-center tablet:gap-24"
      >
        <IconTile icon={Sparkles} tone="violet" />
        <div className="flex flex-1 flex-col gap-4">
          <p id="ia-etude-link" className="text-text-primary text-h5">
            {t(`intro.${slug}`)}
          </p>
          <p className="text-text-secondary text-body-m">{t("text")}</p>
        </div>
        <Button href="/services/ia-automatisation" variant="secondary" className="w-full tablet:w-auto">
          {t("cta")}
        </Button>
      </Reveal>
    </aside>
  );
}
