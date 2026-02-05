import type {Metadata} from 'next';
import './globals.css';
import { FirebaseClientProvider } from '@/firebase/client-provider';

export const metadata: Metadata = {
  title: 'Music Creator Pro | AI 가사 및 MV 프롬프트 제작',
  description: '가사 생성, Suno 프롬프트 변환 및 마케팅 자료 생성을 위한 AI 기반 6단계 워크플로우.',
};

// 앱 전체의 서버 액션 및 API 제한 시간을 3분(180초)으로 상향 설정
// 대규모 MV 씬(32개 이상) 생성 시의 504 타임아웃을 방지합니다.
export const maxDuration = 180;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ko">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&display=swap" rel="stylesheet" />
      </head>
      <body className="font-body antialiased bg-background text-foreground">
        <FirebaseClientProvider>
          {children}
        </FirebaseClientProvider>
      </body>
    </html>
  );
}
