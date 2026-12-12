"use client";
import { useState } from "react";
import { ArchiveCard } from "@/components/archive-card";
import { archive, typeLabels } from "@/lib/content";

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
      <p className="muted archive-count" role="status">
        {entries.length}개의 기록
      </p>
      <div className="session-grid" data-count={Math.min(entries.length, 3)}>
        {entries.map((entry) => (
          <ArchiveCard entry={entry} key={entry.id} />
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
