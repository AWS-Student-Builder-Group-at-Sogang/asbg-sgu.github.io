/* eslint-disable @next/next/no-img-element -- Static content images do not need a server image optimizer. */
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

export function safeMarkdownUrl(value: string) {
  if (value.length > 2048 || /[\\\x00-\x20]/.test(value)) return "";
  if (value.startsWith("#")) return value;
  if (
    /^\/images\/[a-zA-Z0-9/_\-.]+$/.test(value) &&
    !value.split("/").includes("..")
  ) {
    return `${process.env.NEXT_PUBLIC_BASE_PATH || ""}${value}`;
  }
  try {
    const url = new URL(value);
    return url.protocol === "https:" && !url.username && !url.password
      ? url.href
      : "";
  } catch {
    return "";
  }
}
export function Markdown({ children }: { children: string }) {
  return (
    <div className="markdown">
      <ReactMarkdown
        skipHtml
        remarkPlugins={[remarkGfm]}
        urlTransform={safeMarkdownUrl}
        components={{
          img: ({ src, alt }) =>
            typeof src === "string" && src ? (
              <img
                className="post-image"
                src={src}
                alt={alt || "첨부 이미지"}
                loading="lazy"
              />
            ) : (
              <span className="muted">
                {alt || "이미지"} (이미지 주소를 확인해 주세요)
              </span>
            ),
          a: ({ href, children }) =>
            href ? (
              <a href={href} rel="noopener noreferrer">
                {children}
              </a>
            ) : (
              <span>{children}</span>
            ),
        }}
      >
        {children}
      </ReactMarkdown>
    </div>
  );
}
