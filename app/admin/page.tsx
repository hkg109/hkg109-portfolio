"use client";
import { useEffect, useState } from "react";
import type { Site } from "../../lib/model";
async function api(action: string, body?: BodyInit) {
  const r = await fetch("/api/admin?action=" + action, {
    method: "POST",
    headers: { "X-Portfolio": "editor" },
    body,
  });
  const data = await r
    .json()
    .catch(() => ({ message: "서버와 저장 경로를 확인해 주세요." }));
  if (!r.ok) throw Error(data.message);
  return data;
}
const profile = {
  name: "이름",
  english: "영문 이름",
  role: "직무 및 분야",
  intro: "자기소개",
  school: "소속 및 전공",
  email: "이메일",
  github: "GitHub URL",
  notion: "Notion URL",
  resume: "이력서 URL",
};
const project = {
  title: "프로젝트명",
  summary: "한 줄 요약",
  role: "담당 역할",
  period: "기간",
  stack: "기술 스택",
  problem: "문제",
  solution: "내가 구현한 부분",
  result: "결과와 회고",
  github: "저장소 URL",
  demo: "데모 URL",
};
const entry = {
  category: "분류",
  title: "학교 또는 활동명",
  period: "기간",
  description: "세부 내용",
};
const input =
  "block w-full rounded-md border border-line bg-surface p-2.5 mt-1.5 text-ink focus:border-ink";
function fields(
  labels: Record<string, string>,
  item: Record<string, unknown>,
  change: (v: Record<string, string>) => void,
) {
  return Object.entries(labels).map(([k, label]) => {
    const multi = [
      "role",
      "intro",
      "description",
      "problem",
      "solution",
      "result",
    ].includes(k);
    const props = {
      className: input,
      value: String(item[k] || ""),
      onChange: (
        e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
      ) => change({ [k]: e.target.value }),
    };
    return (
      <label className={multi ? "sm:col-span-2" : ""} key={k}>
        {label}
        {["title", "category"].includes(k) ? " *" : ""}
        {multi ? <textarea rows={3} {...props} /> : <input {...props} />}
      </label>
    );
  });
}
export default function Admin() {
  const [logs, showLogs] = useState<
    { sha: string; date: string; message: string }[]
  >([]);
  const [previewing, togglePreview] = useState(false);
  const [site, set] = useState<
      (Site & { version?: string; commit?: string }) | null
    >(null),
    [msg, status] = useState(""),
    [busy, lock] = useState(true),
    [dirty, mark] = useState(false),
    [tab, select] = useState("프로필"),
    [previews, preview] = useState<Record<string, string>>({});
  useEffect(() => {
    api("read")
      .then(set)
      .catch(() => {})
      .finally(() => lock(false));
  }, []);
  useEffect(() => {
    function warn(e: BeforeUnloadEvent) {
      e.preventDefault();
      e.returnValue = true;
    }
    if (dirty) window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);
  async function run(fn: () => Promise<void>) {
    lock(true);
    status("");
    try {
      await fn();
    } catch (e) {
      status((e as Error).message);
    } finally {
      lock(false);
    }
  }
  const btn =
    "rounded-md bg-ink px-5 py-2.5 text-surface no-underline disabled:opacity-50";
  if (!site)
    return (
      <main className="mx-auto max-w-sm py-28">
        <a href="/">← Portfolio</a>
        <h1 className="mt-8 mb-6 text-3xl">관리자 로그인</h1>
        <form
          className="space-y-5"
          onSubmit={(e) => {
            e.preventDefault();
            const pw = new FormData(e.currentTarget).get("password") as string;
            run(async () => set(await api("login", pw)));
          }}
        >
          <label className="block">
            관리자 비밀번호
            <input
              className={input}
              name="password"
              type="password"
              autoComplete="current-password"
              required
            />
          </label>
          <button className={btn} disabled={busy}>
            로그인
          </button>
          <p role="status">{msg}</p>
        </form>
      </main>
    );
  function edit(change: Partial<Site>) {
    set({ ...site!, ...change });
    mark(true);
    status("저장되지 않은 변경사항");
  }
  const isProject = tab === "프로젝트",
    key = isProject ? "projects" : "entries",
    list = site[key];
  function update(i: number, patch: object) {
    edit({ [key]: list.map((x, j) => (i === j ? { ...x, ...patch } : x)) });
  }
  function move(i: number, d: number) {
    const arr = [...list];
    arr.splice(i + d, 0, ...arr.splice(i, 1));
    edit({ [key]: arr });
  }
  function add() {
    const id = crypto.randomUUID();
    if (isProject)
      edit({
        projects: [
          ...site!.projects,
          {
            id,
            title: "",
            period: "",
            role: "",
            stack: "",
            summary: "",
            problem: "",
            solution: "",
            result: "",
            github: "",
            demo: "",
            image: "",
            published: false,
          },
        ],
      });
    else
      edit({
        entries: [
          ...site!.entries,
          {
            id,
            category: "학력",
            title: "",
            description: "",
            period: "",
            project: "",
          },
        ],
      });
  }
  const grid = "grid gap-4 sm:grid-cols-2 text-sm";
  return (
    <main className="max-w-4xl py-10">
      <div className="row">
        <a href="/" target="_blank">
          사이트 보기 ↗
        </a>
        <button
          onClick={() => {
            if (!dirty || confirm("저장하지 않은 변경을 버릴까요?"))
              run(async () => {
                await api("logout");
                sessionStorage.removeItem("ppfDraft");
                showLogs([]);
                preview({});
                togglePreview(false);
                mark(false);
                set(null);
              });
          }}
        >
          로그아웃
        </button>
      </div>
      <h1 className="mt-10 text-3xl">포트폴리오 관리</h1>
      <div className="sticky top-0 z-10 my-6 flex flex-wrap items-center justify-between gap-3 border-b border-line bg-surface py-4 text-sm">
        <div className="flex gap-5">
          {["프로필", "프로젝트", "학력·경험"].map((t) => (
            <button
              key={t}
              onClick={() => select(t)}
              className={t === tab ? "font-bold" : "text-muted no-underline"}
            >
              {t}
            </button>
          ))}
        </div>
        <button
          className={btn}
          disabled={busy || !dirty}
          onClick={() =>
            run(async () => {
              const saved = await api("save", JSON.stringify(site));
              set(saved);
              showLogs([]);
              sessionStorage.removeItem("ppfDraft");
              mark(false);
              status(
                saved.commit
                  ? "GitHub 저장 완료 · 배포 반영 여부를 확인하세요."
                  : "로컬에 저장했습니다.",
              );
            })
          }
        >
          {site.version ? "GitHub에 저장" : "전체 저장"}
        </button>
        <div role="status" className="w-full text-muted">
          {busy ? "처리 중…" : msg}
        </div>
      </div>

      <section className="mb-8 space-y-4 text-sm">
        <p>
          {site.version
            ? "hkg109/hkg109-portfolio · main · 공개 저장소"
            : "로컬 파일 모드"}{" "}
          · 프로필과 이력은 공개됩니다. 공개했던 내용은 비공개로 바꿔도 이전
          기록에 남습니다.
        </p>
        <div className="flex flex-wrap gap-4">
          <button onClick={() => togglePreview(!previewing)}>
            {previewing ? "미리보기 닫기" : "공개 내용 미리보기"}
          </button>
          <button
            onClick={() => {
              sessionStorage.setItem("ppfDraft", JSON.stringify(site));
              status(
                "이 탭에 임시 저장했습니다. 탭을 닫거나 로그아웃하면 삭제됩니다.",
              );
            }}
          >
            임시 저장
          </button>
          <button
            onClick={() =>
              run(async () => {
                const raw = sessionStorage.getItem("ppfDraft");
                if (!raw) throw Error("이 탭에 임시 저장된 내용이 없습니다.");
                const draft = JSON.parse(raw);
                if (
                  draft.version !== site.version ||
                  draft.revision !== site.revision
                )
                  throw Error("저장된 버전이 달라 불러올 수 없습니다.");
                if (
                  !dirty ||
                  confirm("현재 입력을 임시 저장본으로 교체할까요?")
                )
                  edit(draft);
              })
            }
          >
            임시본 열기
          </button>
          {site.version && (
            <>
              <button
                disabled={busy}
                onClick={() =>
                  run(async () =>
                    showLogs(logs.length ? [] : await api("history")),
                  )
                }
              >
                변경 이력
              </button>
              <button
                disabled={busy}
                onClick={() =>
                  run(async () => {
                    const r = await api("status");
                    status(
                      "저장 버전 " +
                        site.revision +
                        " · 현재 사이트 버전 " +
                        r.revision +
                        (r.revision === site.revision
                          ? " · 반영 완료"
                          : " · 미반영, 배포 상태를 확인하세요."),
                    );
                  })
                }
              >
                반영 확인
              </button>
              {site.commit && (
                <a
                  target="_blank"
                  rel="noreferrer"
                  href={
                    "https://github.com/hkg109/hkg109-portfolio/commit/" +
                    site.commit
                  }
                >
                  커밋 보기 ↗
                </a>
              )}
            </>
          )}
        </div>
        {logs.map((l) => (
          <div className="row" key={l.sha}>
            <a
              target="_blank"
              rel="noreferrer"
              href={
                "https://github.com/hkg109/hkg109-portfolio/commit/" + l.sha
              }
            >
              {l.date.slice(0, 10)} · {l.message}
            </a>
            <button
              disabled={busy}
              onClick={() => {
                if (
                  confirm(
                    "이 버전을 편집기로 불러올까요? 저장 전에는 공개되지 않습니다.",
                  )
                )
                  run(async () => {
                    const old = await api("restore", l.sha);
                    edit({ ...old, revision: site.revision });
                    showLogs([]);
                    togglePreview(true);
                  });
              }}
            >
              불러오기
            </button>
          </div>
        ))}
        {previewing && (
          <div className="space-y-5 rounded-xl border border-line p-6">
            <h2 className="text-3xl">
              {site.profile.name} {site.profile.english}
            </h2>
            <p>{site.profile.role}</p>
            <p>{site.profile.intro}</p>
            <p>{site.profile.school}</p>
            {site.projects
              .filter((x) => x.published)
              .map((x) => (
                <div key={x.id} className="bg-panel p-5 rounded-lg">
                  <h3>{x.title}</h3>
                  <p>{x.summary}</p>
                  <p>
                    {x.role} · {x.period}
                  </p>
                  {x.image && (
                    <img
                      className="max-h-52"
                      alt="대표 이미지"
                      src={previews[x.image] || "/media/" + x.image}
                    />
                  )}
                  <p>{x.solution}</p>
                </div>
              ))}
            {site.entries.map((x) => (
              <div key={x.id}>
                {x.category} · {x.title} · {x.period}
                <p>{x.description}</p>
              </div>
            ))}
            <p>{site.profile.email}</p>
          </div>
        )}
      </section>
      <fieldset disabled={busy}>
        {tab === "프로필" ? (
          <div className={grid}>
            {fields(profile, site.profile, (v) =>
              edit({ profile: { ...site.profile, ...v } }),
            )}
          </div>
        ) : (
          <>
            <p className="mb-5">
              {isProject
                ? "첫 번째 공개 작업이 대표 프로젝트입니다. 새 작업은 비공개로 시작합니다."
                : "학력, 경험, 수상, 기술 등 원하는 분류를 직접 입력하세요."}
            </p>
            {list.map((x, i) => (
              <div
                className="mb-6 rounded-xl border border-line p-5"
                key={x.id}
              >
                <div className="mb-5 flex flex-wrap justify-between gap-3">
                  <b>
                    {i + 1}. {x.title || "새 항목"}
                  </b>
                  <div className="flex gap-5 text-sm">
                    <button disabled={!i} onClick={() => move(i, -1)}>
                      위로
                    </button>
                    <button
                      disabled={i === list.length - 1}
                      onClick={() => move(i, 1)}
                    >
                      아래로
                    </button>
                    <button
                      className="text-red-700"
                      onClick={() => {
                        if (
                          confirm(
                            "이 항목을 삭제할까요? 전체 저장 시 반영됩니다.",
                          )
                        )
                          edit({ [key]: list.filter((y) => y.id !== x.id) });
                      }}
                    >
                      삭제
                    </button>
                  </div>
                </div>
                <div className={grid}>
                  {fields(isProject ? project : entry, x, (v) => update(i, v))}
                </div>
                {"published" in x ? (
                  <div className="mt-5 space-y-4 text-sm">
                    <label className="block">
                      대표 이미지 · JPG, PNG, WebP (4MB 이하)
                      <input
                        className="mt-2 block max-w-full file:mr-3 file:rounded file:bg-panel file:px-4 file:py-2"
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (!file) return;
                          e.target.value = "";
                          run(async () => {
                            const { image } = await api("upload", file);
                            preview({
                              ...previews,
                              [image]: URL.createObjectURL(file),
                            });
                            update(i, { image });
                          });
                        }}
                      />
                    </label>
                    {x.image && (
                      <div>
                        {previews[x.image] ||
                        (site.projects.some(
                          (p) => p.image === x.image && p.published,
                        ) &&
                          !dirty) ? (
                          <img
                            className="mb-3 max-h-44"
                            alt="대표 이미지"
                            src={previews[x.image] || "/media/" + x.image}
                          />
                        ) : (
                          <span>이미지 등록됨　</span>
                        )}
                        <button onClick={() => update(i, { image: "" })}>
                          이미지 제거
                        </button>
                      </div>
                    )}
                    <label className="flex items-center gap-2 font-bold">
                      <input
                        type="checkbox"
                        checked={x.published}
                        onChange={(e) =>
                          update(i, { published: e.target.checked })
                        }
                      />
                      사이트에 공개
                    </label>
                  </div>
                ) : (
                  <label className="mt-5 block text-sm">
                    관련 프로젝트
                    <select
                      className={input}
                      value={x.project}
                      onChange={(e) => update(i, { project: e.target.value })}
                    >
                      <option value="">없음</option>
                      {site.projects.map((p) => (
                        <option key={p.id} value={p.id}>
                          {p.title}
                        </option>
                      ))}
                    </select>
                  </label>
                )}
              </div>
            ))}
            <button className={btn} onClick={add}>
              + {isProject ? "프로젝트" : "이력"} 추가
            </button>
          </>
        )}
      </fieldset>
    </main>
  );
}
