/**
 * Shapes of the editable site content.
 *
 * Every collection is one JSON file. The committed defaults live in
 * `content/seed/`; live edits made from the admin portal are written to
 * `DATA_DIR` (see `store.ts`) and win over the seed once they exist.
 */

export interface Profile {
  name: string;
  /** Shown under the name on the landing page, e.g. "Software Developer". */
  role: string;
  /** Profile photo path: /assets/..., /api/media/... or an https URL. */
  photo: string;
  /** ISO date (YYYY-MM-DD). Drives the live "{experience}" text. */
  careerStartDate: string;
  /**
   * Landing page intro. Supports **bold** and the {experience} placeholder,
   * which renders as the live years/months since careerStartDate.
   */
  heroIntro: string;
  /** Intro under the About page heading. Same mini-markup as heroIntro. */
  aboutIntro: string;
  /** Short "at a glance" facts on the About page, e.g. Now / Education. */
  aboutHighlights?: { label: string; value: string }[];
  skills: string[];
  availability: { show: boolean; text: string };
  socials: { github?: string; linkedin?: string };
  contact: { email?: string; phone?: string; linkedin?: string };
  /** File name visitors get when they download the resume. */
  resumeFileName: string;
  seo: { title: string; description: string };
}

export interface ProjectSection {
  id: string;
  name: string;
  /** Optional line under the section heading. */
  description?: string;
  /** Two-column layout with bigger cards (used for featured work). */
  wide?: boolean;
}

export interface Project {
  id: string;
  name: string;
  description: string;
  techStack: string[];
  sectionId: string;
  githubUrl?: string;
  liveUrl?: string;
  webUrl?: string;
  playStoreUrl?: string;
  appStoreUrl?: string;
  /** Optional screenshot. Without one the card shows generated cover art. */
  image?: string;
}

export interface ProjectsData {
  sections: ProjectSection[];
  projects: Project[];
}

export interface TimelineEvent {
  id: string;
  year: string;
  title: string;
  description: string;
  image?: string;
  /** Logos need 'contain' so they aren't cropped; photos use 'cover'. */
  imageFit?: 'cover' | 'contain';
}

export interface TimelineData {
  events: TimelineEvent[];
}

export interface Certificate {
  id: string;
  title: string;
  issuer: string;
  credentialUrl: string;
  skills: string[];
}

export interface CertificatesData {
  certificates: Certificate[];
}

/** The animated "what I'm working with" demos. Each kind has its own animation. */
export const FOCUS_KINDS = [
  'rag',
  'agents',
  'multimodal',
  'structured-output',
  'guardrails',
  'evals',
] as const;
export type FocusKind = (typeof FOCUS_KINDS)[number];

export interface FocusTopic {
  kind: FocusKind;
  title: string;
  blurb: string;
  tags: string[];
  hidden?: boolean;
}

export interface FocusData {
  heading: string;
  subheading: string;
  topics: FocusTopic[];
}

export interface CollectionMap {
  profile: Profile;
  projects: ProjectsData;
  timeline: TimelineData;
  certificates: CertificatesData;
  focus: FocusData;
}

export type CollectionName = keyof CollectionMap;

export const COLLECTIONS: CollectionName[] = [
  'profile',
  'projects',
  'timeline',
  'certificates',
  'focus',
];
