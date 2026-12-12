import type { Metadata } from "next";
import Link from "next/link";
import "pretendard/dist/web/variable/pretendardvariable.css";
import "./globals.css";
import { BackButton } from "@/components/back-button";
import { Navigation } from "@/components/navigation";

export const metadata: Metadata = {
  title: {
    default: "ASBG Sogang | 함께 배우고 만드는 클라우드",
    template: "%s | ASBG Sogang",
  },
  description:
    "AWS Student Builder Group at Sogang Univ의 세션과 행사, 함께 배우고 만드는 기록.",
};
export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="ko">
      <body>
        <a className="skip-link" href="#main">
          본문으로 바로가기
        </a>
        <header className="site-header page-shell">
          <Link href="/" className="brand" aria-label="ASBG Sogang 홈">
            <strong>
              ASBG <span>Sogang</span>
            </strong>
            <span className="brand-caption">AWS Student Builder Group</span>
          </Link>
          <Navigation />
        </header>
        <main id="main" className="page-shell main-content">
          <BackButton />
          {children}
        </main>
        <footer className="site-footer page-shell">
          <p>AWS Student Builder Group at Sogang Univ</p>
          <div className="footer-end">
            <p>함께 배우고, 직접 만들고, 경험을 나눕니다.</p>
            <details className="footer-tools">
              <summary aria-label="사이트 도구">···</summary>
              <Link href="/sessions/manage">기록 업로드·수정·삭제</Link>
            </details>
          </div>
        </footer>
      </body>
    </html>
  );
}
