import './globals.css';
import { Be_Vietnam_Pro } from 'next/font/google';
import VisitBeacon from '@/components/VisitBeacon';

const beVietnamPro = Be_Vietnam_Pro({
  subsets: ['vietnamese', 'latin'],
  weight: ['400', '500', '600', '700', '800'],
  display: 'swap',
  variable: '--font-primary',
});

export const metadata = {
  metadataBase: new URL('https://duongbill.fun'),
  title: 'Nguyễn Hải Dương (DuongBill) — Full-Stack Dev, định hướng BA',
  description:
    'Portfolio của Nguyễn Hải Dương — Full-Stack Developer (Next.js, Angular, Java Spring Boot) đang học và định hướng Business Analyst. Sinh viên năm cuối ĐH Điện Lực, GPA 3.68/4.0, từng làm tại MH Solution & Zensho HSC.',
  keywords: [
    'Nguyen Hai Duong',
    'DuongBill',
    'Business Analyst',
    'Technical BA',
    'Workflow Design',
    'Figma',
    'SQL',
    'Jira',
    'Full-Stack Developer',
    'Portfolio',
  ],
  authors: [{ name: 'Nguyễn Hải Dương', url: 'https://duongbill.fun' }],
  openGraph: {
    title: 'Nguyễn Hải Dương — Full-Stack Dev, định hướng BA',
    description:
      'Full-Stack Developer learning to become a Business Analyst — a 3D room tour of my projects, experience and life.',
    type: 'website',
    locale: 'vi_VN',
  },
};

export default function RootLayout({ children }) {
  return (
    <html lang="vi" className={beVietnamPro.variable} suppressHydrationWarning>
      <body suppressHydrationWarning>
        {children}
        <VisitBeacon />
      </body>
    </html>
  );
}
