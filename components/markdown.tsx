/* eslint-disable @next/next/no-img-element -- Static content images do not need a server image optimizer. */
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { CodeBlock } from "@/components/code-block";
import { createElement } from "react";
import type { Components } from "react-markdown";

const heading: Components["h1"] = ({ node, children }) =>
  createElement(
    node?.tagName || "h2",
    { id: `section-${node?.position?.start.offset ?? 0}` },
    children,
  );

import { normalizeMarkdownUrl } from "@/lib/markdown-url";

export function safeMarkdownUrl(value: string) {
  const url = normalizeMarkdownUrl(value);
  return url.startsWith("/images/")
    ? `${process.env.NEXT_PUBLIC_BASE_PATH || ""}${url}`
    : url;
}
export function Markdown({ children }: { children: string }) {
  return (
    <div className="markdown">
      <ReactMarkdown
        skipHtml
        remarkPlugins={[remarkGfm]}
        urlTransform={safeMarkdownUrl}
        components={{
          h1: heading,
          h2: heading,
          h3: heading,
          h4: heading,
          h5: heading,
          h6: heading,
          pre: ({ children }) => <CodeBlock>{children}</CodeBlock>,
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
