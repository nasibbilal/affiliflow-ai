import type {Metadata} from 'next';
import './globals.css';
import { Providers } from '@/components/providers';
import Script from 'next/script';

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
        <Script id="monetag-inpage-push" strategy="afterInteractive">
          {`(function(s){s.dataset.zone='11683206',s.src='https://nap5k.com/tag.min.js'})([document.documentElement, document.body].filter(Boolean).pop().appendChild(document.createElement('script')))`}
        </Script>
      </body>
    </html>
  );
}
