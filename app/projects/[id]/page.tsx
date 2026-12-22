import { notFound } from "next/navigation";
import { publicSite } from "../../../lib/store";
import { Frame, Links } from "../../site";
export const dynamic = "force-dynamic";
type Props = { params: Promise<{ id: string }> };
async function find({ params }: Props) {
  const { id } = await params,
    site = await publicSite(),
    item = site.projects.find((p) => p.id === id);
  if (!item) notFound();
  return { site, item };
}
export async function generateMetadata(props: Props) {
  const { item } = await find(props);
  return { title: item.title, description: item.summary };
}
export default async function Detail(props: Props) {
  const { site, item: p } = await find(props);
  return (
    <Frame site={site}>
      <article>
        <a href="/#projects">← 프로젝트 목록</a>
        <h1>{p.title}</h1>
        <p>{[p.role, p.period].filter(Boolean).join(" · ")}</p>
        <div className="summary">{p.summary}</div>
        {p.image && (
          <div id="visual">
            <img src={"/media/" + p.image} alt={p.title} />
          </div>
        )}
        {Object.entries({
          "기술 스택": p.stack,
          문제: p.problem,
          "내가 구현한 부분": p.solution,
          "결과와 회고": p.result,
        }).map(([k, v]) =>
          v ? (
            <div className="case" key={k}>
              <h2>{k}</h2>
              <p>{v}</p>
            </div>
          ) : null,
        )}
        <div className="links">
          <Links links={{ GitHub: p.github, Demo: p.demo }} />
        </div>
      </article>
    </Frame>
  );
}
