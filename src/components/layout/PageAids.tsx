"use client";

import { ArrowRight, ArrowUp, MessageCircle, Phone } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useTranslations } from "next-intl";
import { useEffect, useRef, useState } from "react";
import { site } from "@/config/site";
import { Link, usePathname } from "@/i18n/navigation";
import { cn } from "@/lib/cn";
import { whatsappHref } from "@/lib/whatsapp";

/* --- 02 · Barre de lecture : 3 px, dégradé cyan → bleu, sans transition (rAF) --- */
export function ReadingProgress() {
  const t = useTranslations("a11y");
  const bar = useRef<HTMLDivElement>(null);
  useEffect(() => {
    let raf = 0;
    const update = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const p = max > 0 ? Math.min(1, window.scrollY / max) : 0;
      if (bar.current) bar.current.style.transform = `scaleX(${p})`;
      raf = 0;
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      cancelAnimationFrame(raf);
    };
  }, []);
  return (
    <div aria-hidden title={t("readingProgress")} className="fixed inset-x-0 top-0 z-50 h-3">
      <div ref={bar} className="h-full origin-left scale-x-0 bg-(image:--gradient-reading)" />
    </div>
  );
}

/** Vrai au-delà d'un écran de défilement (bouton « haut de page »). */
function useScrollState() {
  const [screen, setScreen] = useState(false);
  useEffect(() => {
    const sync = () => setScreen(window.scrollY > window.innerHeight);
    window.addEventListener("scroll", sync, { passive: true });
    sync();
    return () => window.removeEventListener("scroll", sync);
  }, []);
  return { screen };
}

/**
 * Pages où la barre d'action mobile apparaît (v3.4, 586:81665) : elle remplace le bouton d'appel
 * flottant (§8 n° 11 et n° 17) sur Accueil, Services, Réalisations, Contact et l'offre IA.
 */
const ACTION_PAGES = ["/", "/services", "/realisations", "/contact", "/services/ia-automatisation"];

/* --- 03 · Haut de page + barre d'action mobile (mobile et tablette) --- */
export function FloatingActions() {
  const t = useTranslations("a11y");
  const nav = useTranslations("nav");
  const cta = useTranslations("cta");
  const whatsapp = whatsappHref(cta("whatsappMessage"));
  const reduce = useReducedMotion();
  const pathname = usePathname();
  const { screen } = useScrollState();
  const ring = useRef<SVGCircleElement>(null);
  const [keyboard, setKeyboard] = useState(false);
  const showBar = ACTION_PAGES.includes(pathname) && !keyboard;

  // Masquer la barre quand le clavier virtuel est ouvert
  useEffect(() => {
    const vv = window.visualViewport;
    if (!vv) return;
    const onResize = () => setKeyboard(vv.height < window.innerHeight * 0.75);
    vv.addEventListener("resize", onResize);
    return () => vv.removeEventListener("resize", onResize);
  }, []);

  // Anneau de progression du bouton « haut de page »
  useEffect(() => {
    const C = 2 * Math.PI * 22;
    const update = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const p = max > 0 ? window.scrollY / max : 0;
      if (ring.current) ring.current.style.strokeDashoffset = String(C * (1 - p));
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, []);

  const anim = reduce
    ? { initial: { opacity: 0 }, animate: { opacity: 1 }, exit: { opacity: 0 } }
    : { initial: { opacity: 0, y: 16 }, animate: { opacity: 1, y: 0 }, exit: { opacity: 0, y: 16 } };

  // Sur Contact, « Démarrer un projet » fait défiler jusqu'au formulaire.
  const onContact = pathname === "/contact";
  // Barre étroite (requête de conteneur sur la barre) : sous 21rem de contenu (écran < 378 px),
  // libellés et marges réduits et, avec le bouton WhatsApp (v3.6, 631:2207), « Appeler » ne garde
  // que l'icône ; sans WhatsApp, l'icône seule n'arrive que sous 18rem (écran < 330 px).
  const action =
    "flex h-full items-center justify-center gap-8 rounded-lg px-16 whitespace-nowrap text-label-l @max-[21rem]:gap-6 @max-[21rem]:px-12 @max-[21rem]:text-label-m";

  return (
    <>
      <div
        className={cn(
          "pointer-events-none fixed right-16 z-30 flex flex-col items-end gap-12",
          // Au-dessus de la barre d'action (16 + 64 + 12 px) quand elle est affichée
          showBar
            ? "bottom-[calc(var(--space-16)+var(--space-64)+var(--space-12)+env(safe-area-inset-bottom))] desktop:bottom-[calc(var(--space-16)+env(safe-area-inset-bottom))]"
            : "bottom-[calc(var(--space-16)+env(safe-area-inset-bottom))]",
        )}
      >
        <AnimatePresence>
          {screen && (
            <motion.button
              key="top"
              type="button"
              {...anim}
              transition={{ duration: 0.2, ease: "easeOut" }}
              onClick={() => window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" })}
              aria-label={t("backToTop")}
              // Verre « Barre flottante » (§12 bis)
              className="pointer-events-auto relative flex size-48 items-center justify-center rounded-full glass-bar text-text-primary"
            >
              <svg aria-hidden viewBox="0 0 48 48" className="absolute inset-0 -rotate-90">
                <circle
                  cx="24"
                  cy="24"
                  r="22"
                  fill="none"
                  strokeWidth="2"
                  className="stroke-border-default"
                />
                <circle
                  ref={ring}
                  cx="24"
                  cy="24"
                  r="22"
                  fill="none"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeDasharray={2 * Math.PI * 22}
                  className="stroke-primary-brand"
                />
              </svg>
              <ArrowUp size={20} strokeWidth={1.75} />
            </motion.button>
          )}
        </AnimatePresence>
      </div>

      {/* Barre d'action mobile en verre « Barre flottante » (v3.4) ; le pied de page reçoit
          88 px de marge basse pour ne pas être masqué (globals.css, [data-action-bar]). */}
      <AnimatePresence>
        {showBar && (
          <motion.nav
            key="action-bar"
            data-action-bar
            aria-label={t("actionBar")}
            {...anim}
            transition={{ duration: 0.25, ease: "easeOut" }}
            className="@container fixed inset-x-12 bottom-[calc(var(--space-16)+env(safe-area-inset-bottom))] z-30 mx-auto flex h-64 max-w-[30rem] gap-8 rounded-xl glass-bar p-8 desktop:hidden"
          >
            {whatsapp && (
              <a
                href={whatsapp}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`${t("whatsapp")} ${t("newTab")}`}
                // Icône foncée sur le vert : le blanc de la maquette n'atteint pas 3:1 (§10).
                className="flex h-full w-48 shrink-0 items-center justify-center rounded-lg bg-whatsapp text-text-primary"
              >
                <MessageCircle aria-hidden size={22} strokeWidth={1.75} />
              </a>
            )}
            <a
              href={site.contact.phoneHref}
              aria-label={`${t("call")} : ${site.contact.phone}`}
              className={cn(action, "shrink-0 bg-glass-bar-button text-text-primary")}
            >
              <Phone aria-hidden size={18} strokeWidth={1.75} />
              <span className={whatsapp ? "@max-[21rem]:hidden" : "@max-[18rem]:hidden"}>{nav("call")}</span>
            </a>
            {onContact ? (
              <a
                href="#formulaire"
                className={cn(action, "min-w-0 flex-1 bg-accent-orange text-text-primary")}
              >
                {nav("startProject")}
                <ArrowRight aria-hidden size={18} strokeWidth={1.75} />
              </a>
            ) : (
              <Link
                href="/contact"
                className={cn(action, "min-w-0 flex-1 bg-accent-orange text-text-primary")}
              >
                {nav("startProject")}
                <ArrowRight aria-hidden size={18} strokeWidth={1.75} />
              </Link>
            )}
          </motion.nav>
        )}
      </AnimatePresence>
    </>
  );
}
