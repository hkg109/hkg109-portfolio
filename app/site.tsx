import type { Site, Project } from "../lib/model";
import { Header, Copy } from "./controls";
export function Links({ links }: { links: Record<string, string> }) {
  return (
    <>
      {Object.entries(links).map(([name, url]) =>
        url ? (
          <a key={name} href={url} target="_blank" rel="noreferrer">
            {name} ↗
          </a>
        ) : null,
      )}
    </>
  );
}
export function Frame({
  site,
  children,
}: {
  site: Site;
  children: React.ReactNode;
}) {
  const p = site.profile,
    contact = !!(p.email || p.github || p.resume || p.notion);
  return (
    <>
      <Header
        name={p.name || p.english}
        projects={!!site.projects.length}
        about={!!site.entries.length}
        contact={contact}
        resume={p.resume}
      />
      {children}
      <footer id="contact">
        <h2>{contact ? "Contact" : ""}</h2>
        <div>
          {p.email && <span id="email">{p.email}</span>}
          <div className="links">
            {p.email && (
              <>
                <Copy email={p.email} />
                <a href={"mailto:" + p.email}>메일 작성 ↗</a>
              </>
            )}
            <Links
              links={{ GitHub: p.github, Notion: p.notion, Resume: p.resume }}
            />
            <a href="#">맨 위로 ↑</a>
            <a className="sub" href="/admin">
              관리
            </a>
          </div>
        </div>
      </footer>
    </>
  );
}
export function Card({
  item: p,
  first = false,
}: {
  item: Project;
  first?: boolean;
}) {
  return (
    <a
      className={
        "work " + (first ? "feature " : "") + (!p.image ? "plain" : "")
      }
      href={"/projects/" + p.id}
    >
      <div>
        <h3>{p.title}</h3>
        <div className="summary">{p.summary}</div>
        <div className="meta">
          {[p.role, p.period].filter(Boolean).join(" · ")}
        </div>
        {first && (
          <div className="description">
            <p>{p.solution || p.stack}</p>프로젝트 보기 →
          </div>
        )}
      </div>
      {p.image && (
        <img src={"/media/" + p.image} alt={p.title + " 대표 화면"} />
      )}
    </a>
  );
}
