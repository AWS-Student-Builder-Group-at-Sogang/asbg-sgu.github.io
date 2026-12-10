import type { Metadata } from "next";
import { ArchiveEditor } from "@/components/archive-editor";
export const metadata: Metadata = {
  title: "기록 편집",
  robots: { index: false, follow: false },
};
export default function ManagePage() {
  return <ArchiveEditor />;
}
