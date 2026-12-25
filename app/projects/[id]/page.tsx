import { notFound } from "next/navigation";
import { site } from "../../../lib/site";
import { Frame, Links, Properties, Tags } from "../../site";
export const dynamicParams = false;
export function generateStaticParams() {
  return site.projects.map(({ id }) => ({ id }));
}
type Props = { params: Promise<{ id: string }> };
async function find({ params }: Props) {
  const { id } = await params,
    item = site.projects.find((p) => p.id === id);
  if (!item) notFound();
  return item;
}
export async function generateMetadata(props: Props) {
  const item = await find(props);
  return { title: item.title, description: item.summary };
}
export default async function Detail(props: Props) {
  const p = await find(props);
  return (
    <Frame>
      <main>
        {p.image && (
          <img
            className="cover"
            src={"/images/" + p.image}
            alt={p.title + " 화면"}
          />
        )}
        <h1>{p.title}</h1>
        <p className="lead">{p.summary}</p>
        <Properties
          rows={{
            Role: p.role,
            Responsibilities: p.duty,
            Period: p.period,
            Award: p.award && <span className="award">{p.award}</span>,
            Stack: p.stack && <Tags stack={p.stack} />,
            Links: (p.demo || p.github) && (
              <span className="links">
                <Links links={{ "Live site": p.demo, GitHub: p.github }} />
              </span>
            ),
          }}
        />
        {p.problem && (
          <section>
            <h2>Why it exists</h2>
            <p>{p.problem}</p>
          </section>
        )}
        {p.solution && (
          <section>
            <h2>What I built</h2>
            <ul>
              {p.solution.split("\n").map((x) => (
                <li key={x}>{x}</li>
              ))}
            </ul>
          </section>
        )}
        {p.features.length > 0 && (
          <section>
            <h2>Key features</h2>
            {p.features.map((f) => (
              <div className="feature" key={f.image}>
                <h3>{f.title}</h3>
                <p>{f.description}</p>
                <img
                  src={"/images/" + f.image}
                  alt={f.title + " 화면"}
                  width={1360}
                  height={800}
                  loading="lazy"
                />
              </div>
            ))}
          </section>
        )}
        {p.result && (
          <section>
            <h2>How it turned out</h2>
            <p>{p.result}</p>
          </section>
        )}
        <a className="link" href="/projects">
          Back to projects
        </a>
      </main>
    </Frame>
  );
}
