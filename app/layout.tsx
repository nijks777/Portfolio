import type { Metadata } from 'next';
import { Geist, Geist_Mono } from 'next/font/google';
import './globals.css';
import { getProfile } from '@/lib/content/store';
import { getExperienceDuration } from '@/lib/experience';

const geistSans = Geist({
  variable: '--font-geist-sans',
  subsets: ['latin'],
});

const geistMono = Geist_Mono({
  variable: '--font-geist-mono',
  subsets: ['latin'],
});

export async function generateMetadata(): Promise<Metadata> {
  const profile = await getProfile();
  return {
    title: profile.seo.title,
    // The description may use {experience}, like the intros.
    description: profile.seo.description.replaceAll(
      '{experience}',
      getExperienceDuration(profile.careerStartDate)
    ),
  };
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${geistSans.variable} ${geistMono.variable} bg-bg text-fg font-sans antialiased`}
      >
        {children}
      </body>
    </html>
  );
}
