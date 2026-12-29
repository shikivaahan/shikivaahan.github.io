import Link from "next/link";
import { notFound } from "next/navigation";
import { collections, notes, note } from "../catalog";
import ReadingCopy from "./ReadingCopy";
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
function SectionTitle({ children, ...props }: React.ComponentProps<"h2">) {
  return (
    <div className="section-title">
      <h2 {...props}>{children}</h2>
      <a href="#outline" aria-label="Back to outline" title="Back to outline">
        <svg aria-hidden="true" width="20" height="20" viewBox="0 0 20 20" fill="none">
          <path d="M3 3h14M10 17V7m-5 5 5-5 5 5" stroke="currentColor" strokeWidth="1.6" />
        </svg>
      </a>
    </div>
  );
}

export default async function Article(props: Props) {
  const n = await lookup(props),
    Body = articles[n.slug],
    collection = collections.find(c => c.entries.some(slug => slug === n.slug));
  const entries: readonly (typeof n.slug)[] = collection?.entries ?? [];
  const index = entries.indexOf(n.slug);
  const previous = entries[index - 1];
  const next = entries[index + 1];
  const destinations = [
    { slug: next, label: "Next in this collection" },
    { slug: previous, label: "Previous in this collection" },
  ];
  if (n.related !== previous && n.related !== next) {
    destinations.push({ slug: n.related, label: "Related investigation" });
  }
  return (
    <article className="investigation">
      <h1>{n.title}</h1>
      <small className="reading-context">
        <span>{n.field}</span>
        {collection ? (
          <a href={`/collections/${collection.slug}/`}>
            {collection.title} ({index + 1} of {entries.length})
          </a>
        ) : (
          <Link href="/#notes">All notes</Link>
        )}
      </small>
      <ReadingCopy>
        <Body components={{ h2: SectionTitle }} />
      </ReadingCopy>
      <aside className="reading-next" aria-label="Continue reading">
        {destinations.map(({ slug, label }) => slug && (
          <a key={slug} href={`/${slug}/`}>
            <span>{label}</span>
            {note(slug).title}
          </a>
        ))}
        <div>
          {collection ? (
            <a href={`/collections/${collection.slug}/`}>
              All {entries.length} articles in {collection.title}
            </a>
          ) : (
            <Link href="/#notes">All notes</Link>
          )}
        </div>
      </aside>
    </article>
  );
}
