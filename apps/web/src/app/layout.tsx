import type { Metadata, Viewport } from 'next';
import { GeistSans } from 'geist/font/sans';
import { GeistMono } from 'geist/font/mono';
import { ThemeProvider } from '@/components/layout/theme-provider';
import { QueryProvider } from '@/components/layout/query-provider';
import { Toaster } from '@/components/ui/toaster';
import '@/styles/globals.css';

export const metadata: Metadata = {
  title: {
    default: 'FluencyOS',
    template: '%s | FluencyOS',
  },
  description:
    'Advanced language learning tracker, knowledge management system, and analytics platform.',
  keywords: ['language learning', 'vocabulary tracker', 'spaced repetition', 'CEFR', 'analytics'],
  authors: [{ name: 'FluencyOS' }],
  creator: 'FluencyOS',
  openGraph: {
    type: 'website',
    locale: 'en_US',
    url: 'https://fluencyos.app',
    title: 'FluencyOS',
    description: 'Advanced language learning tracker and analytics platform',
    siteName: 'FluencyOS',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'FluencyOS',
    description: 'Advanced language learning tracker and analytics platform',
  },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: 'white' },
    { media: '(prefers-color-scheme: dark)', color: '#09090b' },
  ],
  width: 'device-width',
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      className={`${GeistSans.variable} ${GeistMono.variable}`}
      suppressHydrationWarning
    >
      <body className="min-h-screen bg-background font-sans antialiased">
        <ThemeProvider attribute="class" defaultTheme="dark" enableSystem disableTransitionOnChange>
          <QueryProvider>
            {children}
            <Toaster />
          </QueryProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
