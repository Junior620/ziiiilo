"use client";

import { ArrowLeft, ArrowRight } from "lucide-react";
import { useReducedMotion } from "motion/react";
import { useCallback, useEffect, useState } from "react";
import { cn } from "@/lib/cn";

/**
 * Contrôles d'un carrousel à défilement aimanté (Figma 586:80901, v3.4) : précédent, suivant et
 * pagination en verre « Carte sur fond sombre ». La liste reste défilable au doigt ; la position
 * est annoncée aux lecteurs d'écran (« Solution 1 sur 8 »). `targetId` = id de la liste.
 * Libellés fournis par la page (rendue côté serveur) : `position` contient {current} et {total}.
 * Quand plusieurs cartes tiennent à l'écran, seules les positions atteignables sont comptées
 * (8 cartes, 3 visibles : 6 positions), recalculées au redimensionnement.
 */
export function CarouselControls({
  targetId,
  count,
  labels,
  className,
}: {
  targetId: string;
  count: number;
  labels: { previous: string; next: string; position: string };
  className?: string;
}) {
  const reduce = useReducedMotion();
  const [index, setIndex] = useState(0);
  const [stops, setStops] = useState(count);

  const list = useCallback(() => document.getElementById(targetId), [targetId]);

  useEffect(() => {
    const el = list();
    if (!el) return;
    let raf = 0;
    const update = () => {
      raf = 0;
      const pad = parseFloat(getComputedStyle(el).paddingLeft) || 0;
      const items = Array.from(el.children) as HTMLElement[];
      if (!items.length) return;
      // Positions atteignables : cartes dont le bord gauche peut venir au début de la liste, plus la fin.
      const max = el.scrollWidth - el.clientWidth;
      const reachable = Math.min(
        items.length,
        items.filter((item) => item.offsetLeft - pad < max - 2).length + 1,
      );
      let best = 0;
      items.slice(0, reachable).forEach((item, i) => {
        const d = Math.abs(item.offsetLeft - pad - el.scrollLeft);
        if (d < Math.abs(items[best].offsetLeft - pad - el.scrollLeft)) best = i;
      });
      // En fin de course, la dernière carte peut ne pas atteindre le bord gauche.
      if (el.scrollLeft >= max - 2) best = reachable - 1;
      setStops(reachable);
      setIndex(best);
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    el.addEventListener("scroll", onScroll, { passive: true });
    const resize = new ResizeObserver(onScroll);
    resize.observe(el);
    return () => {
      el.removeEventListener("scroll", onScroll);
      resize.disconnect();
      cancelAnimationFrame(raf);
    };
  }, [list]);

  const go = (next: number) => {
    const el = list();
    const item = el?.children[next] as HTMLElement | undefined;
    if (!el || !item) return;
    const pad = parseFloat(getComputedStyle(el).paddingLeft) || 0;
    el.scrollTo({ left: item.offsetLeft - pad, behavior: reduce ? "auto" : "smooth" });
    setIndex(next);
  };

  const button =
    "glass-dark flex size-44 items-center justify-center rounded-full text-text-inverse transition-opacity duration-200 disabled:opacity-40";

  return (
    <div className={cn("flex items-center justify-center gap-12", className)}>
      <button
        type="button"
        onClick={() => go(index - 1)}
        disabled={index === 0}
        aria-controls={targetId}
        aria-label={labels.previous}
        className={button}
      >
        <ArrowLeft aria-hidden size={20} strokeWidth={1.75} />
      </button>
      <div className="flex items-center gap-6 rounded-full glass-dark px-14 py-12">
        {Array.from({ length: stops }, (_, i) => (
          <span
            key={i}
            aria-hidden
            className={cn(
              "h-6 rounded-full transition-[width,background-color] duration-200",
              i === index ? "w-18 bg-accent-cyan" : "w-6 bg-inverse-outline",
            )}
          />
        ))}
        <span aria-live="polite" className="sr-only">
          {labels.position.replace("{current}", String(index + 1)).replace("{total}", String(stops))}
        </span>
      </div>
      <button
        type="button"
        onClick={() => go(index + 1)}
        disabled={index >= stops - 1}
        aria-controls={targetId}
        aria-label={labels.next}
        className={button}
      >
        <ArrowRight aria-hidden size={20} strokeWidth={1.75} />
      </button>
    </div>
  );
}
