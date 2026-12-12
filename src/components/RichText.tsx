import { Fragment } from 'react';

/**
 * Renders the small markup allowed in editable intros:
 *   **bold**      -> emphasised text
 *   {experience}  -> the live experience duration, highlighted
 * Everything else is plain text (no HTML is ever injected).
 */
export default function RichText({
  text,
  experience,
}: {
  text: string;
  experience?: string;
}) {
  const parts = text.split(/(\*\*[^*]+\*\*|\{experience\})/g);
  return (
    <>
      {parts.map((part, i) => {
        if (part === '{experience}') {
          return (
            <span key={i} className="text-accent font-semibold">
              {experience ?? ''}
            </span>
          );
        }
        if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
          return (
            <span key={i} className="text-fg-strong font-semibold">
              {part.slice(2, -2)}
            </span>
          );
        }
        return <Fragment key={i}>{part}</Fragment>;
      })}
    </>
  );
}
