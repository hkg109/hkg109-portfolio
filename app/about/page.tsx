import { site } from "../../lib/site";
import { Frame, Links, Properties, Skills } from "../site";
const p = site.profile;
export const metadata = { title: "About | " + p.name };
export default function About() {
  return (
    <Frame>
      <main>
        <h1>About</h1>
        <p className="intro">{p.intro}</p>
        <Properties
          rows={{
            Name: p.name,
            Education: p.school,
            Role: p.role.replaceAll("\n", ", "),
            Links: (
              <span className="links">
                <Links links={{ GitHub: p.github, Notion: p.notion }} />
              </span>
            ),
          }}
        />
        <section>
          <h2>Skills</h2>
          <Skills />
        </section>
      </main>
    </Frame>
  );
}
