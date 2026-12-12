"use client";
import { useRef, useState } from "react";
import { normalizeMarkdownUrl } from "@/lib/markdown-url";

const formats = [
  ["제목 1", "# ", "", true],
  ["제목 2", "## ", "", true],
  ["제목 3", "### ", "", true],
  ["굵게", "**", "**", false],
  ["기울임", "*", "*", false],
  ["취소선", "~~", "~~", false],
  ["인용", "> ", "", true],
  ["글머리 목록", "- ", "", true],
  ["번호 목록", "1. ", "", true],
  ["체크리스트", "- [ ] ", "", true],
  ["인라인 코드", "`", "`", false],
  ["코드 블록", "```\n", "\n```", true],
] as const;

export function MarkdownEditor({
  value,
  onChange,
}: {
  value: string;
  onChange: (value: string) => void;
}) {
  const input = useRef<HTMLTextAreaElement>(null);
  const selection = useRef({ start: 0, end: 0 });
  const [attachment, setAttachment] = useState<"링크" | "사진" | null>(null);
  const [address, setAddress] = useState("");
  const [description, setDescription] = useState("");
  const [error, setError] = useState("");
  function remember() {
    if (input.current)
      selection.current = {
        start: input.current.selectionStart,
        end: input.current.selectionEnd,
      };
  }
  function insert(
    text: string,
    block = false,
    start = selection.current.start,
    end = selection.current.end,
  ) {
    const before = value.slice(0, start);
    const after = value.slice(end);
    const prefix =
      block && before && !before.endsWith("\n\n")
        ? before.endsWith("\n")
          ? "\n"
          : "\n\n"
        : "";
    const suffix =
      block && after && !after.startsWith("\n\n")
        ? after.startsWith("\n")
          ? "\n"
          : "\n\n"
        : "";
    const next = before + prefix + text + suffix + after;
    if (next.length > 100000) {
      setError("본문은 100000자까지 입력할 수 있습니다.");
      return false;
    }
    onChange(next);
    setError("");
    const cursor = start + prefix.length + text.length;
    selection.current = { start: cursor, end: cursor };
    requestAnimationFrame(() => {
      input.current?.focus();
      input.current?.setSelectionRange(cursor, cursor);
    });
    return true;
  }
  function format(prefix: string, suffix: string, block: boolean) {
    let { start, end } = selection.current;
    if (block) {
      start = value.lastIndexOf("\n", start - 1) + 1;
      const lineEnd = value.indexOf("\n", end);
      end = lineEnd < 0 ? value.length : lineEnd;
    }
    const selected = value.slice(start, end) || "내용";
    const text =
      block && !suffix
        ? selected
            .split("\n")
            .map(
              (line, index) =>
                (prefix === "1. " ? `${index + 1}. ` : prefix) + line,
            )
            .join("\n")
        : prefix + selected + suffix;
    insert(text, block, start, end);
  }
  return (
    <div className="field">
      <label htmlFor="entry-body">본문 (Markdown)</label>
      <div className="markdown-toolbar" role="group" aria-label="본문 서식">
        {formats.map(([label, prefix, suffix, block]) => (
          <button
            key={label}
            type="button"
            onClick={() => format(prefix, suffix, block)}
          >
            {label}
          </button>
        ))}
        {(["링크", "사진"] as const).map((kind) => (
          <button
            key={kind}
            type="button"
            onClick={() => {
              setAttachment(kind);
              setAddress("");
              setDescription(
                value.slice(selection.current.start, selection.current.end),
              );
              setError("");
            }}
          >
            {kind}
          </button>
        ))}
        <button
          type="button"
          onClick={() =>
            insert("| 제목 | 내용 |\n| --- | --- |\n| 항목 | 설명 |", true)
          }
        >
          표
        </button>
        <button type="button" onClick={() => insert("---", true)}>
          구분선
        </button>
      </div>
      {attachment && (
        <div className="attachment-fields">
          <label htmlFor="attachment-address">{attachment} 주소</label>
          <input
            id="attachment-address"
            value={address}
            onChange={(event) => setAddress(event.target.value)}
            placeholder={
              attachment === "사진"
                ? "/images/sessions/aws (2).png"
                : "https://example.com"
            }
          />
          <label htmlFor="attachment-description">{attachment} 설명</label>
          <input
            id="attachment-description"
            value={description}
            onChange={(event) => setDescription(event.target.value)}
          />
          <div className="button-row">
            <button
              type="button"
              className="button secondary"
              onClick={() => {
                const url = normalizeMarkdownUrl(address.trim());
                if (!url || (attachment === "사진" && url.startsWith("#"))) {
                  setError(
                    "HTTPS 주소 또는 /images/로 시작하는 사진 경로를 확인해 주세요.",
                  );
                  return;
                }
                const label = (description || attachment)
                  .replace(/[\\[\]]/g, "\\$&")
                  .replace(/\r?\n/g, " ");
                if (
                  insert(
                    `${attachment === "사진" ? "!" : ""}[${label}](<${url.replace(/</g, "%3C").replace(/>/g, "%3E")}>)`,
                    attachment === "사진",
                  )
                )
                  setAttachment(null);
              }}
            >
              본문에 넣기
            </button>
            <button
              type="button"
              className="button secondary"
              onClick={() => {
                setAttachment(null);
                setError("");
                input.current?.focus();
              }}
            >
              취소
            </button>
          </div>
        </div>
      )}
      {error && (
        <p role="alert" className="feedback error">
          {error}
        </p>
      )}
      <textarea
        ref={input}
        id="entry-body"
        required
        rows={16}
        maxLength={100000}
        value={value}
        onSelect={remember}
        onBlur={remember}
        onChange={(event) => {
          onChange(event.target.value);
          remember();
        }}
      />
      <p className="hint">
        글을 선택하고 서식 버튼을 누르거나 커서 위치에 새 내용을 넣으세요. 사진
        파일은 public/images/sessions/에 별도로 반영하고 재배포해야 합니다.
      </p>
    </div>
  );
}
