'use client';

import { useRef, useState } from 'react';
import { FileUp } from 'lucide-react';
import { uploadFile } from './api';
import { Button, Card, Notice } from './ui';

type Info = { source: 'uploaded' | 'default'; size: number; updatedAt: string } | null;

export default function ResumeEditor({ initial }: { initial: Info }) {
  const [info, setInfo] = useState<Info>(initial);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState<{ ok: boolean; text: string } | null>(null);
  const [version, setVersion] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  const upload = async (file: File | undefined) => {
    if (!file) return;
    setBusy(true);
    setNotice(null);
    try {
      setInfo((await uploadFile('/api/admin/resume', file)) as Info);
      setVersion((v) => v + 1);
      setNotice({ ok: true, text: 'Resume replaced. Visitors get the new PDF now.' });
    } catch (e) {
      setNotice({ ok: false, text: (e as Error).message });
    } finally {
      setBusy(false);
      if (inputRef.current) inputRef.current.value = '';
    }
  };

  return (
    <>
      <Card
        title="Resume"
        description="Upload a PDF to replace the one on the Resume page and the download button. The previous file is kept as a backup."
        actions={
          <Button busy={busy} onClick={() => inputRef.current?.click()}>
            <FileUp className="h-4 w-4" />
            Upload new PDF
          </Button>
        }
      >
        <input
          ref={inputRef}
          type="file"
          accept="application/pdf"
          className="hidden"
          onChange={(e) => upload(e.target.files?.[0])}
        />
        <p className="text-muted mb-4 text-sm">
          {info
            ? `${info.source === 'uploaded' ? 'Uploaded' : 'Original (from the repo)'}, ${(info.size / 1024).toFixed(0)} KB, last changed ${new Date(info.updatedAt).toLocaleString('en-IN')}.`
            : 'No resume on the server yet.'}{' '}
          The download name is set on the Profile page.
        </p>
        <iframe
          key={version}
          src={`/api/resume/view?v=${version}`}
          title="Current resume"
          className="ring-border h-[70dvh] w-full rounded-lg bg-white ring-1"
        />
      </Card>
      <Notice notice={notice} />
    </>
  );
}
