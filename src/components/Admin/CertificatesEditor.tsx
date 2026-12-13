'use client';

import { useState } from 'react';
import { Plus } from 'lucide-react';
import type { Certificate, CertificatesData } from '@/lib/content/types';
import { makeId, move } from './api';
import {
  Button,
  Card,
  Field,
  Modal,
  Notice,
  RowActions,
  TagInput,
  TextInput,
  useSaver,
} from './ui';

export default function CertificatesEditor({ initial }: { initial: CertificatesData }) {
  const { data, save, saving, notice } = useSaver('certificates', initial);
  const [draft, setDraft] = useState<Certificate | null>(null);
  const [isNew, setIsNew] = useState(false);
  const list = data.certificates;

  const commit = async () => {
    if (!draft) return;
    const cert = isNew ? { ...draft, id: makeId(draft.title) } : draft;
    const next = isNew ? [...list, cert] : list.map((c) => (c.id === cert.id ? cert : c));
    if (await save({ certificates: next })) setDraft(null);
  };

  return (
    <>
      <Card
        title="Certificates"
        description="Shown on the Learnings page."
        actions={
          <Button
            onClick={() => {
              setIsNew(true);
              setDraft({ id: '', title: '', issuer: '', credentialUrl: '', skills: [] });
            }}
          >
            <Plus className="h-4 w-4" />
            Add certificate
          </Button>
        }
      >
        <ul className="divide-border divide-y">
          {list.map((c, i) => (
            <li key={c.id} className="flex items-center gap-3 py-2.5">
              <div className="min-w-0 flex-1">
                <p className="text-fg-strong truncate text-sm font-medium">{c.title}</p>
                <p className="text-muted text-xs">{c.issuer}</p>
              </div>
              <RowActions
                first={i === 0}
                last={i === list.length - 1}
                onUp={() => save({ certificates: move(list, i, -1) })}
                onDown={() => save({ certificates: move(list, i, 1) })}
                onEdit={() => {
                  setIsNew(false);
                  setDraft(c);
                }}
                onDelete={() => {
                  if (confirm(`Delete "${c.title}"?`)) {
                    save({ certificates: list.filter((x) => x.id !== c.id) });
                  }
                }}
              />
            </li>
          ))}
        </ul>
      </Card>

      <Modal
        open={draft !== null}
        title={isNew ? 'New certificate' : 'Edit certificate'}
        onClose={() => setDraft(null)}
        footer={
          <>
            <Button variant="ghost" onClick={() => setDraft(null)}>
              Cancel
            </Button>
            <Button busy={saving} onClick={commit}>
              Save certificate
            </Button>
          </>
        }
      >
        {draft && (
          <>
            <Field label="Title">
              <TextInput value={draft.title} onChange={(v) => setDraft({ ...draft, title: v })} />
            </Field>
            <Field label="Issued by">
              <TextInput value={draft.issuer} onChange={(v) => setDraft({ ...draft, issuer: v })} />
            </Field>
            <Field label="Certificate link">
              <TextInput
                value={draft.credentialUrl}
                placeholder="https://"
                onChange={(v) => setDraft({ ...draft, credentialUrl: v })}
              />
            </Field>
            <Field label="Skills">
              <TagInput value={draft.skills} onChange={(v) => setDraft({ ...draft, skills: v })} />
            </Field>
          </>
        )}
      </Modal>
      <Notice notice={notice} />
    </>
  );
}
