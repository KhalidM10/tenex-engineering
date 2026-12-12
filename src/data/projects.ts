/**
 * Project case studies: data model only. PUBLIC PROJECT PAGES ARE DISABLED.
 * There is no route, nav link or sitemap entry for projects. Do not add any until Tenex supplies
 * real, approved project information and photographs, with each client's permission to be named.
 * To activate later: add entries here, create src/pages/projects/, link it, and remove the guard test.
 */
export interface Project {
  slug: string;
  title: string;
  client?: { name: string; permissionToName: boolean; permissionDate?: string };
  location: string;
  service: string;                 // a slug from src/data/services.ts
  scope: string;
  challenge: string;
  solution: string;
  status: 'completed' | 'ongoing';
  results?: string[];              // only results Tenex can evidence
  photos?: { src: string; alt: string; approved: boolean }[];
  seo: { title: string; description: string };
  published: boolean;
}

export const projects: Project[] = [];
export const PROJECTS_ENABLED = false as const;
