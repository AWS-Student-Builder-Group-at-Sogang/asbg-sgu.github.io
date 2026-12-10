import Link from "next/link";
import type { Metadata } from "next";
import { ArchiveList } from "@/components/archive-list";
export const metadata: Metadata = { title: "세션 및 행사" };
export default function SessionsPage() {
  return (
    <>
      <header className="intro">
        <p className="eyebrow">ASBG Archive</p>
        <h1>세션 및 행사</h1>
        <p className="intro-description">
          함께 배우고 만든 것들, 그리고 사람들과 나눈 경험을 기록합니다.
        </p>
      </header>
      <div className="button-row archive-tools">
        <Link href="/sessions/manage" className="button secondary">
          기록 업로드·수정·삭제
        </Link>
      </div>
      <ArchiveList />
    </>
  );
}
