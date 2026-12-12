export function normalizeMarkdownUrl(value: string) {
  if (value.length > 2048 || /[\\\x00-\x1f\x7f]/.test(value)) return "";
  if (value.startsWith("/images/")) {
    try {
      const segments = value.slice(8).split("/").map(decodeURIComponent);
      if (
        segments.some(
          (segment) =>
            !segment ||
            segment === "." ||
            segment === ".." ||
            /[/\\%?#\x00-\x1f\x7f]/.test(segment),
        )
      )
        return "";
      return (
        "/images/" +
        segments
          .map((segment) =>
            encodeURIComponent(segment).replace(
              /[!'()*]/g,
              (char) => "%" + char.charCodeAt(0).toString(16).toUpperCase(),
            ),
          )
          .join("/")
      );
    } catch {
      return "";
    }
  }
  if (/[\s]/.test(value)) return "";
  if (value.startsWith("#")) return value;
  try {
    const url = new URL(value);
    return url.protocol === "https:" && !url.username && !url.password
      ? url.href
      : "";
  } catch {
    return "";
  }
}
