"use client";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { archive, typeLabels } from "@/lib/content";
import { Markdown } from "@/components/markdown";
export function ArchiveDetail() {
  const id = useSearchParams().get("id");
  const entry = archive.find((entry) => entry.id === id);
  if (!entry)
    return (
      <section>
        <h1>기록을 찾을 수 없습니다</h1>
        <p className="lead">
          주소를 확인하거나 세션 및 행사 목록에서 기록을 선택해 주세요.
        </p>
        <Link className="button secondary" href="/sessions">
          목록 보기
        </Link>
      </section>
    );
  return (
    <article className="reading-width">
      <header className="intro">
        <div className="entry-meta">
          <span className="badge">{typeLabels[entry.type]}</span>
          <time dateTime={entry.date}>{entry.date}</time>
        </div>
        <h1>{entry.title}</h1>
        <p className="lead">{entry.summary}</p>
      </header>
      <Markdown>{entry.body}</Markdown>
      <div className="separated">
        <div className="button-row">
          <Link href="/sessions">전체 기록 보기</Link>
          <Link href="/sessions/manage">기록 편집</Link>
        </div>
      </div>
    </article>
  );
}
