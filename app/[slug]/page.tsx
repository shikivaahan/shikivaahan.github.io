import { notFound } from "next/navigation";
import { notes } from "../catalog";
import stability from "../../articles/stability.mdx";
import eclipse from "../../articles/eclipse.mdx";
import heat from "../../articles/heat.mdx";
import gauge from "../../articles/gauge.mdx";
import flight from "../../articles/flight.mdx";
import quadrature from "../../articles/quadrature.mdx";
import sparse from "../../articles/sparse.mdx";
import precision from "../../articles/precision.mdx";
import trust from "../../articles/trust.mdx";
import propagator from "../../articles/propagator.mdx";
import signal from "../../articles/signal.mdx";
import duct from "../../articles/duct.mdx";
const articles = {
  trust,
  propagator,
  signal,
  duct,
  stability,
  eclipse,
  heat,
  gauge,
  flight,
  quadrature,
  sparse,
  precision,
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
      <Body />
      <aside>
        <small>Related investigation</small>
        <a href={`/${related.slug}/`}>{related.title} →</a>
      </aside>
    </article>
  );
}
