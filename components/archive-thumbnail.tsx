"use client";
/* eslint-disable @next/next/no-img-element -- Static export has no image optimizer. */
import ReactMarkdown from "react-markdown";
import type { Root, Nodes, Image, Definition } from "mdast";
import { safeMarkdownUrl } from "@/components/markdown";

// Parse with the same Markdown parser so code samples are never mistaken for photos.
export function thumbnailPlugin() {
  return (tree: Root) => {
    const definitions = new Map<string, Definition>();
    function definitionsIn(node: Nodes) {
      if (node.type === "definition") definitions.set(node.identifier, node);
      if ("children" in node) node.children.forEach(definitionsIn);
    }
    definitionsIn(tree);
    let photo: Image | undefined;
    function find(node: Nodes) {
      if (photo) return;
      if (
        node.type === "image" &&
        safeMarkdownUrl(node.url) &&
        !node.url.startsWith("#")
      )
        photo = node;
      if (node.type === "imageReference") {
        const definition = definitions.get(node.identifier);
        if (
          definition &&
          safeMarkdownUrl(definition.url) &&
          !definition.url.startsWith("#")
        )
          photo = { type: "image", url: definition.url, alt: node.alt };
      }
      if ("children" in node) node.children.forEach(find);
    }
    find(tree);
    tree.children = photo ? [{ type: "paragraph", children: [photo] }] : [];
  };
}
export function ArchiveThumbnail({ body }: { body: string }) {
  return (
    <div className="card-thumbnail">
      <ReactMarkdown
        skipHtml
        urlTransform={safeMarkdownUrl}
        remarkPlugins={[thumbnailPlugin]}
        components={{
          p: ({ children }) => <>{children}</>,
          img: ({ src }) =>
            typeof src === "string" && src ? (
              <img
                src={src}
                alt=""
                loading="lazy"
                onError={(event) => {
                  const parent = event.currentTarget.parentElement;
                  if (parent) parent.hidden = true;
                }}
              />
            ) : null,
        }}
      >
        {body}
      </ReactMarkdown>
    </div>
  );
}
