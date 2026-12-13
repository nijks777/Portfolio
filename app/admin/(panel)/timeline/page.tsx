import TimelineEditor from '@/components/Admin/TimelineEditor';
import { getTimeline } from '@/lib/content/store';

export default async function AdminTimelinePage() {
  return <TimelineEditor initial={await getTimeline()} />;
}
