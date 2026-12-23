import { site } from "../lib/site";
import { Pager } from "./pager";
import { Frame, ProjectItem, Experience, Skills, Contact } from "./site";
const { profile: p, projects } = site;
export const metadata = {
  title: [p.name, p.english].filter(Boolean).join(" ") || "Portfolio",
  description: p.intro.replaceAll("\n", " "),
};
export default function Home() {
  return (
    <Frame>
      <Pager />
      <main className="pages">
        <section className="hero">
          <h1>
            {p.name} <span>{p.english}</span>
          </h1>
          <p className="role">{p.role}</p>
          <p className="intro">{p.intro}</p>
          <div className="buttons">
            <a className="button" href="/resume">
              Resume
            </a>
            {p.github && (
              <a
                className="button"
                href={p.github}
                target="_blank"
                rel="noreferrer"
              >
                GitHub
              </a>
            )}
          </div>
        </section>
        {projects.map((x, i) => (
          <section key={x.id}>
            {i === 0 && <h2>Projects</h2>}
            <ProjectItem item={x} />
          </section>
        ))}
        <section>
          <h2>Experience & Education</h2>
          <Experience />
        </section>
        <section>
          <h2>Skills</h2>
          <Skills />
        </section>
        <section>
          <h2>Contact</h2>
          <Contact />
        </section>
      </main>
    </Frame>
  );
}
