"use client";

import type { MouseEvent, ReactNode } from "react";
import { buttonClasses, type ButtonSize, type ButtonVariant } from "@/components/ui/Button";
import { IA_ANCHORS, IA_PRESELECT_EVENT, type IaPreselect } from "@/data/ia";
import { ArrowRight } from "lucide-react";

/**
 * Bouton qui mène au formulaire Projet IA (`#projet-ia`) et y présélectionne un besoin ou un
 * secteur (« Discuter de cette solution », profils, « Étudier mon cas »). Sans JavaScript,
 * c'est une simple ancre ; avec, un événement prévient le formulaire puis la page défile.
 */
export function IaFormLink({
  preselect,
  children,
  variant = "primary",
  size = "M",
  block,
  className,
  "aria-label": ariaLabel,
}: {
  preselect?: IaPreselect;
  children: ReactNode;
  variant?: ButtonVariant;
  size?: ButtonSize;
  block?: boolean;
  className?: string;
  "aria-label"?: string;
}) {
  const onClick = (e: MouseEvent<HTMLAnchorElement>) => {
    const target = document.getElementById(IA_ANCHORS.form);
    if (!target) return;
    e.preventDefault();
    if (preselect)
      window.dispatchEvent(new CustomEvent<IaPreselect>(IA_PRESELECT_EVENT, { detail: preselect }));
    const smooth = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    target.scrollIntoView({ behavior: smooth ? "smooth" : "auto", block: "start" });
    // Le clavier et les lecteurs d'écran reprennent au début du formulaire (`tabIndex={-1}`).
    target.focus({ preventScroll: true });
    history.replaceState(null, "", `#${IA_ANCHORS.form}`);
  };
  return (
    <a
      href={`#${IA_ANCHORS.form}`}
      onClick={onClick}
      aria-label={ariaLabel}
      className={buttonClasses({ variant, size, block, className })}
    >
      <span>{children}</span>
      <ArrowRight
        aria-hidden
        size={size === "L" ? 20 : 18}
        strokeWidth={1.75}
        className="transition-transform duration-200 ease-ui group-hover/button:translate-x-4 group-focus-visible/button:translate-x-4"
      />
    </a>
  );
}
