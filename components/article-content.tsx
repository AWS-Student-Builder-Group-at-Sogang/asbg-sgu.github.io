"use client";
import { useEffect, useRef, useState } from "react";
import { Markdown } from "@/components/markdown";
type Heading = { id: string; text: string; level: number };
export function ArticleContent({ body }: { body: string }) {
  const article = useRef<HTMLDivElement>(null);
  const [headings, setHeadings] = useState<Heading[]>([]);
  const [active, setActive] = useState("");
  useEffect(() => {
    const nodes = Array.from(
      article.current?.querySelectorAll<HTMLHeadingElement>(
        ".markdown h1, .markdown h2, .markdown h3, .markdown h4, .markdown h5, .markdown h6",
      ) || [],
    );
    let frame = 0;
    const update = () => {
      frame = 0;
      let current = nodes[0];
      for (const node of nodes) {
        if (node.getBoundingClientRect().top <= 140) current = node;
        else break;
      }
      setActive(current?.id || "");
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    const initial = requestAnimationFrame(() => {
      setHeadings(
        nodes.map((node) => ({
          id: node.id,
          text: node.textContent || "",
          level: Number(node.tagName.slice(1)),
        })),
      );
      update();
      // Heading anchors are rendered before hydration; retry after the dynamic article mounts.
      const target = nodes.find(
        (node) => `#${node.id}` === window.location.hash,
      );
      target?.scrollIntoView();
    });
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    const observer = new ResizeObserver(schedule);
    if (article.current) observer.observe(article.current);
    return () => {
      cancelAnimationFrame(initial);
      cancelAnimationFrame(frame);
      observer.disconnect();
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, [body]);
  function links() {
    return (
      <nav aria-label="본문 목차">
        <ol>
          {headings.map((heading) => (
            <li
              key={heading.id}
              style={{
                paddingLeft: `${Math.min(heading.level - 1, 3) * 12}px`,
              }}
            >
              <a
                href={`#${heading.id}`}
                aria-current={active === heading.id ? "location" : undefined}
              >
                {heading.text}
              </a>
            </li>
          ))}
        </ol>
      </nav>
    );
  }
  return (
    <div className={`article-layout${headings.length ? "" : " without-toc"}`}>
      {headings.length > 0 && (
        <details className="mobile-toc">
          <summary>이 글의 목차</summary>
          {links()}
        </details>
      )}
      <div ref={article} className="article-body">
        <Markdown>{body}</Markdown>
      </div>
      {headings.length > 0 && (
        <aside className="desktop-toc">
          <div className="toc-sticky">
            <p>ON THIS PAGE</p>
            {links()}
          </div>
        </aside>
      )}
    </div>
  );
}
