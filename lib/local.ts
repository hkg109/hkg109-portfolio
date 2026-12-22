import { readFile, writeFile, mkdir, rename } from "node:fs/promises";
import path from "node:path";
import { empty, schema, type Site } from "./model";
export const root = path.resolve(process.env.PORTFOLIO_DIR || "data");
const file = path.join(root, "portfolio.json");
export async function load() {
  try {
    return schema.parse(JSON.parse(await readFile(file, "utf8")));
  } catch (e) {
    if ((e as NodeJS.ErrnoException).code === "ENOENT") return empty;
    throw e;
  }
}
export async function publicSite() {
  const s = await load();
  return { ...s, projects: s.projects.filter((p) => p.published) };
}
// Serialize writes within this single Node process.
let pending = Promise.resolve();
export function save(site: Site) {
  const result = pending.then(async () => {
    if ((await load()).revision !== site.revision) return false;
    await mkdir(root, { recursive: true });
    const tmp = file + "." + crypto.randomUUID() + ".tmp";
    await writeFile(
      tmp,
      JSON.stringify({ ...site, revision: site.revision + 1 }, null, 2),
      "utf8",
    );
    await rename(tmp, file);
    return true;
  });
  pending = result.then(
    () => {},
    () => {},
  );
  return result;
}
