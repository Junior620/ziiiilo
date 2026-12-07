import { Check } from "lucide-react";
import { SectionHeader } from "@/components/layout/SectionHeader";
import { Reveal } from "@/components/motion/text";
import { cn } from "@/lib/cn";

export type DeliverablesTexts = {
  eyebrow: string;
  title: string;
  description: string;
  items: string[];
  note: string;
};

/**
 * Section « Ce que vous recevez » (§12 ter, v3.6 ; desktop 636:202 à 636:1241, mobile 636:1377 à
 * 636:2248) : en-tête à gauche (30rem), 5 ou 6 livrables propres au service à droite, séparés par
 * un filet, puis une note. Sur les 9 pages de service, avant la FAQ (avant le CTA sur la page IA).
 * Le titre garde une espace insécable avant son dernier mot (contenu) pour éviter les orphelins.
 */
export function Deliverables({
  texts,
  id = "recevez",
  className,
}: {
  texts: DeliverablesTexts;
  id?: string;
  className?: string;
}) {
  const titleId = `${id}-title`;
  return (
    <section id={id} aria-labelledby={titleId} className={cn("py-64 desktop:py-120", className)}>
      <div className="container flex flex-col gap-24 desktop:flex-row desktop:items-start desktop:gap-96">
        <SectionHeader
          id={titleId}
          eyebrow={texts.eyebrow}
          title={texts.title}
          description={texts.description}
          className="desktop:w-[30rem] desktop:shrink-0"
        />
        <div className="flex min-w-0 flex-1 flex-col gap-20">
          <ul className="flex flex-col">
            {texts.items.map((item, i) => (
              <Reveal
                as="li"
                key={item}
                delay={i * 70}
                className="flex items-center gap-14 border-b border-border-default py-12 text-body-l font-medium text-text-primary tablet:py-16"
              >
                <span
                  aria-hidden
                  className="flex size-32 shrink-0 items-center justify-center rounded-full bg-accent-cyan-wash text-primary-default"
                >
                  <Check size={16} strokeWidth={2} />
                </span>
                {item}
              </Reveal>
            ))}
          </ul>
          <p className="text-text-secondary text-body-s">{texts.note}</p>
        </div>
      </div>
    </section>
  );
}
