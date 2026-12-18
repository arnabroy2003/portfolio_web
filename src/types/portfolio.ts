import type { LucideIcon } from 'lucide-react';

export type SkillId = 'frontend' | 'backend' | 'database' | 'api' | 'tools';

export interface SkillCategory {
  id: SkillId;
  label: string;
  icon: LucideIcon;
  accent: string;
  description: string;
  skills: string[];
  connections: SkillId[];
  position: { x: number; y: number };
  position3D: [number, number, number];
}

export interface ExperienceItem {
  role: string;
  company: string;
  period: string;
  tag: string;
  accent: string;
  responsibilities: string[];
}

export type ProjectId = 'qskill-platform' | 'qskill-lms' | 'sundarban-safari' | 'admin-system';

export interface ProjectItem {
  id: ProjectId;
  number: string;
  title: string;
  subtitle: string;
  category: string;
  liveUrl: string | null;
  secondaryUrl: string | null;
  tech: string[];
  description: string;
  problem: string;
  role: string;
  contributions: string[];
  theme: string;
  accent: string;
}

export interface AboutHighlight {
  index: string;
  label: string;
  meta: string;
}

export interface ProcessStep {
  num: string;
  title: string;
  desc: string;
}
