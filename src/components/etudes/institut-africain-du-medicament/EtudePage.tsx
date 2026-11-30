import {
  Accessibility,
  Bot,
  Cloud,
  Compass,
  Database,
  EyeOff,
  FileText,
  Globe,
  GraduationCap,
  LayoutGrid,
  Lock,
  Mail,
  PanelsTopLeft,
  PenTool,
  Search,
  Send,
  ShieldCheck,
  Sparkles,
  ToggleRight,
  Users,
  Zap,
  type LucideIcon,
} from "lucide-react";
import { getTranslations } from "next-intl/server";
import { CtaSection } from "@/components/layout/CtaSection";
import { ReadingProgress } from "@/components/layout/PageAids";
import { Short } from "@/components/produits/parts";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { getRealisation, STATUTS_ACTIFS } from "@/data/realisations";
import { EtudeHero, EtudeSection, HeroActions, Note } from "../_b3/kit";
import {
  BrowserFrame,
  DevicesVisual,
  PlainFeatures,
  ResultBlock,
  SchemaFlow,
  TechRows,
  type Capture,
  type Item,
} from "../_b3/parts";

/**
 * Institut Africain du Médicament (IAM) : Figma desktop 612:87, mobile 612:992 (v3.5, 12 sections).
 * Plateforme institutionnelle bilingue ; captures réelles desktop du 30/11/2026 (610:87). Aucune
 * capture mobile officielle : le hero montre l'ordinateur seul. Périmètre : inscriptions avec
 * certificats, Observatoire et dons en ligne = phase ultérieure ; scores Lighthouse = seuils de
 * contrôle, pas des résultats publiés.
 */

const SLUG = "institut-africain-du-medicament";
const MEDIA = `/media/etudes/${SLUG}`;
const capture = (name: string) => ({ src: `${MEDIA}/${name}.webp`, width: 1536, height: 735 });

const BESOIN_ICONS: LucideIcon[] = [GraduationCap, Compass, Users, PenTool];
const REALISATION_ICONS: LucideIcon[] = [LayoutGrid, GraduationCap, Search, Send];
const SCHEMA_ICONS: LucideIcon[] = [Users, Database, Globe];
const EDITORIAL_ICONS: LucideIcon[] = [PenTool, ShieldCheck, Mail];
const PREUVE_ICONS: LucideIcon[] = [ShieldCheck, EyeOff, ToggleRight];
const ASSISTANT_ICONS: LucideIcon[] = [FileText, Database, Sparkles];
const ARCHI_ICONS: LucideIcon[] = [PanelsTopLeft, Database, Bot, Mail, ShieldCheck, Cloud];
const QUALITY_ICONS: LucideIcon[] = [Zap, Accessibility, ShieldCheck, Lock];

type Head = {
  eyebrow: string;
  title: string;
  description: string;
  descriptionShort?: string;
};

export default async function EtudePage() {
  const t = await getTranslations(`etude-${SLUG}`);
  const statuts = await getTranslations("portfolio.statuts");
  const realisation = getRealisation(SLUG);
  const siteUrl = realisation?.siteUrl ?? "https://iam-afrique.org";

  const hero = t.raw("hero") as Record<string, string> & { badges: string[] };
  const besoin = t.raw("besoin") as Head & { items: Item[]; note: string };
  const real = t.raw("realisation") as Head & { items: Item[]; note: string };
  const prio = t.raw("priorites") as Head & { capture: Capture };
  const acad = t.raw("academie") as Head & { capture: Capture };
  const edit = t.raw("editorial") as Head & {
    schemaLabel: string;
    schemaLabelShort?: string;
    schema: Item[];
    items: Item[];
  };
  const preuve = t.raw("preuve") as Head & { items: Item[] };
  const assistant = t.raw("assistant") as Head & { items: Item[] };
  const archi = t.raw("architecture") as Head & {
    rows: { title: string; titleShort?: string; chips: string[] }[];
    note: string;
    noteShort?: string;
  };
  const qual = t.raw("qualite") as Head & { items: Item[]; note: string };
  const res = t.raw("resultat") as Head & {
    items: string[];
    line: string;
    visuals: string;
    visualsShort?: string;
    action: string;
    note: string;
  };

  const wide = "(min-width: 75rem) 1200px, 100vw";

  return (
    <>
      <ReadingProgress />

      {/* 01 : Hero : capture réelle de l'accueil (desktop) */}
      <EtudeHero
        crumb={hero.crumb}
        identity={null}
        badges={
          <>
            <StatusBadge tone="dark" className="border-primary-brand">
              {hero.badges[0]}
            </StatusBadge>
            <StatusBadge
              tone="available"
              pulse={!!realisation && STATUTS_ACTIFS.includes(realisation.statut)}
            >
              {realisation ? statuts(realisation.statut) : hero.badges[1]}
            </StatusBadge>
            <StatusBadge tone="neutral" className="bg-surface-default text-text-primary">
              {hero.badges[2]}
            </StatusBadge>
          </>
        }
        title={hero.title}
        lead={hero.lead}
        actions={
          <HeroActions
            primary={{ label: hero.primary, externalHref: siteUrl, newTab: hero.newTab }}
            secondary={{ label: hero.secondary, href: "/realisations" }}
          />
        }
        note={hero.note}
        visual={
          <DevicesVisual
            laptop={capture("01-accueil")}
            laptopAlt={hero.visualAlt}
            chipLaptop={hero.chipCapture}
          />
        }
      />

      {/* 02 : Le besoin */}
      <EtudeSection id="besoin" theme="subtle" {...head(besoin)}>
        <div className="flex flex-col gap-40 desktop:gap-48">
          <PlainFeatures items={besoin.items} icons={BESOIN_ICONS} columns={4} />
          <Note icon>{besoin.note}</Note>
        </div>
      </EtudeSection>

      {/* 03 : La réalisation (périmètre de la version 1) */}
      <EtudeSection id="realisation" theme="subtle" {...head(real)}>
        <div className="flex flex-col gap-40 desktop:gap-48">
          <PlainFeatures items={real.items} icons={REALISATION_ICONS} columns={4} />
          <Note icon>{real.note}</Note>
        </div>
      </EtudeSection>

      {/* 04 : Huit priorités (capture réelle) */}
      <EtudeSection id="priorites" theme="subtle" {...head(prio)}>
        <BrowserFrame image={capture("02-priorites")} capture={prio.capture} sizes={wide} />
      </EtudeSection>

      {/* 05 : Académie (capture réelle desktop ; vue mobile à venir) */}
      <EtudeSection id="academie" theme="subtle" {...head(acad)}>
        <BrowserFrame image={capture("03-academie")} capture={acad.capture} sizes={wide} />
      </EtudeSection>

      {/* 06 : Espace éditorial (schéma conceptuel) */}
      <EtudeSection id="editorial" theme="subtle" {...head(edit)}>
        <div className="flex flex-col gap-48">
          <SchemaFlow
            label={edit.schemaLabel}
            labelShort={edit.schemaLabelShort}
            items={edit.schema}
            icons={SCHEMA_ICONS}
          />
          <PlainFeatures items={edit.items} icons={EDITORIAL_ICONS} />
        </div>
      </EtudeSection>

      {/* 07 : La preuve avant la promesse */}
      <EtudeSection id="preuve" theme="subtle" {...head(preuve)}>
        <PlainFeatures items={preuve.items} icons={PREUVE_ICONS} />
      </EtudeSection>

      {/* 08 : Assistant IAM (base locale, option IA plafonnée) */}
      <EtudeSection id="assistant" theme="subtle" {...head(assistant)}>
        <PlainFeatures items={assistant.items} icons={ASSISTANT_ICONS} />
      </EtudeSection>

      {/* 09 : Architecture technologique */}
      <EtudeSection id="architecture" {...head(archi)}>
        <div className="flex flex-col gap-32">
          <TechRows rows={archi.rows} icons={ARCHI_ICONS} />
          <Note icon>
            <Short full={archi.note} short={archi.noteShort} />
          </Note>
        </div>
      </EtudeSection>

      {/* 10 : Qualité (seuils de contrôle, pas des résultats publiés) */}
      <EtudeSection id="qualite" theme="subtle" {...head(qual)}>
        <div className="flex flex-col gap-40">
          <PlainFeatures items={qual.items} icons={QUALITY_ICONS} columns={4} />
          <Note icon>{qual.note}</Note>
        </div>
      </EtudeSection>

      {/* 11 : Résultat (périmètre livré) */}
      <EtudeSection id="resultat" theme="dark" {...head(res)}>
        <div className="flex flex-col gap-40">
          <ResultBlock
            items={res.items}
            line={res.line}
            visuals={res.visuals}
            visualsShort={res.visualsShort}
            action={res.action}
            href={siteUrl}
            newTab={hero.newTab}
          />
          <Note icon dark>
            {res.note}
          </Note>
        </div>
      </EtudeSection>

      {/* 12 : ZIIIILO et les solutions digitales */}
      <CtaSection
        title={t("cta.title")}
        description={t("cta.description")}
        primary={{ label: t("cta.primary"), href: "/realisations" }}
        secondary={{ label: t("cta.secondary"), href: "/contact" }}
      />
    </>
  );
}

const head = ({ eyebrow, title, description, descriptionShort }: Head) => ({
  eyebrow,
  title,
  description,
  descriptionShort,
});
