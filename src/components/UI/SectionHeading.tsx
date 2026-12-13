import { cn } from '@/lib/utils';

/** Eyebrow + title + optional lead, used to open each section the same way. */
export default function SectionHeading({
  eyebrow,
  title,
  lead,
  as: Tag = 'h2',
  id,
  className,
}: {
  id?: string;
  eyebrow?: string;
  title: string;
  lead?: string;
  as?: 'h1' | 'h2';
  className?: string;
}) {
  return (
    <div className={cn('max-w-2xl', className)}>
      {eyebrow && (
        <p className="text-accent mb-3 flex items-center gap-2 font-mono text-xs font-medium tracking-[0.18em] uppercase">
          <span className="bg-accent inline-block h-px w-6" />
          {eyebrow}
        </p>
      )}
      <Tag
        id={id}
        className={cn(
          'text-fg-strong font-bold tracking-tight',
          Tag === 'h1' ? 'text-3xl sm:text-4xl lg:text-5xl' : 'text-2xl sm:text-3xl lg:text-4xl'
        )}
      >
        {title}
      </Tag>
      {lead && <p className="text-muted mt-4 text-base leading-relaxed sm:text-lg">{lead}</p>}
    </div>
  );
}
