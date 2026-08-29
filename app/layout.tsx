import type {Metadata} from 'next';
import './globals.css';
import { Providers } from '@/components/providers';

export const metadata: Metadata = {
  title: 'AffiliatePro | AI Marketing Automation',
  description: 'All-In-One Affiliate Marketing Automation SaaS Platform',
  other: {
    monetag: '307c0846b151849f22b5c48663c7ca18',
  },
};

export default function RootLayout({children}: {children: React.ReactNode}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <meta name="monetag" content="307c0846b151849f22b5c48663c7ca18" />
      </head>
      <body className="bg-slate-900 text-slate-200 min-h-screen flex flex-col font-sans antialiased" suppressHydrationWarning>
        <Providers>
          {children}
        </Providers>
      </body>
    </html>
  );
}
