'use client';

/** fetch wrapper for the admin API: JSON in/out, readable errors. */
export async function adminFetch<T>(url: string, init: RequestInit = {}): Promise<T> {
  const res = await fetch(url, { credentials: 'same-origin', cache: 'no-store', ...init });
  const body = (await res.json().catch(() => ({}))) as { error?: string };
  if (res.status === 401 && !url.endsWith('/login')) {
    window.location.href = '/admin/login';
  }
  if (!res.ok) {
    throw new Error(body.error || `Request failed (${res.status})`);
  }
  return body as T;
}

export function saveCollection<T>(name: string, value: T) {
  return adminFetch<T>(`/api/admin/content/${name}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(value),
  });
}

export function uploadFile(url: string, file: File) {
  const form = new FormData();
  form.append('file', file);
  return adminFetch<Record<string, unknown>>(url, { method: 'POST', body: form });
}

/** Lowercase dash id from a name, with a short random tail so it's unique. */
export function makeId(name: string) {
  const base = name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 40);
  return `${base || 'item'}-${Math.random().toString(36).slice(2, 6)}`;
}

export function move<T>(list: T[], index: number, delta: number): T[] {
  const target = index + delta;
  if (target < 0 || target >= list.length) return list;
  const next = [...list];
  [next[index], next[target]] = [next[target], next[index]];
  return next;
}
