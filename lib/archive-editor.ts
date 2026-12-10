import { archiveSchema, entrySchema, type ArchiveEntry } from "@/lib/content";

export function saveEntry(
  entries: ArchiveEntry[],
  input: unknown,
  originalId: string | null,
) {
  const entry = entrySchema.parse(input);
  if (originalId && entry.id !== originalId)
    throw new Error("기존 기록의 ID는 변경할 수 없습니다.");
  if (originalId && !entries.some((item) => item.id === originalId))
    throw new Error("수정할 기록을 찾을 수 없습니다.");
  if (!originalId && entries.some((item) => item.id === entry.id))
    throw new Error("이미 사용 중인 ID입니다.");
  return archiveSchema.parse(
    originalId
      ? entries.map((item) => (item.id === originalId ? entry : item))
      : [...entries, entry],
  );
}
export function parseArchive(text: string) {
  return archiveSchema.parse(JSON.parse(text));
}
export function serializeArchive(entries: ArchiveEntry[]) {
  return JSON.stringify(archiveSchema.parse(entries), null, 2) + "\n";
}
