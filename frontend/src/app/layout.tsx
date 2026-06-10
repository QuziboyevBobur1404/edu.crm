import type { Metadata } from 'next';
import localFont from 'next/font/local';
import { Providers } from '@/components/providers';
import { AnimatedBackground } from '@/components/layout/animated-background';
import { Toaster } from 'sonner';
import '@/styles/globals.css';

const inter = localFont({
  src: [
    { path: '../../public/fonts/InterVariable.woff2', style: 'normal' },
    { path: '../../public/fonts/InterVariable-Italic.woff2', style: 'italic' },
  ],
  variable: '--font-sans',
  display: 'swap',
});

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
