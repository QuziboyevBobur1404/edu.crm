import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import { Providers } from '@/components/providers';
import { AnimatedBackground } from '@/components/layout/animated-background';
import { Toaster } from 'sonner';
import '@/styles/globals.css';

const inter = Inter({ subsets: ['latin'], variable: '--font-sans' });

export const metadata: Metadata = {
  title: 'EduCRM — Ta\'lim Markazi Boshqaruv Tizimi',
  description: 'Enterprise Education CRM System',
  icons: { icon: '/favicon.ico' },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="uz" suppressHydrationWarning>
      <body className={`${inter.variable} font-sans antialiased`}>
        <Providers>
          <AnimatedBackground />
          {children}
        </Providers>
        <Toaster richColors position="top-right" closeButton duration={4000} />
      </body>
    </html>
  );
}
