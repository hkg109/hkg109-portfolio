import { site } from "../../lib/site";
import { Frame, ProjectItem } from "../site";
export const metadata = { title: "Projects | " + site.profile.name };
export default function Projects() {
  return (
    <Frame>
      <main>
        <h1>Projects</h1>
        {site.projects.map((x) => (
          <section key={x.id}>
            <ProjectItem item={x} />
          </section>
        ))}
      </main>
    </Frame>
  );
}
