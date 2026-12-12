import Header from '@/components/Header';
import NeuralBackground from '@/components/Background/NeuralBackground';
import ChatBot from '@/components/ChatBot';
import { getProfile } from '@/lib/content/store';
import { chatEnabled } from '@/lib/chat/enabled';

/** Public site chrome. The admin portal has its own layout without it. */
export default async function SiteLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const profile = await getProfile();
  return (
    <>
      <NeuralBackground />
      <Header name={profile.name} />
      <main>{children}</main>
      <ChatBot
        ownerName={profile.name.split(' ')[0]}
        aiEnabled={chatEnabled()}
      />
    </>
  );
}
