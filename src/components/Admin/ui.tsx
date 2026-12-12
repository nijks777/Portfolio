'use client';

import {
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from 'react';
import { createPortal } from 'react-dom';
import {
  ArrowDown,
  ArrowUp,
  ImagePlus,
  Loader2,
  Pencil,
  Trash2,
  X,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { saveCollection, uploadFile } from './api';

const noopSubscribe = () => () => {};

export const inputClass =
  'border-border bg-bg text-fg-strong placeholder:text-muted/60 focus:border-accent focus:ring-accent/20 w-full rounded-lg border px-3 py-2 text-sm outline-none focus:ring-2';

export function Field({
  label,
  hint,
  children,
  className,
}: {
  label: string;
  hint?: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <label className={cn('block space-y-1.5', className)}>
      <span className="text-fg text-sm font-medium">{label}</span>
      {children}
      {hint && <span className="text-muted block text-xs">{hint}</span>}
    </label>
  );
}

export function TextInput({
  value,
  onChange,
  ...rest
}: Omit<React.InputHTMLAttributes<HTMLInputElement>, 'value' | 'onChange'> & {
  value: string | undefined;
  onChange: (value: string) => void;
}) {
  return (
    <input
      {...rest}
      value={value ?? ''}
      onChange={(e) => onChange(e.target.value)}
      className={cn(inputClass, rest.className)}
    />
  );
}

export function TextArea({
  value,
  onChange,
  rows = 4,
  ...rest
}: Omit<React.TextareaHTMLAttributes<HTMLTextAreaElement>, 'value' | 'onChange'> & {
  value: string | undefined;
  onChange: (value: string) => void;
}) {
  return (
    <textarea
      {...rest}
      rows={rows}
      value={value ?? ''}
      onChange={(e) => onChange(e.target.value)}
      className={cn(inputClass, 'resize-y leading-relaxed', rest.className)}
    />
  );
}

/** Comma-separated tags edited as text, stored as a list. */
export function TagInput({
  value,
  onChange,
  placeholder,
}: {
  value: string[];
  onChange: (value: string[]) => void;
  placeholder?: string;
}) {
  const joined = value.join(', ');
  const [text, setText] = useState(joined);
  const [shown, setShown] = useState(joined);
  // Pick up changes made outside this input (e.g. a different item opened).
  if (joined !== shown) {
    setShown(joined);
    setText(joined);
  }
  return (
    <div className="space-y-2">
      <input
        value={text}
        placeholder={placeholder ?? 'Comma separated, e.g. Python, FastAPI'}
        onChange={(e) => setText(e.target.value)}
        onBlur={() =>
          onChange(
            text
              .split(',')
              .map((t) => t.trim())
              .filter(Boolean)
          )
        }
        className={inputClass}
      />
      {value.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          {value.map((t) => (
            <span
              key={t}
              className="bg-accent-soft text-accent rounded-full px-2.5 py-0.5 text-xs font-medium"
            >
              {t}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}

export function Button({
  variant = 'primary',
  busy,
  children,
  className,
  ...rest
}: React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: 'primary' | 'ghost' | 'danger';
  busy?: boolean;
}) {
  return (
    <button
      type="button"
      {...rest}
      disabled={busy || rest.disabled}
      className={cn(
        'inline-flex cursor-pointer items-center justify-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold transition-all disabled:cursor-not-allowed disabled:opacity-50',
        variant === 'primary' && 'bg-accent text-accent-contrast hover:brightness-110',
        variant === 'ghost' &&
          'border-border text-fg hover:bg-surface-hover border',
        variant === 'danger' &&
          'border border-red-500/40 text-red-400 hover:bg-red-500/10',
        className
      )}
    >
      {busy && <Loader2 className="h-4 w-4 animate-spin" />}
      {children}
    </button>
  );
}

export function IconButton({
  label,
  onClick,
  disabled,
  children,
  danger,
}: {
  label: string;
  onClick: () => void;
  disabled?: boolean;
  children: ReactNode;
  danger?: boolean;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      onClick={onClick}
      disabled={disabled}
      className={cn(
        'text-muted hover:bg-surface-hover hover:text-fg-strong cursor-pointer rounded-md p-2 transition-colors disabled:cursor-not-allowed disabled:opacity-30',
        danger && 'hover:text-red-400'
      )}
    >
      {children}
    </button>
  );
}

/** The up / down / edit / delete controls on a list row. */
export function RowActions({
  onUp,
  onDown,
  onEdit,
  onDelete,
  first,
  last,
}: {
  onUp: () => void;
  onDown: () => void;
  onEdit: () => void;
  onDelete: () => void;
  first: boolean;
  last: boolean;
}) {
  return (
    <div className="flex shrink-0 items-center">
      <IconButton label="Move up" onClick={onUp} disabled={first}>
        <ArrowUp className="h-4 w-4" />
      </IconButton>
      <IconButton label="Move down" onClick={onDown} disabled={last}>
        <ArrowDown className="h-4 w-4" />
      </IconButton>
      <IconButton label="Edit" onClick={onEdit}>
        <Pencil className="h-4 w-4" />
      </IconButton>
      <IconButton label="Delete" onClick={onDelete} danger>
        <Trash2 className="h-4 w-4" />
      </IconButton>
    </div>
  );
}

export function Card({
  title,
  description,
  actions,
  children,
}: {
  title: string;
  description?: string;
  actions?: ReactNode;
  children: ReactNode;
}) {
  return (
    <section className="bg-surface ring-border rounded-2xl p-5 ring-1 sm:p-6">
      <div className="mb-5 flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-fg-strong text-lg font-semibold">{title}</h2>
          {description && <p className="text-muted mt-1 text-sm">{description}</p>}
        </div>
        {actions}
      </div>
      {children}
    </section>
  );
}

/** Image picker: uploads straight away and hands back the stored URL. */
export function ImageField({
  label,
  value,
  onChange,
  hint,
  round,
}: {
  label: string;
  value: string | undefined;
  onChange: (value: string | undefined) => void;
  hint?: string;
  round?: boolean;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const pick = async (file: File | undefined) => {
    if (!file) return;
    setBusy(true);
    setError('');
    try {
      const { url } = (await uploadFile('/api/admin/upload', file)) as { url: string };
      onChange(url);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
      if (inputRef.current) inputRef.current.value = '';
    }
  };

  return (
    <div className="space-y-1.5">
      <span className="text-fg text-sm font-medium">{label}</span>
      <div className="flex items-center gap-4">
        <div
          className={cn(
            'bg-surface-2 ring-border flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden ring-1',
            round ? 'rounded-full' : 'rounded-lg'
          )}
        >
          {value ? (
            // Plain img: previews any source without next/image config.
            // eslint-disable-next-line @next/next/no-img-element
            <img src={value} alt="" className="h-full w-full object-cover" />
          ) : (
            <ImagePlus className="text-muted h-6 w-6" />
          )}
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="ghost" busy={busy} onClick={() => inputRef.current?.click()}>
            {value ? 'Replace photo' : 'Upload photo'}
          </Button>
          {value && (
            <Button variant="ghost" onClick={() => onChange(undefined)}>
              Remove
            </Button>
          )}
        </div>
        <input
          ref={inputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp,image/gif"
          className="hidden"
          onChange={(e) => pick(e.target.files?.[0])}
        />
      </div>
      {hint && <span className="text-muted block text-xs">{hint}</span>}
      {error && <span className="block text-xs text-red-400">{error}</span>}
    </div>
  );
}

/** Centered dialog rendered into body, with the repo's mounted-guard pattern. */
export function Modal({
  open,
  title,
  onClose,
  children,
  footer,
}: {
  open: boolean;
  title: string;
  onClose: () => void;
  children: ReactNode;
  footer: ReactNode;
}) {
  // True only in the browser, so the portal never renders on the server.
  const mounted = useSyncExternalStore(
    noopSubscribe,
    () => true,
    () => false
  );
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!mounted || !open) return null;
  return createPortal(
    <div className="fixed inset-0 z-[100] flex items-end justify-center bg-black/60 backdrop-blur-sm sm:items-center sm:p-6">
      <div className="bg-surface ring-border flex max-h-[92dvh] w-full max-w-2xl flex-col rounded-t-2xl ring-1 sm:rounded-2xl">
        <div className="border-border flex items-center justify-between border-b px-5 py-4">
          <h3 className="text-fg-strong font-semibold">{title}</h3>
          <IconButton label="Close" onClick={onClose}>
            <X className="h-5 w-5" />
          </IconButton>
        </div>
        <div className="flex-1 space-y-4 overflow-y-auto px-5 py-5">{children}</div>
        <div className="border-border flex justify-end gap-2 border-t px-5 py-4">
          {footer}
        </div>
      </div>
    </div>,
    document.body
  );
}

/** Saves a whole collection and reports how it went. */
export function useSaver<T>(name: string, initial: T) {
  const [data, setData] = useState<T>(initial);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState<{ ok: boolean; text: string } | null>(null);

  useEffect(() => {
    if (!notice?.ok) return;
    const t = setTimeout(() => setNotice(null), 3000);
    return () => clearTimeout(t);
  }, [notice]);

  const save = async (next: T) => {
    setSaving(true);
    setNotice(null);
    try {
      const saved = await saveCollection(name, next);
      setData(saved);
      setNotice({ ok: true, text: 'Saved. The live site shows it now.' });
      return true;
    } catch (e) {
      setNotice({ ok: false, text: (e as Error).message });
      return false;
    } finally {
      setSaving(false);
    }
  };

  return { data, setData, save, saving, notice };
}

export function Notice({ notice }: { notice: { ok: boolean; text: string } | null }) {
  if (!notice) return null;
  return (
    <div
      role="status"
      className={cn(
        'fixed right-4 bottom-4 z-[110] max-w-sm rounded-xl px-4 py-3 text-sm font-medium shadow-2xl ring-1',
        notice.ok
          ? 'bg-surface text-fg-strong ring-emerald-500/40'
          : 'bg-surface ring-red-500/40 text-red-400'
      )}
    >
      {notice.text}
    </div>
  );
}
