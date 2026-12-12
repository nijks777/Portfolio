import Header from '@/components/Header';
import ChatBot from '@/components/ChatBot';
import { getProfile } from '@/lib/content/store';

/** Public site chrome. The admin portal has its own layout without it. */
export default async function SiteLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const profile = await getProfile();
  return (
    <>
      <Header name={profile.name} />
      <main>{children}</main>
      <ChatBot />
    </>
  );
}
