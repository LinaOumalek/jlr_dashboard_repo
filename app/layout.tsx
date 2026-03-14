import React from 'react';
import './globals.css';
import { cn } from '@/lib/utils';
import { Geist } from 'next/font/google';
import { ThemeProvider } from 'next-themes';
import type { Metadata } from 'next';

// Metadata for Next.js
const defaultUrl = process.env.VERCEL_URL
  ? `https://${process.env.VERCEL_URL}`
  : 'http://localhost:3000';

export const metadata: Metadata = {
  metadataBase: new URL(defaultUrl),
  title: 'Dashboard',
  description: 'Internal Analytics Dashboard',
};

// Geist font setup
const geistSans = Geist({
  variable: '--font-geist-sans',
  display: 'swap',
  subsets: ['latin'],
});

// Root layout
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`${geistSans.className} antialiased ${cn('font-sans bg-gray-50')}`}>
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange
        >
          {children}
        </ThemeProvider>
      </body>
    </html>
  );
}
