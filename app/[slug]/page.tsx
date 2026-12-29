import { notFound } from "next/navigation";
import { notes } from "../catalog";
import { Stability, Heat, Eclipse, Gauge } from "../figures";
import stability from "../../articles/stability.mdx";
import eclipse from "../../articles/eclipse.mdx";
import heat from "../../articles/heat.mdx";
import gauge from "../../articles/gauge.mdx";
import flight from "../../articles/flight.mdx";
const articles = { stability, eclipse, heat, gauge, flight };
const figures = {
  stability: Stability,
  eclipse: Eclipse,
  heat: Heat,
  gauge: Gauge,
};
type Props = { params: Promise<{ slug: string }> };
export const dynamicParams = false;
export function generateStaticParams() {
  return notes.map(({ slug }) => ({ slug }));
}
async function lookup({ params }: Props) {
  const { slug } = await params;
  return notes.find((n) => n.slug === slug) ?? notFound();
}
export async function generateMetadata(props: Props) {
  const n = await lookup(props);
  return {
    title: n.title,
    description: n.summary,
    alternates: { canonical: `/${n.slug}/` },
  };
}
export default async function Article(props: Props) {
  const n = await lookup(props),
    Body = articles[n.slug],
    related = notes.find((a) => a.slug === n.related)!;
  return (
    <article>
      <small>{n.field}</small>
      <h1>{n.title}</h1>
      <Body
        components={n.slug === "flight" ? {} : { Experiment: figures[n.slug] }}
      />
      <aside>
        <small>Related investigation</small>
        <a href={`/${related.slug}/`}>{related.title} →</a>
      </aside>
    </article>
  );
}
