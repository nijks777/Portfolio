'use client';

import { Plus, Trash2 } from 'lucide-react';
import type { Profile } from '@/lib/content/types';
import {
  Button,
  Card,
  Field,
  IconButton,
  ImageField,
  Notice,
  TagInput,
  TextArea,
  TextInput,
  useSaver,
} from './ui';

const MARKUP_HINT =
  'Wrap words in **double stars** to highlight them. {experience} becomes your live experience, e.g. "2 years 10 months".';

export default function ProfileEditor({ initial }: { initial: Profile }) {
  const { data, setData, save, saving, notice } = useSaver('profile', initial);
  const set = <K extends keyof Profile>(key: K, value: Profile[K]) =>
    setData((d) => ({ ...d, [key]: value }));

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        save(data);
      }}
      className="space-y-6"
    >
      <Card title="About you" description="Shown on the landing page and in the header.">
        <div className="grid gap-4 sm:grid-cols-2">
          <ImageField
            label="Profile photo"
            value={data.photo}
            round
            onChange={(v) => v && set('photo', v)}
            hint="Square photos look best. JPG, PNG or WebP, up to 5 MB."
          />
          <div className="space-y-4">
            <Field label="Name">
              <TextInput value={data.name} onChange={(v) => set('name', v)} />
            </Field>
            <Field label="Role">
              <TextInput value={data.role} onChange={(v) => set('role', v)} />
            </Field>
          </div>
          <Field
            label="Career start date"
            hint="Used to count your experience automatically."
          >
            <TextInput
              type="date"
              value={data.careerStartDate}
              onChange={(v) => set('careerStartDate', v)}
            />
          </Field>
          <div className="space-y-2">
            <Field label="Availability badge">
              <TextInput
                value={data.availability.text}
                onChange={(v) => set('availability', { ...data.availability, text: v })}
              />
            </Field>
            <label className="text-fg flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={data.availability.show}
                onChange={(e) =>
                  set('availability', { ...data.availability, show: e.target.checked })
                }
                className="accent-orange-500"
              />
              Show the badge
            </label>
          </div>
        </div>
      </Card>

      <Card title="Intros">
        <div className="space-y-4">
          <Field label="Landing page intro" hint={MARKUP_HINT}>
            <TextArea rows={6} value={data.heroIntro} onChange={(v) => set('heroIntro', v)} />
          </Field>
          <Field label="About page intro" hint={MARKUP_HINT}>
            <TextArea rows={4} value={data.aboutIntro} onChange={(v) => set('aboutIntro', v)} />
          </Field>
          <div className="space-y-1.5">
            <p className="text-fg text-sm font-medium">About page highlights</p>
            <div className="space-y-2">
              {(data.aboutHighlights ?? []).map((h, i) => (
                <div key={i} className="flex items-center gap-2">
                  <TextInput
                    value={h.label}
                    placeholder="Label"
                    aria-label={`Highlight ${i + 1} label`}
                    className="w-32 shrink-0"
                    onChange={(v) =>
                      set(
                        'aboutHighlights',
                        (data.aboutHighlights ?? []).map((x, j) =>
                          j === i ? { ...x, label: v } : x
                        )
                      )
                    }
                  />
                  <TextInput
                    value={h.value}
                    placeholder="Text"
                    aria-label={`Highlight ${i + 1} text`}
                    onChange={(v) =>
                      set(
                        'aboutHighlights',
                        (data.aboutHighlights ?? []).map((x, j) =>
                          j === i ? { ...x, value: v } : x
                        )
                      )
                    }
                  />
                  <IconButton
                    label="Remove highlight"
                    danger
                    onClick={() =>
                      set(
                        'aboutHighlights',
                        (data.aboutHighlights ?? []).filter((_, j) => j !== i)
                      )
                    }
                  >
                    <Trash2 className="h-4 w-4" />
                  </IconButton>
                </div>
              ))}
              <Button
                variant="ghost"
                onClick={() =>
                  set('aboutHighlights', [
                    ...(data.aboutHighlights ?? []),
                    { label: '', value: '' },
                  ])
                }
              >
                <Plus className="h-4 w-4" />
                Add highlight
              </Button>
            </div>
            <p className="text-muted text-xs">
              Short facts shown beside the About intro, like Now, Education or
              Research.
            </p>
          </div>
          <Field label="Skills" hint="The tags under your intro.">
            <TagInput value={data.skills} onChange={(v) => set('skills', v)} />
          </Field>
        </div>
      </Card>

      <Card title="Links and contact" description="Leave a field empty to hide it.">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="GitHub profile">
            <TextInput
              value={data.socials.github}
              placeholder="https://github.com/..."
              onChange={(v) => set('socials', { ...data.socials, github: v })}
            />
          </Field>
          <Field label="LinkedIn profile">
            <TextInput
              value={data.socials.linkedin}
              placeholder="https://www.linkedin.com/in/..."
              onChange={(v) =>
                set('socials', { ...data.socials, linkedin: v })
              }
            />
          </Field>
          <Field label="Contact email">
            <TextInput
              type="email"
              value={data.contact.email}
              onChange={(v) => set('contact', { ...data.contact, email: v })}
            />
          </Field>
          <Field label="Contact phone">
            <TextInput
              value={data.contact.phone}
              onChange={(v) => set('contact', { ...data.contact, phone: v })}
            />
          </Field>
          <Field label="LinkedIn on the Contact page">
            <TextInput
              value={data.contact.linkedin}
              onChange={(v) => set('contact', { ...data.contact, linkedin: v })}
            />
          </Field>
        </div>
      </Card>

      <Card title="Search and downloads">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Browser tab title">
            <TextInput
              value={data.seo.title}
              onChange={(v) => set('seo', { ...data.seo, title: v })}
            />
          </Field>
          <Field label="Resume download file name" hint="Must end in .pdf">
            <TextInput
              value={data.resumeFileName}
              onChange={(v) => set('resumeFileName', v)}
            />
          </Field>
          <Field
            label="Search description"
            hint="The summary Google and link previews show. {experience} works here too."
            className="sm:col-span-2"
          >
            <TextArea
              rows={3}
              value={data.seo.description}
              onChange={(v) => set('seo', { ...data.seo, description: v })}
            />
          </Field>
        </div>
      </Card>

      <div className="flex justify-end">
        <Button type="submit" busy={saving}>
          Save profile
        </Button>
      </div>
      <Notice notice={notice} />
    </form>
  );
}
