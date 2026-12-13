'use client';

import { motion } from 'framer-motion';
import { Phone, Mail, Linkedin, Send, Copy, Check } from 'lucide-react';
import { useState } from 'react';
import type { Profile } from '@/lib/content/types';

export default function ContactView({
  contact,
}: {
  contact: Profile['contact'];
}) {
  const [copiedField, setCopiedField] = useState<string | null>(null);

  // Cards only render for the channels that are filled in from the admin.
  const contactInfo = {
    phone: contact.phone ?? '',
    email: contact.email ?? '',
    linkedin: contact.linkedin ?? '',
  };

  const copyToClipboard = async (text: string, field: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedField(field);
      setTimeout(() => setCopiedField(null), 2000);
    } catch (err) {
      console.error('Failed to copy:', err);
    }
  };

  const channels = [
    contactInfo.phone && {
      key: 'phone',
      title: 'Phone',
      value: contactInfo.phone,
      icon: Phone,
      iconClass: 'bg-emerald-500/15 text-emerald-400',
      action: { label: 'Call now', icon: Phone, href: `tel:${contactInfo.phone}` },
      copy: contactInfo.phone,
    },
    contactInfo.email && {
      key: 'email',
      title: 'Email',
      value: contactInfo.email,
      icon: Mail,
      iconClass: 'bg-accent-soft text-accent',
      action: { label: 'Send email', icon: Send, href: `mailto:${contactInfo.email}` },
      copy: contactInfo.email,
    },
    contactInfo.linkedin && {
      key: 'linkedin',
      title: 'LinkedIn',
      value: 'Connect with me professionally',
      icon: Linkedin,
      iconClass: 'bg-signal-soft text-signal',
      action: {
        label: 'Visit profile',
        icon: Linkedin,
        href: contactInfo.linkedin,
        external: true,
      },
      copy: contactInfo.linkedin,
    },
  ].filter(Boolean) as {
    key: string;
    title: string;
    value: string;
    icon: typeof Phone;
    iconClass: string;
    action: {
      label: string;
      icon: typeof Phone;
      href: string;
      external?: boolean;
    };
    copy: string;
  }[];

  return (
    // One screen at every size: compact heading, cards that sit side by side
    // from tablets up and stack as short rows on phones.
    <div className="relative flex min-h-[100svh] items-center pt-20 pb-8 sm:pt-24">
      <div className="relative z-10 mx-auto w-full max-w-5xl px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: -12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: 'easeOut' }}
          className="mb-8 text-center sm:mb-10"
        >
          <p className="text-accent mb-2 font-mono text-xs font-medium tracking-[0.18em] uppercase">
            Contact
          </p>
          <h1 className="text-fg-strong text-2xl font-bold tracking-tight sm:text-3xl lg:text-4xl">
            Let&apos;s connect
          </h1>
          <p className="text-muted mx-auto mt-2 max-w-xl text-sm sm:text-base">
            Hiring, collaborating or just curious? Pick whichever is easiest.
          </p>
        </motion.div>

        <div className="grid gap-3 sm:grid-cols-3 sm:gap-4">
          {channels.map((c, i) => (
            <motion.div
              key={c.key}
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.1 + i * 0.08 }}
              className="border-border bg-surface/90 hover:border-border-strong flex flex-col rounded-2xl border p-4 shadow-lg shadow-black/10 backdrop-blur-sm transition-colors sm:p-5"
            >
              <div className="flex items-center gap-3">
                <span
                  className={`inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${c.iconClass}`}
                >
                  <c.icon className="h-5 w-5" aria-hidden="true" />
                </span>
                <div className="min-w-0">
                  <h2 className="text-fg-strong text-sm font-semibold">{c.title}</h2>
                  <p className="text-fg text-sm [overflow-wrap:anywhere]">
                    {c.value}
                  </p>
                </div>
              </div>
              <div className="mt-4 flex gap-2 sm:mt-auto sm:pt-4">
                <a
                  href={c.action.href}
                  {...(c.action.external
                    ? { target: '_blank', rel: 'noopener noreferrer' }
                    : {})}
                  className="bg-accent text-accent-contrast hover:bg-accent-strong focus-visible:outline-accent inline-flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-lg px-3 py-2.5 text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2"
                >
                  <c.action.icon className="h-4 w-4" aria-hidden="true" />
                  {c.action.label}
                </a>
                <button
                  type="button"
                  onClick={() => copyToClipboard(c.copy, c.key)}
                  aria-label={`Copy ${c.title.toLowerCase()}`}
                  title={`Copy ${c.title.toLowerCase()}`}
                  className="border-border-strong text-fg hover:bg-surface-hover focus-visible:outline-accent inline-flex cursor-pointer items-center justify-center rounded-lg border px-3 py-2.5 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2"
                >
                  {copiedField === c.key ? (
                    <Check className="text-ok h-4 w-4" />
                  ) : (
                    <Copy className="h-4 w-4" />
                  )}
                </button>
              </div>
            </motion.div>
          ))}
        </div>
        <p className="sr-only" aria-live="polite">
          {copiedField ? 'Copied to clipboard' : ''}
        </p>
      </div>
    </div>
  );
}
