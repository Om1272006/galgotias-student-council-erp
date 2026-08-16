import type { Metadata, Viewport } from 'next';
import { SpeedInsights } from '@vercel/speed-insights/next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Galgotias Student Council (GSC) | Official Student ERP Portal',
  description: 'Official Student Registration and Club Management ERP Portal of Galgotias Student Council, Galgotias University.',
  keywords: ['Galgotias University', 'Galgotias Student Council', 'GSC', 'Club Registration', 'Student ERP'],
  authors: [{ name: 'Galgotias Student Council' }],
  icons: {
    icon: '/favicon.ico',
  },
};

export const viewport: Viewport = {
  themeColor: '#0E2442',
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="h-full">
      <body className="h-full flex flex-col antialiased text-slate-900 bg-slate-50">
        {children}
        <SpeedInsights />
      </body>
    </html>
  );
}
