'use client';

import { useState } from 'react';
import { Plus } from 'lucide-react';
import type { Project, ProjectSection, ProjectsData } from '@/lib/content/types';
import { makeId, move } from './api';
import {
  Button,
  Card,
  Field,
  ImageField,
  Modal,
  Notice,
  RowActions,
  TagInput,
  TextArea,
  TextInput,
  inputClass,
  useSaver,
} from './ui';

const LINK_FIELDS: { key: keyof Project; label: string }[] = [
  { key: 'liveUrl', label: 'Live link' },
  { key: 'githubUrl', label: 'GitHub link' },
  { key: 'webUrl', label: 'Website (product card tile)' },
  { key: 'playStoreUrl', label: 'Play Store' },
  { key: 'appStoreUrl', label: 'App Store' },
];

export default function ProjectsEditor({ initial }: { initial: ProjectsData }) {
  const { data, save, saving, notice } = useSaver('projects', initial);
  const [draft, setDraft] = useState<Project | null>(null);
  const [isNew, setIsNew] = useState(false);
  const [sectionDraft, setSectionDraft] = useState<ProjectSection | null>(null);
  const [sectionIsNew, setSectionIsNew] = useState(false);

  /* ---------- projects ---------- */

  const openNewProject = (sectionId: string) => {
    setIsNew(true);
    setDraft({ id: '', name: '', description: '', techStack: [], sectionId });
  };

  const saveProject = async () => {
    if (!draft) return;
    const project = isNew ? { ...draft, id: makeId(draft.name) } : draft;
    const projects = isNew
      ? [...data.projects, project]
      : data.projects.map((p) => (p.id === project.id ? project : p));
    if (await save({ ...data, projects })) setDraft(null);
  };

  const deleteProject = (p: Project) => {
    if (!confirm(`Delete "${p.name}"? This can't be undone from here.`)) return;
    save({ ...data, projects: data.projects.filter((x) => x.id !== p.id) });
  };

  /** Moves a project up or down within its own section. */
  const moveProject = (p: Project, delta: number) => {
    const same = data.projects.filter((x) => x.sectionId === p.sectionId);
    const i = same.findIndex((x) => x.id === p.id);
    const target = same[i + delta];
    if (!target) return;
    const a = data.projects.indexOf(p);
    const b = data.projects.indexOf(target);
    save({ ...data, projects: move(data.projects, a, b - a) });
  };

  /* ---------- sections ---------- */

  const saveSection = async () => {
    if (!sectionDraft) return;
    const section = sectionIsNew
      ? { ...sectionDraft, id: makeId(sectionDraft.name) }
      : sectionDraft;
    const sections = sectionIsNew
      ? [...data.sections, section]
      : data.sections.map((s) => (s.id === section.id ? section : s));
    if (await save({ ...data, sections })) setSectionDraft(null);
  };

  const deleteSection = (s: ProjectSection) => {
    const count = data.projects.filter((p) => p.sectionId === s.id).length;
    if (count > 0) {
      alert(`Move or delete the ${count} project(s) in "${s.name}" first.`);
      return;
    }
    if (!confirm(`Delete the empty section "${s.name}"?`)) return;
    save({ ...data, sections: data.sections.filter((x) => x.id !== s.id) });
  };

  const setField = <K extends keyof Project>(key: K, value: Project[K]) =>
    setDraft((d) => (d ? { ...d, [key]: value } : d));

  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-fg-strong text-2xl font-bold">Projects</h1>
          <p className="text-muted mt-1 text-sm">
            Each section is a group on the Projects page. Sections marked
            featured also show on the home page.
          </p>
        </div>
        <Button
          variant="ghost"
          onClick={() => {
            setSectionIsNew(true);
            setSectionDraft({ id: '', name: '' });
          }}
        >
          <Plus className="h-4 w-4" />
          New section
        </Button>
      </div>

      {data.sections.map((section, si) => {
        const items = data.projects.filter((p) => p.sectionId === section.id);
        return (
          <Card
            key={section.id}
            title={section.name}
            description={
              [section.wide ? 'Featured, two-column' : '', section.description ?? '']
                .filter(Boolean)
                .join(' · ') || undefined
            }
            actions={
              <div className="flex items-center gap-1">
                <RowActions
                  first={si === 0}
                  last={si === data.sections.length - 1}
                  onUp={() => save({ ...data, sections: move(data.sections, si, -1) })}
                  onDown={() => save({ ...data, sections: move(data.sections, si, 1) })}
                  onEdit={() => {
                    setSectionIsNew(false);
                    setSectionDraft(section);
                  }}
                  onDelete={() => deleteSection(section)}
                />
              </div>
            }
          >
            <ul className="divide-border divide-y">
              {items.map((p, i) => (
                <li key={p.id} className="flex items-center gap-3 py-2.5">
                  <div className="min-w-0 flex-1">
                    <p className="text-fg-strong truncate text-sm font-medium">{p.name}</p>
                    <p className="text-muted truncate text-xs">{p.techStack.join(', ')}</p>
                  </div>
                  <RowActions
                    first={i === 0}
                    last={i === items.length - 1}
                    onUp={() => moveProject(p, -1)}
                    onDown={() => moveProject(p, 1)}
                    onEdit={() => {
                      setIsNew(false);
                      setDraft(p);
                    }}
                    onDelete={() => deleteProject(p)}
                  />
                </li>
              ))}
            </ul>
            <Button variant="ghost" className="mt-3" onClick={() => openNewProject(section.id)}>
              <Plus className="h-4 w-4" />
              Add project
            </Button>
          </Card>
        );
      })}

      <Modal
        open={draft !== null}
        title={isNew ? 'New project' : `Edit ${draft?.name ?? ''}`}
        onClose={() => setDraft(null)}
        footer={
          <>
            <Button variant="ghost" onClick={() => setDraft(null)}>
              Cancel
            </Button>
            <Button busy={saving} onClick={saveProject}>
              Save project
            </Button>
          </>
        }
      >
        {draft && (
          <>
            <Field label="Name">
              <TextInput value={draft.name} onChange={(v) => setField('name', v)} />
            </Field>
            <Field label="Section">
              <select
                value={draft.sectionId}
                onChange={(e) => setField('sectionId', e.target.value)}
                className={inputClass}
              >
                {data.sections.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Description">
              <TextArea value={draft.description} onChange={(v) => setField('description', v)} />
            </Field>
            <Field label="Tech stack">
              <TagInput value={draft.techStack} onChange={(v) => setField('techStack', v)} />
            </Field>
            <div className="grid gap-4 sm:grid-cols-2">
              {LINK_FIELDS.map(({ key, label }) => (
                <Field key={key} label={label}>
                  <TextInput
                    value={draft[key] as string | undefined}
                    placeholder="https://"
                    onChange={(v) => setField(key, v as never)}
                  />
                </Field>
              ))}
            </div>
            <ImageField
              label="Cover image (optional)"
              value={draft.image}
              onChange={(v) => setField('image', v)}
              hint="Without one, the card shows generated cover art."
            />
          </>
        )}
      </Modal>

      <Modal
        open={sectionDraft !== null}
        title={sectionIsNew ? 'New section' : 'Edit section'}
        onClose={() => setSectionDraft(null)}
        footer={
          <>
            <Button variant="ghost" onClick={() => setSectionDraft(null)}>
              Cancel
            </Button>
            <Button busy={saving} onClick={saveSection}>
              Save section
            </Button>
          </>
        }
      >
        {sectionDraft && (
          <>
            <Field label="Section name">
              <TextInput
                value={sectionDraft.name}
                onChange={(v) => setSectionDraft({ ...sectionDraft, name: v })}
              />
            </Field>
            <Field label="Line under the heading (optional)">
              <TextInput
                value={sectionDraft.description}
                onChange={(v) => setSectionDraft({ ...sectionDraft, description: v })}
              />
            </Field>
            <label className="text-fg flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={Boolean(sectionDraft.wide)}
                onChange={(e) =>
                  setSectionDraft({ ...sectionDraft, wide: e.target.checked })
                }
                className="accent-orange-500"
              />
              Featured: bigger two-column cards, also shown on the home page
            </label>
          </>
        )}
      </Modal>

      <Notice notice={notice} />
    </>
  );
}
