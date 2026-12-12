'use client';

import { useState } from 'react';
import { Plus } from 'lucide-react';
import type { TimelineData, TimelineEvent } from '@/lib/content/types';
import { makeId, move } from './api';
import {
  Button,
  Card,
  Field,
  ImageField,
  Modal,
  Notice,
  RowActions,
  TextArea,
  TextInput,
  inputClass,
  useSaver,
} from './ui';

export default function TimelineEditor({ initial }: { initial: TimelineData }) {
  const { data, save, saving, notice } = useSaver('timeline', initial);
  const [draft, setDraft] = useState<TimelineEvent | null>(null);
  const [isNew, setIsNew] = useState(false);
  const events = data.events;

  const commit = async () => {
    if (!draft) return;
    const event = isNew ? { ...draft, id: makeId(draft.title) } : draft;
    const next = isNew
      ? [...events, event]
      : events.map((e) => (e.id === event.id ? event : e));
    if (await save({ events: next })) setDraft(null);
  };

  const set = <K extends keyof TimelineEvent>(key: K, value: TimelineEvent[K]) =>
    setDraft((d) => (d ? { ...d, [key]: value } : d));

  return (
    <>
      <Card
        title="Career timeline"
        description="The journey on the About page, oldest first. Entries alternate left and right on their own."
        actions={
          <Button
            onClick={() => {
              setIsNew(true);
              setDraft({ id: '', year: '', title: '', description: '' });
            }}
          >
            <Plus className="h-4 w-4" />
            Add entry
          </Button>
        }
      >
        <ul className="divide-border divide-y">
          {events.map((e, i) => (
            <li key={e.id} className="flex items-center gap-3 py-2.5">
              <div className="bg-surface-2 ring-border h-12 w-12 shrink-0 overflow-hidden rounded-lg ring-1">
                {e.image && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={e.image} alt="" className="h-full w-full object-cover" />
                )}
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-accent text-xs font-semibold">{e.year}</p>
                <p className="text-fg-strong truncate text-sm font-medium">{e.title}</p>
              </div>
              <RowActions
                first={i === 0}
                last={i === events.length - 1}
                onUp={() => save({ events: move(events, i, -1) })}
                onDown={() => save({ events: move(events, i, 1) })}
                onEdit={() => {
                  setIsNew(false);
                  setDraft(e);
                }}
                onDelete={() => {
                  if (confirm(`Delete "${e.title}"?`)) {
                    save({ events: events.filter((x) => x.id !== e.id) });
                  }
                }}
              />
            </li>
          ))}
        </ul>
      </Card>

      <Modal
        open={draft !== null}
        title={isNew ? 'New timeline entry' : 'Edit timeline entry'}
        onClose={() => setDraft(null)}
        footer={
          <>
            <Button variant="ghost" onClick={() => setDraft(null)}>
              Cancel
            </Button>
            <Button busy={saving} onClick={commit}>
              Save entry
            </Button>
          </>
        }
      >
        {draft && (
          <>
            <div className="grid gap-4 sm:grid-cols-[10rem_1fr]">
              <Field label="Year or range" hint='e.g. 2019 or "2024 - Present"'>
                <TextInput value={draft.year} onChange={(v) => set('year', v)} />
              </Field>
              <Field label="Title">
                <TextInput value={draft.title} onChange={(v) => set('title', v)} />
              </Field>
            </div>
            <Field label="What happened">
              <TextArea rows={5} value={draft.description} onChange={(v) => set('description', v)} />
            </Field>
            <ImageField
              label="Photo (optional)"
              value={draft.image}
              onChange={(v) => set('image', v)}
            />
            <Field label="Photo fit" hint="Use Logo for company logos so they aren't cropped.">
              <select
                value={draft.imageFit ?? 'cover'}
                onChange={(e) =>
                  set('imageFit', e.target.value === 'contain' ? 'contain' : undefined)
                }
                className={inputClass}
              >
                <option value="cover">Photo (fill the frame)</option>
                <option value="contain">Logo (show all of it)</option>
              </select>
            </Field>
          </>
        )}
      </Modal>
      <Notice notice={notice} />
    </>
  );
}
