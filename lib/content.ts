import { z } from "zod";
import archiveData from "@/content/archive.json";
import teamData from "@/content/team.json";
import siteData from "@/content/site.json";

const httpsUrl = z.url().refine((value) => {
  const url = new URL(value);
  return url.protocol === "https:" && !url.username && !url.password;
}, "HTTPS 주소를 입력해 주세요.");
export const entrySchema = z.object({
  id: z
    .string()
    .regex(
      /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
      "ID는 영문 소문자·숫자·하이픈을 사용해 주세요.",
    ),
  title: z.string().trim().min(1).max(160),
  date: z.iso.date(),
  type: z.enum(["TECH_TALK", "HANDS_ON", "EVENT"]),
  summary: z.string().trim().max(400),
  body: z.string().trim().min(1).max(100000),
});
export const archiveSchema = z
  .array(entrySchema)
  .superRefine((entries, ctx) => {
    const ids = new Set<string>();
    entries.forEach((entry, index) => {
      if (ids.has(entry.id))
        ctx.addIssue({
          code: "custom",
          path: [index, "id"],
          message: "중복된 ID입니다.",
        });
      ids.add(entry.id);
    });
  });
export type ArchiveEntry = z.infer<typeof entrySchema>;
export const typeLabels = {
  TECH_TALK: "테크토크",
  HANDS_ON: "핸즈온",
  EVENT: "행사",
};
export const archive = archiveSchema
  .parse(archiveData)
  .sort((a, b) => b.date.localeCompare(a.date) || a.id.localeCompare(b.id));
export const team = z
  .array(
    z.object({
      name: z.string().trim().min(1),
      role: z.string().trim().min(1),
      introduction: z.string(),
      link: httpsUrl.optional(),
    }),
  )
  .parse(teamData);
export const site = z
  .object({
    socialLinks: z.array(z.object({ label: z.string().min(1), url: httpsUrl })),
  })
  .parse(siteData);
export function entryHref(id: string) {
  return `/sessions/detail/?id=${encodeURIComponent(id)}`;
}
