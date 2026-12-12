import LearningsView from '@/components/Learnings/LearningsView';
import { getCertificates } from '@/lib/content/store';

export const dynamic = 'force-dynamic';

export default async function LearningsPage() {
  const { certificates } = await getCertificates();
  return <LearningsView certificates={certificates} />;
}
