import { notFound } from "next/navigation";
import { collections, notes, note } from "../catalog";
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
import atmosphere from "../../articles/atmosphere.mdx";
import parallel from "../../articles/parallel.mdx";
import horizon from "../../articles/horizon.mdx";
import contracts from "../../articles/contracts.mdx";
import certificates from "../../articles/certificates.mdx";
import recurrence from "../../articles/recurrence.mdx";
import shape from "../../articles/shape.mdx";
import thermometer from "../../articles/thermometer.mdx";
import springs from "../../articles/springs.mdx";
import bessel from "../../articles/bessel.mdx";
import labels from "../../articles/labels.mdx";
import joins from "../../articles/joins.mdx";
import replay from "../../articles/replay.mdx";
import seasons from "../../articles/seasons.mdx";
import dependencies from "../../articles/dependencies.mdx";
const articles = {
  dependencies,
  atmosphere,
  parallel,
  horizon,
  contracts,
  certificates,
  recurrence,
  shape,
  thermometer,
  springs,
  bessel,
  labels,
  joins,
  replay,
  seasons,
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
    related = note(n.related),
    collection = collections.find(c => c.entries.some(slug => slug === n.slug));
  return (
    <article>
      <small>
        {collection && <><a href={`/collections/${collection.slug}/`}>{collection.title}</a> / </>}
        {n.field}
      </small>
      <h1>{n.title}</h1>
      <Body />
      <aside>
        <small>Related investigation</small>
        <a href={`/${related.slug}/`}>{related.title} →</a>
        {collection && (
          <a href={`/collections/${collection.slug}/`} className="text-lg">
            All {collection.entries.length} articles in {collection.title}
          </a>
        )}
      </aside>
    </article>
  );
}
