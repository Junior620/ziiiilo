"use client";

import {
  ArrowRight,
  Compass,
  Globe,
  Layers,
  PenTool,
  Smartphone,
  TrendingUp,
  Workflow,
  Wrench,
  type LucideIcon,
} from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";

/** Les 8 services du méga-menu, dans l'ordre Figma (588:10738), avec leur pictogramme. */
const ITEMS: readonly { slug: string; icon: LucideIcon }[] = [
  { slug: "sites-web", icon: Globe },
  { slug: "applications-mobiles", icon: Smartphone },
  { slug: "logiciels-sur-mesure", icon: Layers },
  { slug: "transformation-digitale", icon: TrendingUp },
  { slug: "ui-ux-design", icon: PenTool },
  { slug: "automatisation-integration", icon: Workflow },
  { slug: "conseil-architecture", icon: Compass },
  { slug: "maintenance-evolution", icon: Wrench },
];

export const MEGA_MENU_ID = "mega-menu-services";

/**
 * Méga-menu Services (desktop) : Figma 588:10736, aperçu 588:42767, §12 bis v3.4.
 * Panneau en verre « Panneau clair » sous l'en-tête : 8 services, carte « IA & Automatisation »,
 * lien « Voir tous les services ». L'ouverture (survol, focus) et la fermeture (Échap, clic
 * extérieur, 200 ms après la sortie du survol) sont gérées par l'en-tête.
 */
export function MegaMenu({ open, onNavigate }: { open: boolean; onNavigate: () => void }) {
  const t = useTranslations("nav.mega");
  const reduce = useReducedMotion();

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          id={MEGA_MENU_ID}
          role="region"
          aria-label={t("label")}
          className="absolute top-[calc(100%+var(--space-8))] left-1/2 z-10 w-[min(55.625rem,calc(100vw-var(--space-40)))] -translate-x-1/2 rounded-xl glass-panel p-20"
          initial={reduce ? { opacity: 0 } : { opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={reduce ? { opacity: 0 } : { opacity: 0, y: -8 }}
          transition={{ duration: reduce ? 0.15 : 0.2, ease: "easeOut" }}
        >
          <div className="grid grid-cols-[minmax(0,1fr)_15.5rem] gap-16">
            <ul className="grid grid-cols-2 gap-x-8 gap-y-4">
              {ITEMS.map(({ slug, icon: Icon }) => (
                <li key={slug}>
                  <Link
                    href={{ pathname: "/services/[slug]", params: { slug } }}
                    onClick={onNavigate}
                    className="flex gap-12 rounded-md p-12 transition-colors duration-200 hover:bg-primary-subtle focus-visible:bg-primary-subtle"
                  >
                    <span
                      aria-hidden
                      className="flex size-40 shrink-0 items-center justify-center rounded-md bg-primary-soft text-primary-default"
                    >
                      <Icon size={20} strokeWidth={1.75} />
                    </span>
                    <span className="flex min-w-0 flex-col gap-2">
                      <span className="text-text-primary text-h5">{t(`items.${slug}.title`)}</span>
                      <span className="text-text-secondary text-body-s">{t(`items.${slug}.text`)}</span>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>

            {/* À la une : offre IA & Automatisation (588:10807) */}
            <Link
              href="/services/ia-automatisation"
              onClick={onNavigate}
              className="group/ia flex flex-col items-start gap-10 self-start rounded-lg bg-(image:--gradient-mega-ia) p-20"
            >
              <span className="flex items-center gap-8 rounded-full glass-dark px-12 py-6 text-text-accent-on-dark text-label-s">
                <span aria-hidden className="size-6 rounded-full bg-current" />
                {t("ia.badge")}
              </span>
              <span className="font-display text-h4 text-text-inverse">{t("ia.title")}</span>
              <span className="text-text-inverse-muted text-body-s">{t("ia.text")}</span>
              <span className="flex items-center gap-6 text-text-accent-on-dark text-label-m">
                {t("ia.cta")}
                <ArrowRight
                  aria-hidden
                  size={16}
                  strokeWidth={1.75}
                  className="transition-transform duration-200 ease-ui group-hover/ia:translate-x-4"
                />
              </span>
            </Link>
          </div>

          <div className="mt-16 flex items-center justify-between gap-16 border-t border-border-default px-12 pt-12">
            <p className="text-text-secondary text-body-s">{t("footer")}</p>
            <Link
              href="/services"
              onClick={onNavigate}
              className="group/all flex items-center gap-6 rounded-sm text-text-link text-label-m"
            >
              {t("all")}
              <ArrowRight
                aria-hidden
                size={16}
                strokeWidth={1.75}
                className="transition-transform duration-200 ease-ui group-hover/all:translate-x-4"
              />
            </Link>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
