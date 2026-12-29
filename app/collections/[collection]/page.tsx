import Link from "next/link";
import { notFound } from "next/navigation";
import { collections } from "../../catalog";
import ReadingList from "../../ReadingList";
import StudyPlate from "../../StudyPlate";

type Props = { params: Promise<{ collection: string }> };
export const dynamicParams = false;
export function generateStaticParams() {
  return collections.map(({ slug }) => ({ collection: slug }));
}
async function lookup({ params }: Props) {
  const { collection } = await params;
  return collections.find(entry => entry.slug === collection) ?? notFound();
}
export async function generateMetadata(props: Props) {
  const { slug, title, summary } = await lookup(props);
  return { title, description: summary, alternates: { canonical: `/collections/${slug}/` } };
}
export default async function Collection(props: Props) {
  const collection = await lookup(props);
  return (
    <>
      <section className="intro">
        <small><Link href="/#notes">All collections</Link> / <a href="#reading-list">{collection.entries.length} articles</a></small>
        <div className="collection-heading">
          <h1>{collection.title}</h1>
          <StudyPlate subject={collection.slug} />
        </div>
        <div className="guide">
          <p>{collection.introduction}</p>
          <p>{collection.route.map(part => typeof part === "string" ? part : (
            <a key={part[0]} href={`/${part[0]}/`}>{part[1]}</a>
          ))}</p>
        </div>
      </section>
      <section id="reading-list" className="sequence" aria-label="Reading list">
        <h2>In this collection</h2>
        <ReadingList entries={collection.entries} />
      </section>
    </>
  );
}
