'use client';

import { Eye, EyeOff } from 'lucide-react';
import type { FocusData, FocusTopic } from '@/lib/content/types';
import { move } from './api';
import {
  Button,
  Card,
  Field,
  IconButton,
  Notice,
  TagInput,
  TextArea,
  TextInput,
  useSaver,
} from './ui';
import { ArrowDown, ArrowUp } from 'lucide-react';

const ANIMATION_NAMES: Record<FocusTopic['kind'], string> = {
  rag: 'Retrieval animation',
  agents: 'Agent loop animation',
  multimodal: 'Multimodal animation',
  'structured-output': 'Schema animation',
  guardrails: 'Guardrail animation',
  evals: 'Eval scoreboard animation',
};

export default function FocusEditor({ initial }: { initial: FocusData }) {
  const { data, setData, save, saving, notice } = useSaver('focus', initial);

  const setTopic = (i: number, patch: Partial<FocusTopic>) =>
    setData((d) => ({
      ...d,
      topics: d.topics.map((t, j) => (j === i ? { ...t, ...patch } : t)),
    }));

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        save(data);
      }}
      className="space-y-6"
    >
      <Card
        title="Learning topics"
        description="The topics you're learning. They show as a short list on the home page, and their animations run faintly in the background of every page. Hide a topic to remove both."
      >
        <div className="space-y-4">
          <Field label="Heading">
            <TextInput value={data.heading} onChange={(v) => setData({ ...data, heading: v })} />
          </Field>
          <Field label="Line under the heading">
            <TextInput
              value={data.subheading}
              onChange={(v) => setData({ ...data, subheading: v })}
            />
          </Field>
        </div>
      </Card>

      {data.topics.map((topic, i) => (
        <Card
          key={topic.kind}
          title={topic.title || ANIMATION_NAMES[topic.kind]}
          description={`${ANIMATION_NAMES[topic.kind]}${topic.hidden ? ' · hidden' : ''}`}
          actions={
            <div className="flex items-center">
              <IconButton
                label="Move up"
                disabled={i === 0}
                onClick={() => setData({ ...data, topics: move(data.topics, i, -1) })}
              >
                <ArrowUp className="h-4 w-4" />
              </IconButton>
              <IconButton
                label="Move down"
                disabled={i === data.topics.length - 1}
                onClick={() => setData({ ...data, topics: move(data.topics, i, 1) })}
              >
                <ArrowDown className="h-4 w-4" />
              </IconButton>
              <IconButton
                label={topic.hidden ? 'Show on the site' : 'Hide from the site'}
                onClick={() => setTopic(i, { hidden: !topic.hidden })}
              >
                {topic.hidden ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </IconButton>
            </div>
          }
        >
          <div className="space-y-4">
            <Field label="Title">
              <TextInput value={topic.title} onChange={(v) => setTopic(i, { title: v })} />
            </Field>
            <Field label="What you do with it">
              <TextArea rows={3} value={topic.blurb} onChange={(v) => setTopic(i, { blurb: v })} />
            </Field>
            <Field label="Tags">
              <TagInput value={topic.tags} onChange={(v) => setTopic(i, { tags: v })} />
            </Field>
          </div>
        </Card>
      ))}

      <div className="flex justify-end">
        <Button type="submit" busy={saving}>
          Save learning topics
        </Button>
      </div>
      <Notice notice={notice} />
    </form>
  );
}
