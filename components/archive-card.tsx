import Link from "next/link";
import { entryHref, typeLabels, type ArchiveEntry } from "@/lib/content";
import { ArchiveThumbnail } from "@/components/archive-thumbnail";
export function ArchiveCard({ entry }: { entry: ArchiveEntry }) {
  return (
    <article className="session-card">
      <ArchiveThumbnail body={entry.body} />
      <div className="card-content">
        <div className="entry-meta">
          <span className="badge">{typeLabels[entry.type]}</span>
          <time dateTime={entry.date}>{entry.date.replaceAll("-", ".")}</time>
        </div>
        <h2>
          <Link href={entryHref(entry.id)}>{entry.title}</Link>
        </h2>
        {entry.summary && <p>{entry.summary}</p>}
        <span className="card-arrow" aria-hidden="true">
          ↗
        </span>
      </div>
    </article>
  );
}
