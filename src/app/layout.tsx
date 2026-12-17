import type { Metadata } from 'next';
import { Space_Grotesk, Inter, IBM_Plex_Mono } from 'next/font/google';
import { ThemeProvider } from 'next-themes';
import { Toaster } from 'sonner';
import { AppShell } from '@/shared/components/AppShell';
import { ServiceWorkerRegister } from '@/shared/components/ServiceWorkerRegister';
import { NotificationRunner } from '@/shared/components/NotificationRunner';
import './globals.css';

const spaceGrotesk = Space_Grotesk({ subsets: ['latin'], variable: '--font-space-grotesk', display: 'swap' });
const inter = Inter({ subsets: ['latin', 'cyrillic'], variable: '--font-inter', display: 'swap' });
const ibmPlexMono = IBM_Plex_Mono({ subsets: ['latin'], weight: ['400', '500', '600'], variable: '--font-ibm-plex-mono', display: 'swap' });

export const metadata: Metadata = {
  title: 'ReminderBot — Vaqtingizni boshqaring',
  description: "Vaqtingizni boshqaring. Muhim narsalarni unutmang.",
  manifest: '/manifest.json',
  icons: { icon: '/icons/favicon.svg' },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="uz" suppressHydrationWarning>
      <body className={`${spaceGrotesk.variable} ${inter.variable} ${ibmPlexMono.variable}`}>
        <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
          <AppShell>{children}</AppShell>
          <Toaster position="bottom-right" richColors />
          <ServiceWorkerRegister />
          <NotificationRunner />
        </ThemeProvider>
      </body>
    </html>
  );
}
