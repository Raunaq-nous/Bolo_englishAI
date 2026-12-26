import type { Metadata, Viewport } from 'next';
import './globals.css';
import { AccessibilityProvider } from '@/components/ui/AccessibilityProvider';
import { TopBar, BottomBar, Foot } from '@/components/Shell';

export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#ffffff' },
    { media: '(prefers-color-scheme: dark)', color: '#000000' },
  ],
  width: 'device-width',
  initialScale: 1,
};

export const metadata: Metadata = {
  title: 'Bolo English: say it in English',
  description: 'For people who think in Hindi. Press, speak, and hear how to say it in English.',
  manifest: '/manifest.json',
  appleWebApp: { capable: true, statusBarStyle: 'default', title: 'Bolo English' },
  icons: { icon: '/icon-192.png', apple: '/apple-touch-icon.png' },
};

// Sets day or night before the first paint, so the page never flashes the wrong one.
const early = `try{var s=JSON.parse(localStorage.getItem('bolo_settings')||'{}'),d=document.documentElement;d.dataset.theme=s.theme&&s.theme!=='auto'?s.theme:(matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light');d.dataset.text=s.fontSize||'normal';d.dataset.contrast=s.highContrast?'more':'normal'}catch(e){}`;
const worker = `if('serviceWorker' in navigator)addEventListener('load',function(){navigator.serviceWorker.register('/sw.js').catch(function(){})})`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="hi" data-theme="light" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: early }} />
      </head>
      <body>
        <AccessibilityProvider>
          <TopBar />
          <main id="main" className="wrap">{children}</main>
          <Foot />
          <BottomBar />
        </AccessibilityProvider>
        <script dangerouslySetInnerHTML={{ __html: worker }} />
      </body>
    </html>
  );
}
