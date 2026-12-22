import { publicSite } from "../lib/store";
import { Frame, Card, Links } from "./site";
export const dynamic = "force-dynamic";
export async function generateMetadata() {
  const { profile: p } = await publicSite();
  return {
    title: (p.name || p.english || "") + " Portfolio",
    description: p.intro,
  };
}
export default async function Home() {
  const site = await publicSite(),
    { profile: p, projects, entries } = site;
  const blank =
    !Object.values(p).some(Boolean) && !projects.length && !entries.length;
  return (
    <Frame site={site}>
      <main>
        <div className="hero">
          <div>
            <h1>
              {p.name || (!p.english ? "Portfolio" : "")}{" "}
              <span>{p.english}</span>
            </h1>
            {p.role && <p>{p.role}</p>}
            <div className="intro">{p.intro}</div>
            {blank && (
              <>
                <p>아직 공개된 정보가 없습니다.</p>
                <a href="/admin">관리자 모드에서 시작하기 →</a>
              </>
            )}
          </div>
          <div className="bio">
            <p>{p.school}</p>
            <div className="links">
              <Links links={{ GitHub: p.github, Resume: p.resume }} />
              {p.email && <a href="#contact">Email</a>}
            </div>
          </div>
        </div>
        {!!projects.length && (
          <section id="projects">
            <div className="row sectionhead">
              <h2>Selected work</h2>
              <a href="#index">모든 프로젝트</a>
            </div>
            <Card item={projects[0]} first />
            <div className="more">
              {projects.slice(1, 3).map((x) => (
                <Card key={x.id} item={x} />
              ))}
            </div>
            <div id="index">
              <h2>Project index</h2>
              {projects.map((x) => (
                <a className="row" key={x.id} href={"/projects/" + x.id}>
                  <b>{x.title} →</b>
                  <small>{x.period}</small>
                </a>
              ))}
            </div>
          </section>
        )}
        {!!entries.length && (
          <section id="about">
            <h2>Experience & education</h2>
            <div>
              {entries.map((x) => (
                <div className="entry" key={x.id}>
                  <span className="sub">{x.category}</span>
                  <div>
                    {projects.some((y) => y.id === x.project) ? (
                      <a href={"/projects/" + x.project}>{x.title} ↗</a>
                    ) : (
                      x.title
                    )}
                    <p>{x.description}</p>
                  </div>
                  <time>{x.period}</time>
                </div>
              ))}
            </div>
          </section>
        )}
      </main>
    </Frame>
  );
}
