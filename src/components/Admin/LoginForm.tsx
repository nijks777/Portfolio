'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Lock } from 'lucide-react';
import { adminFetch } from './api';
import { Button, Field, TextInput } from './ui';

export default function LoginForm({ configured }: { configured: boolean }) {
  const router = useRouter();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      await adminFetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password }),
      });
      router.replace('/admin');
      router.refresh();
    } catch (err) {
      setError((err as Error).message);
      setBusy(false);
    }
  };

  return (
    <div className="flex min-h-dvh items-center justify-center px-4">
      <form
        onSubmit={submit}
        className="bg-surface ring-border w-full max-w-sm space-y-5 rounded-2xl p-6 shadow-2xl ring-1 sm:p-8"
      >
        <div className="space-y-2 text-center">
          <div className="bg-accent-soft mx-auto flex h-12 w-12 items-center justify-center rounded-full">
            <Lock className="text-accent h-5 w-5" />
          </div>
          <h1 className="text-fg-strong text-xl font-bold">Portfolio admin</h1>
          <p className="text-muted text-sm">Sign in to edit your site.</p>
        </div>

        {!configured && (
          <p className="rounded-lg bg-amber-500/10 px-3 py-2 text-xs text-amber-400">
            Login isn&apos;t set up on this server yet. Set ADMIN_USERNAME,
            ADMIN_PASSWORD_HASH and ADMIN_SESSION_SECRET, then restart.
          </p>
        )}

        <Field label="Username">
          <TextInput
            value={username}
            onChange={setUsername}
            autoComplete="username"
            autoCapitalize="none"
            required
          />
        </Field>
        <Field label="Password">
          <TextInput
            type="password"
            value={password}
            onChange={setPassword}
            autoComplete="current-password"
            required
          />
        </Field>

        {error && <p className="text-sm text-red-400">{error}</p>}

        <Button type="submit" busy={busy} className="w-full">
          Sign in
        </Button>
      </form>
    </div>
  );
}
