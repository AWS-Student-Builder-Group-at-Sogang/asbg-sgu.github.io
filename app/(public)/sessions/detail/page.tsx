import { Suspense } from "react";
import type { Metadata } from "next";
import { ArchiveDetail } from "@/components/archive-detail";
export const metadata: Metadata = { title: "활동 기록" };
export default function DetailPage() {
  return (
    <Suspense fallback={<p role="status">기록을 불러오는 중입니다.</p>}>
      <ArchiveDetail />
    </Suspense>
  );
}
