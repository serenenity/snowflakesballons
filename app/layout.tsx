import type {Metadata} from 'next';
import { Inter } from 'next/font/google';
import './globals.css'; // Global styles

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-sans',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'Animation & Audio Presentation Board',
  description: 'Interactive presentation displaying snowflake and balloon effects with real-time synthesized audio looping.',
};

export default function RootLayout({children}: {children: React.ReactNode}) {
  return (
    <html lang="en" className={`${inter.variable}`}>
      <body suppressHydrationWarning className="font-sans antialiased text-neutral-950 bg-[#FBFBF9] min-h-screen SelectionColor">
        {children}
      </body>
    </html>
  );
}
