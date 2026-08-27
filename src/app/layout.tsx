import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: '直播间顶氛围工具',
  description: '直播间顶氛围装修工具 - 规模化生产工具',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="zh-CN">
      <body className="antialiased">{children}</body>
    </html>
  );
}