"use client";

import { useRef, type KeyboardEvent } from "react";

/**
 * Navigation clavier des onglets (motif ARIA « tabs », activation automatique) : flèches,
 * Début et Fin déplacent le focus et sélectionnent l'onglet. Partagé par le sélecteur de
 * secteur et les démonstrations de la page IA.
 */
export function useTabKeys<T extends string>(ids: readonly T[], active: T, select: (id: T) => void) {
  const refs = useRef(new Map<T, HTMLButtonElement>());
  const onKeyDown = (e: KeyboardEvent<HTMLButtonElement>) => {
    const i = ids.indexOf(active);
    const next: Record<string, number> = {
      ArrowRight: i + 1,
      ArrowDown: i + 1,
      ArrowLeft: i - 1,
      ArrowUp: i - 1,
      Home: 0,
      End: ids.length - 1,
    };
    if (!(e.key in next)) return;
    e.preventDefault();
    const id = ids[(next[e.key] + ids.length) % ids.length];
    select(id);
    const tab = refs.current.get(id);
    tab?.focus();
    tab?.scrollIntoView({ block: "nearest", inline: "nearest" });
  };
  const register = (id: T) => (el: HTMLButtonElement | null) => {
    if (el) refs.current.set(id, el);
    else refs.current.delete(id);
  };
  return { onKeyDown, register };
}
