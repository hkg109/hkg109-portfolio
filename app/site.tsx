import type { Project } from "../lib/model";
import { site } from "../lib/site";
import { Header, Copy } from "./controls";
import { Draw } from "./draw";
const { profile: p, projects, entries } = site;
export function Links({ links }: { links: Record<string, string> }) {
  return (
    <>
      {Object.entries(links).map(([name, url]) =>
        url ? (
          <a
            className="link"
            key={name}
            href={url}
            target="_blank"
            rel="noreferrer"
          >
            {name}
          </a>
        ) : null,
      )}
    </>
  );
}
// Notion-style property table: label on the left, value on the right.
export function Properties({
  rows,
}: {
  rows: Record<string, React.ReactNode>;
}) {
  return (
    <dl className="properties">
      {Object.entries(rows).map(([label, value]) =>
        value ? (
          <div key={label}>
            <dt>{label}</dt>
            <dd>{value}</dd>
          </div>
        ) : null,
      )}
    </dl>
  );
}
export function Tags({ stack }: { stack: string }) {
  return (
    <span className="tags">
      {stack.split(", ").map((x) => (
        <span key={x}>{x}</span>
      ))}
    </span>
  );
}
export function Frame({ children }: { children: React.ReactNode }) {
  return (
    <>
      <Header name={p.english || p.name} />
      {children}
      <Draw />
    </>
  );
}
export function ProjectItem({ item }: { item: Project }) {
  return (
    <a className="project" href={"/projects/" + item.id}>
      {item.image && <img src={"/images/" + item.image} alt="" />}
      <div className="title">
        <h3>{item.title}</h3>
        <time>{item.period}</time>
      </div>
      <p>{item.summary}</p>
      <p className="duty">
        <b>{item.role}</b>
        {item.duty}
      </p>
      <div className="tags">
        {item.award && <span className="award">{item.award}</span>}
        <Tags stack={item.stack} />
      </div>
    </a>
  );
}
export function Experience() {
  return (
    <ul className="rows">
      {entries.map((x, i) => (
        <li key={i}>
          <div className="when">
            <time>{x.period}</time>
            {x.category !== entries[i - 1]?.category && (
              <span>{x.category}</span>
            )}
          </div>
          <div>
            <h3>
              {projects.some((y) => y.id === x.project) ? (
                <a className="link" href={"/projects/" + x.project}>
                  {x.title}
                </a>
              ) : (
                x.title
              )}
            </h3>
            {x.description && <p>{x.description}</p>}
            {x.role && (
              <p>
                <b>{x.role}</b> {x.stack}
              </p>
            )}
            {x.details && (
              <ul>
                {x.details.split("\n").map((d) => (
                  <li key={d}>{d}</li>
                ))}
              </ul>
            )}
          </div>
        </li>
      ))}
    </ul>
  );
}
export function Contact() {
  return (
    <div className="callout">
      <p>협업 및 문의 이메일</p>
      <a className="email" href={"mailto:" + p.email}>
        {p.email}
      </a>
      <div className="links">
        <Copy email={p.email} />
        <Links links={{ GitHub: p.github, Notion: p.notion }} />
      </div>
    </div>
  );
}
export function Skills() {
  return (
    <div className="skills">
      <Properties
        rows={Object.fromEntries(
          Object.entries(site.skills).map(([group, stack]) => [
            group,
            <Tags key={group} stack={stack} />,
          ]),
        )}
      />
    </div>
  );
}
