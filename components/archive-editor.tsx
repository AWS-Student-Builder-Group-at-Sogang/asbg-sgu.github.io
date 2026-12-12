"use client";
import { useEffect, useState, type ChangeEvent } from "react";
import { archive, typeLabels, type ArchiveEntry } from "@/lib/content";
import {
  parseArchive,
  saveEntry,
  serializeArchive,
} from "@/lib/archive-editor";
import { Markdown } from "@/components/markdown";

const storageKey = "asbg-archive-workspace-v1";
function emptyEntry(): ArchiveEntry {
  return {
    id: "",
    title: "",
    date: "",
    type: "TECH_TALK",
    summary: "",
    body: "",
  };
}

export function ArchiveEditor() {
  const [entries, setEntries] = useState<ArchiveEntry[]>(archive);
  const [form, setForm] = useState<ArchiveEntry>(emptyEntry);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [dirty, setDirty] = useState(false);
  const [changed, setChanged] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    const warn = (event: BeforeUnloadEvent) => {
      if (dirty || changed) {
        event.preventDefault();
        event.returnValue = "";
      }
    };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty, changed]);

  function update<K extends keyof ArchiveEntry>(
    key: K,
    value: ArchiveEntry[K],
  ) {
    setForm((current) => ({ ...current, [key]: value }));
    setDirty(true);
    setMessage("");
    setError("");
  }
  function discardForm() {
    return (
      !dirty ||
      window.confirm("작업본에 적용하지 않은 입력이 있습니다. 입력을 버릴까요?")
    );
  }
  function select(entry?: ArchiveEntry) {
    if (!discardForm()) return;
    setForm(entry ? { ...entry } : emptyEntry());
    setEditingId(entry?.id ?? null);
    setDirty(false);
    setError("");
    setMessage("");
  }
  function persist(next: ArchiveEntry[]) {
    setEntries(next);
    setChanged(true);
    try {
      localStorage.setItem(storageKey, serializeArchive(next));
      return true;
    } catch {
      setError(
        "브라우저에 작업본을 보관하지 못했습니다. 페이지를 닫기 전에 파일을 내려받아 주세요.",
      );
      return false;
    }
  }
  function apply() {
    try {
      const next = saveEntry(entries, form, editingId);
      setError("");
      persist(next);
      setDirty(false);
      setEditingId(form.id);
      setForm(next.find((entry) => entry.id === form.id) ?? form);
      setMessage(
        "작업본에 적용했습니다. 공개 사이트는 아직 변경되지 않았습니다.",
      );
    } catch (error) {
      setError(
        error instanceof Error && !("issues" in error)
          ? error.message
          : "ID, 제목, 날짜, 본문과 글자 수를 확인해 주세요. ID는 중복될 수 없습니다.",
      );
    }
  }
  function remove(entry: ArchiveEntry) {
    if (
      !discardForm() ||
      !window.confirm(
        `‘${entry.title}’을 작업본에서 삭제할까요? 파일 반영 및 배포 전까지 공개 기록은 유지됩니다.`,
      )
    )
      return;
    setError("");
    persist(entries.filter((item) => item.id !== entry.id));
    setForm(emptyEntry());
    setEditingId(null);
    setDirty(false);
    setMessage("작업본에서 삭제했습니다. 변경 파일을 내려받아 반영해 주세요.");
  }
  async function importFile(
    event: ChangeEvent<HTMLInputElement>,
    markdown = false,
  ) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    if (file.size > (markdown ? 400000 : 5000000)) {
      setError(
        "파일이 너무 큽니다. 본문은 400KB, 아카이브는 5MB 이하로 선택해 주세요.",
      );
      return;
    }
    if (
      markdown
        ? form.body &&
          !window.confirm("현재 본문을 Markdown 파일 내용으로 바꿀까요?")
        : !window.confirm(
            "현재 입력과 작업본을 선택한 파일로 교체할까요? 필요한 내용은 먼저 내려받아 주세요.",
          )
    )
      return;
    setBusy(true);
    setError("");
    try {
      const text = await file.text();
      if (markdown) update("body", text);
      else {
        const next = parseArchive(text);
        persist(next);
        setForm(emptyEntry());
        setEditingId(null);
        setDirty(false);
        setMessage(
          "파일을 작업본으로 불러왔습니다. 공개 사이트는 변경되지 않았습니다.",
        );
      }
    } catch {
      setError(
        "파일을 읽을 수 없거나 형식이 올바르지 않습니다. 기존 입력과 작업본은 유지했습니다.",
      );
    } finally {
      setBusy(false);
    }
  }
  function restore() {
    if (
      !window.confirm(
        "이 브라우저에 보관한 작업본으로 현재 입력과 목록을 교체할까요?",
      )
    )
      return;
    try {
      const stored = localStorage.getItem(storageKey);
      if (!stored) {
        setError("이 브라우저에 보관된 작업본이 없습니다.");
        return;
      }
      const next = parseArchive(stored);
      setEntries(next);
      setChanged(true);
      setForm(emptyEntry());
      setEditingId(null);
      setDirty(false);
      setError("");
      setMessage(
        "브라우저 작업본을 불러왔습니다. 최신 공개 기록과 비교한 뒤 반영해 주세요.",
      );
    } catch {
      setError("보관된 작업본을 읽지 못했습니다. 현재 작업본은 유지했습니다.");
    }
  }
  function download() {
    try {
      const blob = new Blob([serializeArchive(entries)], {
        type: "application/json;charset=utf-8",
      });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = "archive.json";
      document.body.appendChild(link);
      link.click();
      link.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      setChanged(false);
      setError("");
      setMessage(
        "파일 다운로드를 요청했습니다. 내려받은 archive.json을 저장소의 content/archive.json에 반영하고 재배포해 주세요.",
      );
    } catch {
      setError(
        "다운로드를 시작하지 못했습니다. 작업본은 유지되어 있으니 다시 시도해 주세요.",
      );
    }
  }
  return (
    <>
      <header>
        <p className="eyebrow">콘텐츠 작업 공간</p>
        <h1>기록 업로드·수정·삭제</h1>
        <p className="lead">
          여기서 만든 변경은 작업본입니다. 파일을 GitHub에 반영하고 재배포해야
          모두에게 공개됩니다.
        </p>
      </header>
      <aside className="notice">
        <h2>반영 순서</h2>
        <ol>
          <li>
            편집 전 저장소의 최신 <code>content/archive.json</code>을
            불러오세요. 기본 목록은 현재 사이트에 배포된 기록입니다.
          </li>
          <li>
            글을 편집하고 ‘작업본에 적용’을 누르세요. 여러 기록을 차례로 편집할
            수 있습니다.
          </li>
          <li>
            전체 파일을 내려받아 저장소의 <code>content/archive.json</code>을
            교체하세요. 다른 사람의 변경이 있는지 비교한 뒤 반영하세요.
          </li>
          <li>사이트를 다시 배포하면 추가·수정·삭제 내용이 공개됩니다.</li>
        </ol>
        <p className="hint">
          브라우저 작업본은 임시 보관용입니다. 사이트 공개 데이터나 다른 기기와
          동기화되지 않습니다.
        </p>
      </aside>
      <fieldset disabled={busy} className="editor-controls">
        <div className="button-row">
          <button
            className="button"
            type="button"
            onClick={download}
            disabled={dirty}
          >
            전체 archive.json 내려받기
          </button>
          <button className="button secondary" type="button" onClick={restore}>
            브라우저 작업본 불러오기
          </button>
        </div>
        {dirty && (
          <p className="hint">
            현재 입력을 작업본에 적용한 뒤 전체 파일을 내려받을 수 있습니다.
          </p>
        )}
        <div className="field">
          <label htmlFor="archive-file">기존 archive.json 업로드</label>
          <input
            id="archive-file"
            type="file"
            accept=".json,application/json"
            onChange={(event) => void importFile(event)}
          />
        </div>
      </fieldset>
      {message && (
        <p role="status" className="notice">
          {message}
        </p>
      )}
      {error && (
        <p role="alert" className="notice feedback error">
          {error}
        </p>
      )}
      <div className="editor-layout separated">
        <section aria-label="작업본 목록">
          <div className="section-heading">
            <h2>작업본 ({entries.length})</h2>
            <button
              type="button"
              className="button secondary"
              disabled={busy}
              onClick={() => select()}
            >
              새 기록
            </button>
          </div>
          {entries.map((entry) => (
            <article className="archive-row" key={entry.id}>
              <h3>{entry.title}</h3>
              <p className="hint">
                {entry.date} · {typeLabels[entry.type]}
              </p>
              <div className="button-row">
                <button
                  type="button"
                  className="button secondary"
                  disabled={busy}
                  onClick={() => select(entry)}
                  aria-label={`${entry.title} 수정`}
                >
                  수정
                </button>
                <button
                  type="button"
                  className="button secondary"
                  disabled={busy}
                  onClick={() => remove(entry)}
                  aria-label={`${entry.title} 삭제`}
                >
                  삭제
                </button>
              </div>
            </article>
          ))}
          {!entries.length && (
            <p className="empty-state">
              작업본이 비어 있습니다. 새 기록을 작성해 주세요.
            </p>
          )}
        </section>
        <section>
          <h2>{editingId ? "기록 수정" : "새 기록 작성"}</h2>
          <form
            onSubmit={(event) => {
              event.preventDefault();
              apply();
            }}
          >
            <fieldset disabled={busy} className="form-stack editor-form">
              <div className="field">
                <label htmlFor="entry-id">기록 ID</label>
                <input
                  id="entry-id"
                  required
                  readOnly={!!editingId}
                  pattern="[a-z0-9]+(-[a-z0-9]+)*"
                  placeholder="2026-12-cloud-session"
                  value={form.id}
                  onChange={(event) => update("id", event.target.value)}
                />
                <p className="hint">
                  영문 소문자·숫자·하이픈을 사용합니다. 수정 시 ID는 유지됩니다.
                </p>
              </div>
              <div className="field">
                <label htmlFor="entry-title">제목</label>
                <input
                  id="entry-title"
                  required
                  maxLength={160}
                  value={form.title}
                  onChange={(event) => update("title", event.target.value)}
                />
              </div>
              <div className="field">
                <label htmlFor="entry-date">날짜</label>
                <input
                  id="entry-date"
                  type="date"
                  required
                  value={form.date}
                  onChange={(event) => update("date", event.target.value)}
                />
              </div>
              <div className="field">
                <label htmlFor="entry-type">유형</label>
                <select
                  id="entry-type"
                  value={form.type}
                  onChange={(event) => {
                    const value = event.target.value;
                    if (
                      value === "TECH_TALK" ||
                      value === "HANDS_ON" ||
                      value === "EVENT"
                    )
                      update("type", value);
                  }}
                >
                  {Object.entries(typeLabels).map(([value, label]) => (
                    <option key={value} value={value}>
                      {label}
                    </option>
                  ))}
                </select>
              </div>
              <div className="field">
                <label htmlFor="entry-summary">요약</label>
                <textarea
                  id="entry-summary"
                  maxLength={400}
                  rows={3}
                  value={form.summary}
                  onChange={(event) => update("summary", event.target.value)}
                />
              </div>
              <div className="field">
                <label htmlFor="markdown-file">Markdown 본문 파일 업로드</label>
                <input
                  id="markdown-file"
                  type="file"
                  accept=".md,.markdown,text/markdown,text/plain"
                  onChange={(event) => void importFile(event, true)}
                />
              </div>
              <div className="field">
                <label htmlFor="entry-body">본문 (Markdown)</label>
                <textarea
                  id="entry-body"
                  required
                  rows={14}
                  maxLength={100000}
                  value={form.body}
                  onChange={(event) => update("body", event.target.value)}
                />
                <p className="hint">
                  이미지는 ![세션 현장](/images/sessions/week-01.jpg) 또는 HTTPS
                  주소로 넣으세요. 이미지 파일은 저장소의
                  public/images/sessions/에 별도로 올려야 합니다.
                </p>
              </div>
              <button className="button" type="submit">
                작업본에 적용
              </button>
            </fieldset>
          </form>
          <section className="separated" aria-label="미리보기">
            <h2>미리보기</h2>
            <p className="entry-meta">
              {form.date} · {typeLabels[form.type]}
            </p>
            <h3>{form.title || "제목"}</h3>
            <p className="lead">{form.summary}</p>
            <Markdown>
              {form.body || "본문을 입력하면 여기에 표시됩니다."}
            </Markdown>
          </section>
        </section>
      </div>
    </>
  );
}
