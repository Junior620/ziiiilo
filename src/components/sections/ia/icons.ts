import {
  Bot,
  Building2,
  Calendar,
  CalendarDays,
  Car,
  ChartColumn,
  Code,
  Database,
  Eye,
  FileText,
  Home,
  Layers,
  Lightbulb,
  Mail,
  Map,
  MessageCircle,
  PenTool,
  Puzzle,
  RefreshCw,
  Search,
  ShieldCheck,
  Sparkles,
  Store,
  TrendingUp,
  User,
  Users,
  Workflow,
  Zap,
  type LucideIcon,
} from "lucide-react";
import type { IconTone } from "@/components/ui/IconTile";
import type {
  IA_PRINCIPLES,
  IA_PROFILES,
  IA_SECTORS,
  IA_SOLUTIONS,
  IA_TASKS,
  IA_TECH_FAMILIES,
  IA_USE_CASES,
} from "@/data/ia";

/** Icônes de la page IA & Automatisation, reprises des calques Figma (Icon/…). */
export const TASK_ICONS: Record<(typeof IA_TASKS)[number], LucideIcon> = {
  copy: RefreshCw,
  invoices: FileText,
  questions: MessageCircle,
  reports: ChartColumn,
  search: Search,
  appointments: Calendar,
  emails: Mail,
  excel: Layers,
  prospects: Users,
  documents: PenTool,
};

export const IA_USE_CASE_ICONS: Record<
  (typeof IA_USE_CASES)[number]["id"],
  { icon: LucideIcon; tone: IconTone }
> = {
  documents: { icon: FileText, tone: "orange" },
  search: { icon: Search, tone: "blue" },
  support: { icon: MessageCircle, tone: "blue" },
  software: { icon: Puzzle, tone: "violet" },
};

export const PROFILE_ICONS: Record<(typeof IA_PROFILES)[number]["id"], { icon: LucideIcon; tone: IconTone }> =
  {
    diagnostic: { icon: Lightbulb, tone: "orange" },
    software: { icon: Puzzle, tone: "blue" },
    idea: { icon: Sparkles, tone: "violet" },
  };

export const SOLUTION_ICONS: Record<(typeof IA_SOLUTIONS)[number]["id"], LucideIcon> = {
  assistants: Sparkles,
  chatbots: MessageCircle,
  workflows: Workflow,
  documents: FileText,
  commercial: TrendingUp,
  donnees: ChartColumn,
  agents: Bot,
  integration: Puzzle,
};

export const SECTOR_ICONS: Record<(typeof IA_SECTORS)[number], LucideIcon> = {
  commerce: Store,
  services: Building2,
  finance: ChartColumn,
  rh: Users,
  sante: CalendarDays,
  agriculture: Map,
  logistique: Car,
  immobilier: Home,
  education: Lightbulb,
  industrie: Layers,
  marketing: TrendingUp,
  autres: Zap,
};

/** Icônes des trois cas d'usage du panneau secteur (516:2711). */
export const USE_CASE_ICONS: readonly LucideIcon[] = [FileText, Workflow, ChartColumn];

export const TECH_ICONS: Record<
  (typeof IA_TECH_FAMILIES)[number]["id"],
  { icon: LucideIcon; tone: IconTone }
> = {
  generative: { icon: Sparkles, tone: "violet" },
  automation: { icon: Workflow, tone: "blue" },
  data: { icon: Database, tone: "blue" },
  development: { icon: Code, tone: "blue" },
  documents: { icon: FileText, tone: "orange" },
};

export const PRINCIPLE_ICONS: Record<(typeof IA_PRINCIPLES)[number], LucideIcon> = {
  privacy: ShieldCheck,
  human: User,
  transparency: Eye,
  integration: Puzzle,
  value: ChartColumn,
};
