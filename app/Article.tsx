import Link from "next/link";
import type { MDXProps } from "mdx/types";
import { collections, note, type Slug } from "./catalog";
import ReadingCopy from "./ReadingCopy";

export function articleMetadata(slug: Slug) {
  const n = note(slug);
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

export default function Article({ slug, body: Body }: { slug: Slug; body: React.ComponentType<MDXProps> }) {
  const n = note(slug);
  const collection = collections.find(c => c.entries.some(entry => entry === slug));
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
