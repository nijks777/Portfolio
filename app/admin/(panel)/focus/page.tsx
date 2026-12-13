import FocusEditor from '@/components/Admin/FocusEditor';
import { getFocus } from '@/lib/content/store';

export default async function AdminFocusPage() {
  return <FocusEditor initial={await getFocus()} />;
}
