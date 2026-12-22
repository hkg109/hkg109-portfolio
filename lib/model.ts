import { z } from "zod";
const text = z.string().trim().max(5000);
const link = z.union([z.literal(""), z.url({ protocol: /^https?$/ })]);
export const imageName = /^(?:[0-9a-f-]{36}|[0-9a-f]{40})\.webp$/;
const profile = z.object({
  name: text,
  english: text,
  role: text,
  intro: text,
  school: text,
  email: z.union([z.literal(""), z.email()]),
  github: link,
  notion: link,
  resume: link,
});
const project = z.object({
  id: z.uuid(),
  title: text.min(1),
  summary: text,
  role: text,
  period: text,
  stack: text,
  problem: text,
  solution: text,
  result: text,
  github: link,
  demo: link,
  image: z.union([z.literal(""), z.string().regex(imageName)]),
  published: z.boolean(),
});
const entry = z.object({
  id: z.uuid(),
  category: text.min(1),
  title: text.min(1),
  description: text,
  period: text,
  project: text,
});
export const schema = z
  .object({
    revision: z.number().int().nonnegative(),
    profile,
    projects: z.array(project),
    entries: z.array(entry),
  })
  .refine(
    (s) => new Set(s.projects.map((p) => p.id)).size === s.projects.length,
  );
export type Site = z.infer<typeof schema>;
export type Project = z.infer<typeof project>;
export const empty: Site = {
  revision: 0,
  profile: {
    name: "",
    english: "",
    role: "",
    intro: "",
    school: "",
    email: "",
    github: "",
    notion: "",
    resume: "",
  },
  projects: [],
  entries: [],
};
