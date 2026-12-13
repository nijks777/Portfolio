import Header from '@/components/Header';
import NeuralBackground from '@/components/Background/NeuralBackground';
import AmbientDemos from '@/components/Background/AmbientDemos';
import ChatBot from '@/components/ChatBot';
import ReducedMotion from '@/components/ReducedMotion';
import { getFocus, getProfile } from '@/lib/content/store';
import { chatEnabled } from '@/lib/chat/enabled';
import { getExperienceDuration } from '@/lib/experience';

/** Public site chrome. The admin portal has its own layout without it. */
export default async function SiteLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const [profile, focus] = await Promise.all([getProfile(), getFocus()]);
  const topics = focus.topics
    .filter((t) => !t.hidden)
    .map(({ kind, title }) => ({ kind, title }));
  return (
    <ReducedMotion>
      <NeuralBackground />
      <AmbientDemos topics={topics} />
      <Header name={profile.name} />
      <main>{children}</main>
      <ChatBot
        ownerName={profile.name.split(' ')[0]}
        experience={getExperienceDuration(profile.careerStartDate)}
        aiEnabled={chatEnabled()}
      />
    </ReducedMotion>
  );
}
