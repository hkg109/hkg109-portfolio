import { execFile } from "node:child_process";
import { createCipheriv, createDecipheriv, randomBytes } from "node:crypto";
import { schema, type Site } from "./model";
export const cli =
  !process.env.VERCEL &&
  process.env.PORTFOLIO_GH_CLI === "1" &&
  !process.env.GITHUB_TOKEN;
export const enabled = !!(
  cli ||
  process.env.GITHUB_TOKEN ||
  process.env.VERCEL
);
const repo = "hkg109/hkg109-portfolio";
const file = "content/portfolio.json";
const branch = "main";
export class StorageError extends Error {}
export async function request(
  endpoint: string,
  body?: unknown,
  method = body ? "POST" : "GET",
) {
  const url = "/repos/" + repo + "/" + endpoint;
  const input = body ? JSON.stringify(body) : undefined;
  if (cli)
    return new Promise<any>((resolve, reject) => {
      const child = execFile(
        "gh",
        ["api", url, "--method", method, ...(input ? ["--input", "-"] : [])],
        { maxBuffer: 12 * 1024 * 1024, windowsHide: true, timeout: 25000 },
        (e, out) => {
          try {
            if (e) throw e;
            resolve(JSON.parse(out));
          } catch {
            reject(
              new StorageError(
                "GitHub CLI 요청에 실패했습니다. 로그인과 저장소 권한을 확인하세요.",
              ),
            );
          }
        },
      );
      child.stdin?.on("error", () => {});
      child.stdin?.end(input);
    });
  if (!process.env.GITHUB_TOKEN)
    throw new StorageError("서버에 GITHUB_TOKEN을 설정하세요.");
  const res = await fetch("https://api.github.com" + url, {
    method,
    cache: "no-store",
    headers: {
      Authorization: "Bearer " + process.env.GITHUB_TOKEN,
      Accept: "application/vnd.github+json",
      "Content-Type": "application/json",
    },
    body: input,
    signal: AbortSignal.timeout(20000),
  });
  if (!res.ok)
    throw new StorageError(
      res.status === 422 || res.status === 409
        ? "저장소가 변경되었거나 브랜치에 쓸 수 없습니다. 새로고침 후 확인하세요."
        : "GitHub 요청 실패 (" +
            res.status +
            "). 토큰과 저장소 권한을 확인하세요.",
    );
  return res.json();
}
function key() {
  const k = process.env.CONTENT_KEY || "";
  if (!/^[0-9a-f]{64}$/i.test(k))
    throw new StorageError("CONTENT_KEY에 64자리 16진수 키를 설정하세요.");
  return Buffer.from(k, "hex");
}
export function seal(data: Buffer, kind: string) {
  const iv = randomBytes(12),
    cipher = createCipheriv("aes-256-gcm", key(), iv);
  cipher.setAAD(Buffer.from(kind));
  const bytes = Buffer.concat([cipher.update(data), cipher.final()]);
  return Buffer.concat([iv, cipher.getAuthTag(), bytes]);
}
export function open(data: Buffer, kind: string) {
  const cipher = createDecipheriv("aes-256-gcm", key(), data.subarray(0, 12));
  cipher.setAAD(Buffer.from(kind));
  cipher.setAuthTag(data.subarray(12, 28));
  try {
    return Buffer.concat([cipher.update(data.subarray(28)), cipher.final()]);
  } catch {
    throw new StorageError("저장된 데이터와 CONTENT_KEY가 일치하지 않습니다.");
  }
}
export function encode(site: Site) {
  const projects = site.projects.filter((p) => p.published);
  const entries = site.entries.map((x) =>
    projects.some((p) => p.id === x.project) ? x : { ...x, project: "" },
  );
  const admin = seal(Buffer.from(JSON.stringify(site)), "portfolio").toString(
    "base64",
  );
  return JSON.stringify({ ...site, projects, entries, admin }, null, 2) + "\n";
}
export async function snapshot(ref: string) {
  const blob = await request("contents/" + file + "?ref=" + ref);
  const doc = JSON.parse(Buffer.from(blob.content, "base64").toString());
  const site = schema.parse(
    doc.admin
      ? JSON.parse(
          open(Buffer.from(doc.admin, "base64"), "portfolio").toString(),
        )
      : doc,
  );
  return { site, sha: blob.sha as string };
}
export async function current() {
  const head = await request("commits/" + branch);
  return { ...(await snapshot(head.sha)), head };
}
export async function history() {
  const rows = await request(
    "commits?path=" + file + "&per_page=10&sha=" + branch,
  );
  return rows.map((x: any) => ({
    sha: x.sha,
    date: x.commit.committer.date,
    message: x.commit.message.split("\n")[0],
  }));
}
export async function upload(bytes: Buffer) {
  const blob = await request("git/blobs", {
    content: seal(bytes, "image").toString("base64"),
    encoding: "base64",
  });
  return blob.sha + ".webp";
}
export async function commit(site: Site, expected: string) {
  if (process.env.VERCEL && process.env.VERCEL_ENV !== "production")
    throw new StorageError("프로덕션에서만 저장할 수 있습니다.");
  const { site: old, sha, head } = await current();
  if (expected !== sha || site.revision !== old.revision) return null;
  const next = { ...site, revision: site.revision + 1 };
  const content = encode(next);
  if (Buffer.byteLength(content) > 950000)
    throw new StorageError("콘텐츠 용량이 너무 큽니다.");
  const images = (s: Site) =>
    new Set(s.projects.map((p) => p.image).filter(Boolean));
  const before = images(old),
    after = images(site);
  const jsonBlob = await request("git/blobs", { content, encoding: "utf-8" });
  const changes: {
    path: string;
    mode: string;
    type: string;
    sha?: string | null;
    content?: string;
  }[] = [{ path: file, mode: "100644", type: "blob", sha: jsonBlob.sha }];
  for (const name of new Set([...before, ...after])) {
    if (before.has(name) === after.has(name)) continue;
    if (!/^[a-f0-9]{40}\.webp$/.test(name))
      throw new StorageError("이미지를 다시 등록하세요.");
    const id = name.slice(0, 40);
    if (after.has(name)) {
      const blob = await request("git/blobs/" + id);
      open(Buffer.from(blob.content, "base64"), "image");
    }
    changes.push({
      path: "content/images/" + name + ".enc",
      mode: "100644",
      type: "blob",
      sha: after.has(name) ? id : null,
    });
  }
  const tree = await request("git/trees", {
    base_tree: head.commit.tree.sha,
    tree: changes,
  });
  const labels = (["profile", "entries", "projects"] as const).filter(
    (k) => JSON.stringify(old[k]) !== JSON.stringify(site[k]),
  );
  const result = await request("git/commits", {
    message:
      "content: update " +
      (labels.join(", ") || "portfolio") +
      " (v" +
      next.revision +
      ")",
    tree: tree.sha,
    parents: [head.sha],
  });
  await request(
    "git/refs/heads/" + branch,
    { sha: result.sha, force: false },
    "PATCH",
  );
  return { ...next, version: jsonBlob.sha, commit: result.sha };
}
