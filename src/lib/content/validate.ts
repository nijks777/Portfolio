/**
 * Hand-rolled validation for admin writes. Everything the admin portal saves
 * passes through here before it touches disk, so the public pages can trust
 * the files: links are http(s) only, images point at known places, and ids
 * are unique slugs.
 */
import type {
  Certificate,
  CertificatesData,
  CollectionMap,
  CollectionName,
  FocusData,
  FocusTopic,
  Profile,
  Project,
  ProjectSection,
  ProjectsData,
  TimelineData,
  TimelineEvent,
} from './types';
import { FOCUS_KINDS } from './types';

export class ValidationError extends Error {}

type Obj = Record<string, unknown>;

function obj(value: unknown, field: string): Obj {
  if (!value || typeof value !== 'object' || Array.isArray(value)) {
    throw new ValidationError(`${field} must be an object`);
  }
  return value as Obj;
}

function arr(value: unknown, field: string, max = 200): unknown[] {
  if (!Array.isArray(value)) throw new ValidationError(`${field} must be a list`);
  if (value.length > max) {
    throw new ValidationError(`${field} can hold at most ${max} items`);
  }
  return value;
}

function text(value: unknown, field: string, max = 300): string {
  if (typeof value !== 'string' || !value.trim()) {
    throw new ValidationError(`${field} is required`);
  }
  const trimmed = value.trim();
  if (trimmed.length > max) {
    throw new ValidationError(`${field} must be at most ${max} characters`);
  }
  return trimmed;
}

function optText(value: unknown, field: string, max = 300): string | undefined {
  if (value === undefined || value === null || value === '') return undefined;
  return text(value, field, max);
}

const ID_RE = /^[a-z0-9][a-z0-9-]{0,63}$/;

function id(value: unknown, field: string): string {
  const v = text(value, field, 64);
  if (!ID_RE.test(v)) {
    throw new ValidationError(
      `${field} must use lowercase letters, numbers and dashes`
    );
  }
  return v;
}

/** http(s) links only, so a stored link can never run script. */
function optUrl(value: unknown, field: string): string | undefined {
  const v = optText(value, field, 2000);
  if (!v) return undefined;
  let parsed: URL;
  try {
    parsed = new URL(v);
  } catch {
    throw new ValidationError(`${field} must be a full link starting with https://`);
  }
  if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
    throw new ValidationError(`${field} must start with https:// or http://`);
  }
  return v;
}

function url(value: unknown, field: string): string {
  const v = optUrl(value, field);
  if (!v) throw new ValidationError(`${field} is required`);
  return v;
}

const ASSET_RE = /^\/assets\/[A-Za-z0-9 _.\-/]+$/;
const MEDIA_RE = /^\/api\/media\/[a-z0-9-]+\.(jpg|png|webp|gif)$/;

/** Images may be committed assets, admin uploads, or https URLs. */
function optImage(value: unknown, field: string): string | undefined {
  const v = optText(value, field, 2000);
  if (!v) return undefined;
  if (MEDIA_RE.test(v)) return v;
  if (ASSET_RE.test(v) && !v.includes('..')) return v;
  if (v.startsWith('https://')) return optUrl(v, field);
  throw new ValidationError(`${field} must be an uploaded image or an https link`);
}

function tags(value: unknown, field: string): string[] {
  const list = arr(value ?? [], field, 40).map((t, i) =>
    text(t, `${field} #${i + 1}`, 60)
  );
  return [...new Set(list)];
}

function email(value: unknown, field: string): string | undefined {
  const v = optText(value, field, 200);
  if (v && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) {
    throw new ValidationError(`${field} is not a valid email address`);
  }
  return v;
}

function phone(value: unknown, field: string): string | undefined {
  const v = optText(value, field, 30);
  if (v && !/^\+?[0-9 ()-]{5,30}$/.test(v)) {
    throw new ValidationError(`${field} is not a valid phone number`);
  }
  return v;
}

function uniqueIds(items: { id: string }[], field: string) {
  const seen = new Set<string>();
  for (const item of items) {
    if (seen.has(item.id)) {
      throw new ValidationError(`Two ${field} share the id "${item.id}"`);
    }
    seen.add(item.id);
  }
}

/** Drops keys whose value is undefined so the JSON stays tidy. */
function clean<T extends object>(value: T): T {
  return Object.fromEntries(
    Object.entries(value).filter(([, v]) => v !== undefined)
  ) as T;
}

export function validateProfile(input: unknown): Profile {
  const o = obj(input, 'Profile');
  const availability = obj(o.availability ?? {}, 'Availability');
  const socials = obj(o.socials ?? {}, 'Social links');
  const contact = obj(o.contact ?? {}, 'Contact');
  const seo = obj(o.seo ?? {}, 'SEO');

  const careerStartDate = text(o.careerStartDate, 'Career start date', 10);
  if (
    !/^\d{4}-\d{2}-\d{2}$/.test(careerStartDate) ||
    Number.isNaN(Date.parse(careerStartDate))
  ) {
    throw new ValidationError('Career start date must be YYYY-MM-DD');
  }

  const resumeFileName = text(o.resumeFileName, 'Resume file name', 100);
  if (!/^[A-Za-z0-9 _.-]+\.pdf$/.test(resumeFileName)) {
    throw new ValidationError(
      'Resume file name must end in .pdf and use letters, numbers, spaces, dots, dashes or underscores'
    );
  }

  const photo = optImage(o.photo, 'Profile photo');
  if (!photo) throw new ValidationError('Profile photo is required');

  return {
    name: text(o.name, 'Name', 80),
    role: text(o.role, 'Role', 120),
    photo,
    careerStartDate,
    heroIntro: text(o.heroIntro, 'Landing page intro', 2000),
    aboutIntro: text(o.aboutIntro, 'About page intro', 2000),
    aboutHighlights: arr(o.aboutHighlights ?? [], 'About highlights', 12).map(
      (raw, i) => {
        const h = obj(raw, `Highlight #${i + 1}`);
        return {
          label: text(h.label, `Highlight #${i + 1} label`, 40),
          value: text(h.value, `Highlight #${i + 1} text`, 160),
        };
      }
    ),
    skills: tags(o.skills, 'Skills'),
    availability: {
      show: availability.show === true,
      text: optText(availability.text, 'Availability text', 80) ?? '',
    },
    socials: clean({
      github: optUrl(socials.github, 'GitHub link'),
      linkedin: optUrl(socials.linkedin, 'LinkedIn link'),
    }),
    contact: clean({
      email: email(contact.email, 'Contact email'),
      phone: phone(contact.phone, 'Contact phone'),
      linkedin: optUrl(contact.linkedin, 'Contact LinkedIn link'),
    }),
    resumeFileName,
    seo: {
      title: text(seo.title, 'Browser tab title', 120),
      description: text(seo.description, 'Search description', 300),
    },
  };
}

export function validateProjects(input: unknown): ProjectsData {
  const o = obj(input, 'Projects');

  const sections: ProjectSection[] = arr(o.sections, 'Sections', 30).map(
    (raw, i) => {
      const s = obj(raw, `Section #${i + 1}`);
      return clean({
        id: id(s.id, `Section #${i + 1} id`),
        name: text(s.name, `Section #${i + 1} name`, 80),
        description: optText(s.description, `Section #${i + 1} description`, 300),
        wide: s.wide === true ? true : undefined,
      });
    }
  );
  uniqueIds(sections, 'sections');
  const sectionIds = new Set(sections.map((s) => s.id));

  const projects: Project[] = arr(o.projects, 'Projects', 200).map((raw, i) => {
    const p = obj(raw, `Project #${i + 1}`);
    const label = typeof p.name === 'string' && p.name ? p.name : `#${i + 1}`;
    const sectionId = id(p.sectionId, `Section of ${label}`);
    if (!sectionIds.has(sectionId)) {
      throw new ValidationError(`${label} points at a section that no longer exists`);
    }
    return clean({
      id: id(p.id, `Id of ${label}`),
      name: text(p.name, 'Project name', 100),
      description: text(p.description, `Description of ${label}`, 1000),
      techStack: tags(p.techStack, `Tech stack of ${label}`),
      sectionId,
      githubUrl: optUrl(p.githubUrl, `GitHub link of ${label}`),
      liveUrl: optUrl(p.liveUrl, `Live link of ${label}`),
      webUrl: optUrl(p.webUrl, `Website link of ${label}`),
      playStoreUrl: optUrl(p.playStoreUrl, `Play Store link of ${label}`),
      appStoreUrl: optUrl(p.appStoreUrl, `App Store link of ${label}`),
      image: optImage(p.image, `Image of ${label}`),
    });
  });
  uniqueIds(projects, 'projects');

  return { sections, projects };
}

export function validateTimeline(input: unknown): TimelineData {
  const o = obj(input, 'Timeline');
  const events: TimelineEvent[] = arr(o.events, 'Timeline entries', 100).map(
    (raw, i) => {
      const e = obj(raw, `Entry #${i + 1}`);
      const fit = e.imageFit === 'contain' ? 'contain' : undefined;
      return clean({
        id: id(e.id, `Entry #${i + 1} id`),
        year: text(e.year, `Entry #${i + 1} year`, 40),
        title: text(e.title, `Entry #${i + 1} title`, 150),
        description: text(e.description, `Entry #${i + 1} description`, 3000),
        image: optImage(e.image, `Entry #${i + 1} photo`),
        imageFit: fit,
      });
    }
  );
  uniqueIds(events, 'timeline entries');
  return { events };
}

export function validateCertificates(input: unknown): CertificatesData {
  const o = obj(input, 'Certificates');
  const certificates: Certificate[] = arr(o.certificates, 'Certificates', 100).map(
    (raw, i) => {
      const c = obj(raw, `Certificate #${i + 1}`);
      return {
        id: id(c.id, `Certificate #${i + 1} id`),
        title: text(c.title, `Certificate #${i + 1} title`, 200),
        issuer: text(c.issuer, `Certificate #${i + 1} issuer`, 80),
        credentialUrl: url(c.credentialUrl, `Certificate #${i + 1} link`),
        skills: tags(c.skills, `Certificate #${i + 1} skills`),
      };
    }
  );
  uniqueIds(certificates, 'certificates');
  return { certificates };
}

export function validateFocus(input: unknown): FocusData {
  const o = obj(input, 'Focus');
  const seen = new Set<string>();
  const topics: FocusTopic[] = arr(o.topics, 'Topics', FOCUS_KINDS.length).map(
    (raw, i) => {
      const t = obj(raw, `Topic #${i + 1}`);
      const kind = FOCUS_KINDS.find((k) => k === t.kind);
      if (!kind) throw new ValidationError(`Topic #${i + 1} has an unknown animation`);
      if (seen.has(kind)) throw new ValidationError(`Two topics use the ${kind} animation`);
      seen.add(kind);
      return clean({
        kind,
        title: text(t.title, `Topic #${i + 1} title`, 80),
        blurb: text(t.blurb, `Topic #${i + 1} text`, 500),
        tags: tags(t.tags, `Topic #${i + 1} tags`),
        hidden: t.hidden === true ? true : undefined,
      });
    }
  );
  return {
    heading: text(o.heading, 'Section heading', 120),
    subheading: text(o.subheading, 'Section subheading', 300),
    topics,
  };
}

export const validators: {
  [K in CollectionName]: (input: unknown) => CollectionMap[K];
} = {
  profile: validateProfile,
  projects: validateProjects,
  timeline: validateTimeline,
  certificates: validateCertificates,
  focus: validateFocus,
};
