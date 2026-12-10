"use client";
import { useState } from "react";
import Link from "next/link";
import { archive, entryHref, typeLabels } from "@/lib/content";

export function ArchiveList() {
  const [search, setSearch] = useState("");
  const [type, setType] = useState("");
  const entries = archive.filter(
    (entry) =>
      (!type || entry.type === type) &&
      `${entry.title} ${entry.summary}`
        .toLowerCase()
        .includes(search.toLowerCase()),
  );
  return (
    <>
      <div className="filters">
        <div className="field">
          <label htmlFor="archive-search">기록 검색</label>
          <input
            id="archive-search"
            type="search"
            placeholder="제목이나 요약으로 검색"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
        </div>
        <div className="field">
          <label htmlFor="archive-type">활동 유형</label>
          <select
            id="archive-type"
            value={type}
            onChange={(event) => setType(event.target.value)}
          >
            <option value="">전체</option>
            {Object.entries(typeLabels).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </div>
      </div>
      <p className="muted" role="status">
        {entries.length}개의 기록
      </p>
      <div className="session-grid">
        {entries.map((entry) => (
          <article className="session-card" key={entry.id}>
            <div className="entry-meta">
              <span className="badge">{typeLabels[entry.type]}</span>
              <time dateTime={entry.date}>{entry.date}</time>
            </div>
            <h2>
              <Link href={entryHref(entry.id)}>{entry.title}</Link>
            </h2>
            <p>{entry.summary}</p>
          </article>
        ))}
      </div>
      {!entries.length && (
        <p className="empty-state">
          {archive.length
            ? "검색 조건에 맞는 기록이 없습니다."
            : "아직 등록된 세션 및 행사 기록이 없습니다."}
        </p>
      )}
    </>
  );
}
