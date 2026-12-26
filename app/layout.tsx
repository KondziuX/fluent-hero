import { ClerkProvider } from '@clerk/nextjs';
import type { Metadata, Viewport } from 'next';
import { Inter } from 'next/font/google';
import { ServiceWorkerRegistration } from '@/components/service-worker-registration';
import { Toaster } from '@/components/ui/sonner';
import { clerkAppearance, THEME_BACKGROUND } from '@/lib/theme';
import './globals.css';

const inter = Inter({ subsets: ['latin', 'latin-ext'] });

export const metadata: Metadata = {
  title: 'Fluent Hero',
  description: 'Trening swobodnego mówienia po angielsku',
  icons: { apple: '/icons/icon-192.png' },
};

export const viewport: Viewport = {
  themeColor: THEME_BACKGROUND,
  colorScheme: 'dark',
  viewportFit: 'cover',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <ClerkProvider appearance={clerkAppearance}>
      <html lang="pl">
        <body className={inter.className}>
          {children}
          <Toaster />
          <ServiceWorkerRegistration />
        </body>
      </html>
    </ClerkProvider>
  );
}
