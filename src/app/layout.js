import './globals.css';
import { Be_Vietnam_Pro } from 'next/font/google';
import DraggableChatbot from '@/components/DraggableChatbot';

const beVietnamPro = Be_Vietnam_Pro({
  subsets: ['vietnamese', 'latin'],
  weight: ['400', '500', '600', '700', '800'],
  display: 'swap',
  variable: '--font-primary',
});

export const metadata = {
  metadataBase: new URL('https://duongbill.fun'),
  title: 'Nguyễn Hải Dương (DuongBill) — Full-Stack Developer Portfolio',
  description:
    'Portfolio của Nguyễn Hải Dương — Lập trình viên Full-Stack (Next.js, React, Angular, Java Spring Boot, Node.js, AI Agents). GPA 3.67/4.0, kinh nghiệm phát triển hệ thống doanh nghiệp tại MII Solution & Zensho HSC.',
  keywords: [
    'Nguyen Hai Duong',
    'DuongBill',
    'Full-Stack Developer',
    'Next.js',
    'React',
    'Angular',
    'Java Spring Boot',
    'Node.js',
    'TypeScript',
    'Portfolio',
  ],
  authors: [{ name: 'Nguyễn Hải Dương', url: 'https://duongbill.fun' }],
  openGraph: {
    title: 'Nguyễn Hải Dương — Full-Stack Developer Portfolio',
    description:
      'Full-Stack Developer specializing in Next.js, Angular, Java Spring Boot, Node.js & AI-assisted engineering.',
    type: 'website',
    locale: 'vi_VN',
  },
};

export default function RootLayout({ children }) {
  return (
    <html lang="vi" className={beVietnamPro.variable} suppressHydrationWarning>
      <body suppressHydrationWarning>
        {children}
        <DraggableChatbot />
      </body>
    </html>
  );
}
