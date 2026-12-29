import { note, type Slug } from "./catalog";

export default function ReadingList({ entries }: { entries: Slug[] }) {
  return entries.map(slug => {
    const { field, title, summary } = note(slug);
    return (
      <a key={slug} href={`/${slug}/`} className="row">
        <small>{field}</small>
        <div>
          <h3>{title}</h3>
          <p>{summary}</p>
        </div>
        <span aria-hidden>→</span>
      </a>
    );
  });
}
