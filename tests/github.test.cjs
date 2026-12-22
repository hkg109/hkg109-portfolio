const { test } = require("node:test");
const assert = require("node:assert/strict");
const ts = require("typescript");
const fs = require("node:fs");
const { randomBytes, randomUUID } = require("node:crypto");
require.extensions[".ts"] = (m, path) =>
  m._compile(
    ts.transpileModule(fs.readFileSync(path, "utf8"), {
      compilerOptions: {
        module: ts.ModuleKind.CommonJS,
        target: ts.ScriptTarget.ES2022,
      },
    }).outputText,
    path,
  );
process.env.CONTENT_KEY = randomBytes(32).toString("hex");
process.env.SESSION_SECRET = randomBytes(32).toString("hex");
process.env.GITHUB_TOKEN = "test-only";
delete process.env.VERCEL;
const git = require("../lib/github.ts");
const { issue, valid } = require("../lib/session.ts");
const { empty } = require("../lib/model.ts");
test("signed sessions reject modified tokens", () => {
  const s = issue();
  assert(valid(s));
  assert(!valid("1" + s));
  assert(!valid(""));
});
test("private draft and image stay encrypted in Git, stale saves do not write", async (t) => {
  const calls = [];
  const id = "a".repeat(40);
  const bytes = Buffer.from("private-image");
  let content, encrypted;
  t.mock.method(global, "fetch", async (url, options) => {
    const endpoint = url.split("hkg109-portfolio/")[1];
    const body = options.body && JSON.parse(options.body);
    calls.push(endpoint);
    const json = (x) => Response.json(x);
    switch (endpoint) {
      case "commits/main":
        return json({ sha: "head", commit: { tree: { sha: "tree" } } });
      case "contents/content/portfolio.json?ref=head":
        return json({
          sha: "v0",
          content: Buffer.from(JSON.stringify(empty)).toString("base64"),
        });
      case "git/blobs":
        if (body.encoding === "base64") {
          encrypted = body.content;
          return json({ sha: id });
        }
        content = body.content;
        return json({ sha: "v1" });
      case "git/blobs/" + id:
        return json({ content: encrypted });
      case "git/trees":
        assert.equal(body.base_tree, "tree");
        assert.equal(body.tree.length, 2);
        return json({ sha: "newTree" });
      case "git/commits":
        assert.deepEqual(body.parents, ["head"]);
        assert.equal(body.tree, "newTree");
        return json({ sha: "next" });
      case "git/refs/heads/main":
        assert.equal(options.method, "PATCH");
        assert.deepEqual(body, { force: false, sha: "next" });
        return json({});
      case "contents/content/portfolio.json?ref=next":
        return json({
          sha: "v1",
          content: Buffer.from(content).toString("base64"),
        });
      default:
        throw Error(endpoint);
    }
  });
  const image = await git.upload(bytes);
  assert(!Buffer.from(encrypted, "base64").includes(bytes));
  const project = {
    id: randomUUID(),
    title: "private-project",
    role: "",
    summary: "",
    stack: "",
    period: "",
    problem: "",
    solution: "",
    result: "",
    github: "",
    demo: "",
    image,
    published: false,
  };
  const site = { ...empty, projects: [project] };
  assert.equal(await git.commit(site, "stale"), null);
  assert(!calls.includes("git/trees"));
  const result = await git.commit(site, "v0");
  assert.equal(result.revision, 1);
  assert(!content.includes(project.title));
  assert.equal(calls.filter((x) => x === "git/commits").length, 1);
  assert.deepEqual((await git.snapshot("next")).site.projects, [project]);
  assert.equal(
    JSON.parse(
      git.encode({ ...site, projects: [{ ...project, published: true }] }),
    ).projects[0].title,
    project.title,
  );
});
