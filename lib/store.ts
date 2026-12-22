import { readFile, writeFile, mkdir } from "node:fs/promises";
import path from "node:path";
import bundled from "../content/portfolio.json";
import { schema, type Site } from "./model";
import * as local from "./local";
import * as github from "./github";
export async function load() {
  if (!github.enabled) return local.load();
  const { site, sha } = await github.current();
  return { ...site, version: sha };
}
export async function publicSite() {
  if (!github.enabled) return local.publicSite();
  if (process.env.VERCEL) return schema.parse(bundled);
  const s = await load();
  return { ...s, projects: s.projects.filter((p) => p.published) };
}
export async function save(site: Site, version: string) {
  if (github.enabled) return github.commit(site, version);
  return (await local.save(site))
    ? { ...site, revision: site.revision + 1 }
    : null;
}
export async function upload(data: Buffer) {
  if (github.enabled) return github.upload(data);
  const image = crypto.randomUUID() + ".webp";
  await mkdir(local.root, { recursive: true });
  await writeFile(path.join(local.root, image), data);
  return image;
}
export async function media(name: string) {
  if (!github.enabled) return readFile(path.join(local.root, name));
  const data = process.env.VERCEL
    ? await readFile(path.join(process.cwd(), "content/images", name + ".enc"))
    : Buffer.from(
        (await github.request("git/blobs/" + name.slice(0, 40))).content,
        "base64",
      );
  return github.open(data, "image");
}
