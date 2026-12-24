import { z } from "zod";
const text = z.string().trim().max(5000);
const link = z.union([z.literal(""), z.url({ protocol: /^https?$/ })]);
const slug = z.string().regex(/^[a-z0-9-]+$/);
const file = z.string().regex(/^[\w.-]+$/);
const profile = z.object({
  name: text,
  english: text,
  role: text,
  intro: text,
  school: text,
  email: z.union([z.literal(""), z.email()]),
  github: link,
  notion: link,
});
const project = z.object({
  id: slug,
  title: text.min(1),
  summary: text,
  role: text,
  period: text,
  duty: text,
  award: text,
  stack: text,
  problem: text,
  solution: text,
  result: text,
  github: link,
  demo: link,
  image: z.union([z.literal(""), file]),
  features: z.array(
    z.object({ title: text.min(1), description: text, image: file }),
  ),
});
const entry = z.object({
  category: text.min(1),
  title: text.min(1),
  description: text,
  role: text,
  stack: text,
  details: text,
  period: text,
  project: text,
});
export const schema = z
  .object({
    profile,
    skills: z.record(text.min(1), text.min(1)),
    projects: z.array(project),
    entries: z.array(entry),
  })
  .refine(
    (s) => new Set(s.projects.map((p) => p.id)).size === s.projects.length,
  );
export type Site = z.infer<typeof schema>;
export type Project = z.infer<typeof project>;
