"use client";
import { useRef, useState, type ReactNode } from "react";
export function CodeBlock({ children }: { children: ReactNode }) {
  const pre = useRef<HTMLPreElement>(null);
  const [status, setStatus] = useState("");
  return (
    <div className="code-block">
      <div className="code-toolbar">
        <span>CODE</span>
        <button
          type="button"
          onClick={async () => {
            try {
              await navigator.clipboard.writeText(
                pre.current?.textContent || "",
              );
              setStatus("복사했습니다");
            } catch {
              setStatus("복사하지 못했습니다. 코드를 선택해 복사해 주세요.");
            }
          }}
        >
          코드 복사
        </button>
      </div>
      <pre ref={pre}>{children}</pre>
      {status && (
        <p className="copy-status" role="status">
          {status}
        </p>
      )}
    </div>
  );
}
