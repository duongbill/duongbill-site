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
  title: 'Nguyễn Hải Dương (DuongBill) — Business Analyst Portfolio',
  description:
    'Portfolio của Nguyễn Hải Dương — Business Analyst với nền tảng kỹ thuật Full-Stack (Requirement Analysis, Workflow Design, Figma, SQL, Jira, Next.js, Angular, Java Spring Boot). GPA 3.68/4.0, kinh nghiệm làm việc tại MH Solution & Zensho HSC.',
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
    title: 'Nguyễn Hải Dương — Business Analyst Portfolio',
    description:
      'Business Analyst with hands-on Full-Stack engineering background — Requirement Analysis, Workflow Design, Figma, SQL, Jira & AI-assisted delivery.',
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
