"use client";

import { Info } from "lucide-react";
import { useEffect, useId, useRef, useState } from "react";
import { IconTile } from "@/components/ui/IconTile";
import { IA_DEFAULT_SECTOR, IA_SECTOR_PARAM, IA_SECTORS, type IaSector } from "@/data/ia";
import { cn } from "@/lib/cn";
import { SECTOR_ICONS, USE_CASE_ICONS } from "./icons";
import { IaFormLink } from "./IaPreselect";
import { useTabKeys } from "./IaTabs";

export type SectorTexts = {
  listLabel: string;
  useCases: string;
  warning: string;
  cta: string;
  items: Record<IaSector, { label: string; cases: string[] }>;
};

/**
 * Sélecteur/Secteur IA (516:2711) : 12 secteurs en onglets (liste verticale en desktop, rangée
 * défilante en mobile et tablette), panneau de trois cas d'usage, mention obligatoire « pistes,
 * faisabilité après audit » et bouton qui présélectionne le secteur dans le formulaire.
 */
export function IaSectorSelector({ texts }: { texts: SectorTexts }) {
  const uid = useId();
  const [active, setActive] = useState<IaSector>(IA_DEFAULT_SECTOR);
  const { onKeyDown, register } = useTabKeys(IA_SECTORS, active, setActive);
  const sector = texts.items[active];
  const tabId = (id: IaSector) => `${uid}-tab-${id}`;
  const list = useRef<HTMLDivElement>(null);

  // Présélection depuis l'URL, lue après l'hydratation (image suivante, URL à jour même après
  // une navigation côté client) pour garder la page statique.
  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      const wanted = new URLSearchParams(window.location.search).get(IA_SECTOR_PARAM);
      const id = IA_SECTORS.find((sector) => sector === wanted);
      if (!id) return;
      setActive(id);
      // Rangée défilante (mobile, tablette) : amène l'onglet choisi en vue sans déplacer la page.
      const tab = document.getElementById(tabId(id));
      const row = list.current;
      if (tab && row && row.scrollWidth > row.clientWidth) {
        row.scrollLeft = tab.offsetLeft - row.offsetLeft;
      }
    });
    return () => cancelAnimationFrame(frame);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- lecture unique au montage
  }, []);

  return (
    <div className="grid gap-24 desktop:grid-cols-[minmax(0,20rem)_minmax(0,1fr)] desktop:gap-32">
      <div
        ref={list}
        role="tablist"
        aria-label={texts.listLabel}
        className="scrollbar-none flex gap-8 overflow-x-auto max-desktop:-mx-(--container-gutter) max-desktop:px-(--container-gutter) desktop:flex-col desktop:gap-4"
      >
        {IA_SECTORS.map((id) => {
          const selected = id === active;
          const Icon = SECTOR_ICONS[id];
          return (
            <button
              key={id}
              ref={register(id)}
              id={tabId(id)}
              type="button"
              role="tab"
              aria-selected={selected}
              aria-controls={`${uid}-panel`}
              tabIndex={selected ? 0 : -1}
              onClick={() => setActive(id)}
              onKeyDown={onKeyDown}
              className={cn(
                "flex min-h-touch shrink-0 items-center gap-12 rounded-full border px-16 text-left whitespace-nowrap transition-colors duration-200 ease-ui text-label-m",
                "desktop:rounded-md desktop:px-16 desktop:py-10",
                selected
                  ? "border-primary-brand bg-primary-subtle text-primary-default"
                  : "border-border-strong bg-surface-default text-text-secondary hover:bg-surface-sunken hover:text-text-primary desktop:border-transparent desktop:bg-transparent",
              )}
            >
              <Icon aria-hidden size={18} strokeWidth={1.75} className="hidden shrink-0 desktop:block" />
              {texts.items[id].label}
            </button>
          );
        })}
      </div>

      <div
        id={`${uid}-panel`}
        role="tabpanel"
        aria-labelledby={tabId(active)}
        className="flex flex-col gap-20 self-start rounded-xl border border-border-default bg-surface-default p-20 shadow-sm tablet:p-32 desktop:gap-24"
      >
        <div className="flex items-center gap-16">
          <IconTile icon={SECTOR_ICONS[active]} />
          <div className="flex flex-col gap-4">
            <p className="text-overline text-primary-default">{texts.useCases}</p>
            <h3 className="text-h4 text-text-primary">{sector.label}</h3>
          </div>
        </div>
        <ol className="grid gap-12 tablet:grid-cols-3 tablet:gap-16">
          {sector.cases.map((useCase, i) => {
            const Icon = USE_CASE_ICONS[i];
            return (
              <li
                key={useCase}
                className="flex flex-col gap-12 rounded-lg bg-background-muted p-16 tablet:p-20"
              >
                <span className="flex items-center gap-8 text-text-muted text-label-s">
                  <Icon aria-hidden size={18} strokeWidth={1.75} className="text-primary-default" />
                  {String(i + 1).padStart(2, "0")}
                </span>
                <span className="font-medium text-text-primary text-body-m">{useCase}</span>
              </li>
            );
          })}
        </ol>
        <p className="flex items-start gap-12 rounded-md bg-warning-subtle px-16 py-12 text-text-primary text-body-s">
          <Info aria-hidden size={18} strokeWidth={1.75} className="mt-2 shrink-0 text-warning-default" />
          {texts.warning}
        </p>
        <IaFormLink preselect={{ sector: active }} className="w-full tablet:w-fit">
          {texts.cta}
        </IaFormLink>
      </div>
    </div>
  );
}
