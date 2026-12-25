import { site } from "../../lib/site";
import { SavePdf } from "../controls";
import { Experience, Frame, Properties, Skills } from "../site";
const { profile: p, projects } = site;
// The title is also the suggested PDF file name.
export const metadata = { title: p.name + " Resume" };
export default function Resume() {
  return (
    <Frame>
      <main>
        <div className="resume-head">
          <h1>{p.name}</h1>
          <SavePdf />
        </div>
        <p className="role">{p.role}</p>
        <Properties
          rows={{
            Email: <a href={"mailto:" + p.email}>{p.email}</a>,
            GitHub: <a href={p.github}>{p.github.replace("https://", "")}</a>,
          }}
        />
        <section>
          <h2>Summary</h2>
          <p>{p.intro.replaceAll("\n", " ")}</p>
        </section>
        <section>
          <h2>Experience & Education</h2>
          <Experience />
        </section>
        <section>
          <h2>Projects</h2>
          <ul className="rows">
            {projects.map((x) => (
              <li key={x.id}>
                <div className="when">
                  <time>{x.period}</time>
                </div>
                <div>
                  <h3>
                    <a className="link" href={"/projects/" + x.id}>
                      {x.title}
                    </a>
                  </h3>
                  <p>{x.summary}</p>
                  <p>
                    <b>{x.role}</b> {x.duty}
                  </p>
                  <p>{x.stack}</p>
                </div>
              </li>
            ))}
          </ul>
        </section>
        <section>
          <h2>Skills</h2>
          <Skills />
        </section>
      </main>
    </Frame>
  );
}
