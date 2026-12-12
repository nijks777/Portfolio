import ContactView from '@/components/Contact/ContactView';
import { getProfile } from '@/lib/content/store';

export const dynamic = 'force-dynamic';

export default async function ContactPage() {
  const { contact } = await getProfile();
  return <ContactView contact={contact} />;
}
