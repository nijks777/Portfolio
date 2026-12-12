import ResumeEditor from '@/components/Admin/ResumeEditor';
import { resumeInfo } from '@/lib/content/media';

export default async function AdminResumePage() {
  return <ResumeEditor initial={await resumeInfo()} />;
}
