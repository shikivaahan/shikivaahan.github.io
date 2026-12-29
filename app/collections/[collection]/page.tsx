import Link from "next/link";
import { notFound } from "next/navigation";
import { collections } from "../../catalog";
import ReadingList from "../../ReadingList";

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
        <small><Link href="/#notes">All collections</Link></small>
        <h1>{collection.title}</h1>
        <p>{collection.introduction}</p>
        <p>{collection.route}</p>
      </section>
      <section aria-label="Reading list">
        <h2 className="mb-7">In this collection</h2>
        <ReadingList entries={collection.entries} />
      </section>
    </>
  );
}
