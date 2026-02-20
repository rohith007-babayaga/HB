import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
title: 'HB Ecosystem | Connect Founders & Investors',
    description: 'AngelList-style discovery platform connecting founders, investors, and community.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased min-h-screen bg-startup-static text-slate-900">
        {children}
      </body>
    </html>
  );
}
