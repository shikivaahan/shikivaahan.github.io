"use client";

import { useEffect, useRef, useState } from "react";
import { collections, essays, note, notes, type Slug } from "./catalog";

function normalize(text: string) {
  return text.toLowerCase().replace(/[’']/g, "").replace(/[-–]/g, " ");
}

function indexEntries(entries: Slug[], group: string) {
  return entries.map((slug, index) => {
    const entry = note(slug);
    return {
      entry,
      position: index + 1,
      text: normalize(`${group} ${entry.field} ${entry.title} ${entry.summary}`),
    };
  });
}

const subjects: Record<string, string> = {
  space: "Project Svarog spacecraft solar sailing",
  verification: "Nektar++ Rocq formal verification",
  measurements: "experimental data",
  numerics: "numerical analysis",
};

const series = collections.map(collection => ({
  ...collection,
  entries: indexEntries(collection.entries, `${collection.title} ${subjects[collection.slug] ?? ""}`),
}));
const standalone = essays.map(group => ({
  ...group,
  entries: indexEntries(group.entries, group.heading),
}));

export default function Archive() {
  // A static export can paint the input before its handlers are ready.
  const [query, setQuery] = useState<string | null>(null);
  useEffect(() => {
    function restore() {
      setQuery(history.state?.noteSearch ?? "");
    }
    restore();
    window.addEventListener("popstate", restore);
    return () => window.removeEventListener("popstate", restore);
  }, []);

  function searchFor(value: string) {
    setQuery(value);
    history.replaceState({ ...history.state, noteSearch: value }, "");
  }

  const input = useRef<HTMLInputElement>(null);
  const search = normalize(query ?? "").trim();
  const terms = search.split(/\s+/);
  const matches = ({ text }: { text: string }) => terms.every(term => text.includes(term));
  const guides = search ? series.map(group => ({ ...group, entries: group.entries.filter(matches) })) : series;
  const groups = search ? standalone.map(group => ({ ...group, entries: group.entries.filter(matches) })) : standalone;
  const collected = guides.reduce((sum, group) => sum + group.entries.length, 0);
  const count = collected + groups.reduce((sum, group) => sum + group.entries.length, 0);

  function clearSearch() {
    searchFor("");
    input.current?.focus();
  }

  return (
    <section id="notes" className="archive" aria-labelledby="archive-title">
      <div className="archive-head">
        <h2 id="archive-title">Notes</h2>
        <div className="archive-search" role="search" aria-label="Notes">
          <svg aria-hidden="true" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.8">
            <circle cx="10" cy="10" r="7" />
            <path d="m15 15 6 6" />
          </svg>
          <input
            ref={input}
            type="search"
            placeholder="Search by title or subject"
            aria-label="Search notes by title or subject"
            disabled={query === null}
            value={query ?? ""}
            onChange={event => searchFor(event.currentTarget.value)}
            onKeyDown={event => { if (event.key === "Escape") clearSearch(); }}
          />
          {query && <button type="button" onClick={clearSearch}>Clear</button>}
        </div>
      </div>
      <div className="archive-index">
        <span role="status" aria-atomic="true">
          {!search ? `${notes.length} notes` : count ? `${count} of ${notes.length} notes` : "No notes found. Try a different title or subject."}
        </span>
        {count > 0 && (
          <nav aria-label="Note groups">
            {collected > 0 && <a href="#collections">Collections</a>}
            {groups.map(({ id, heading, entries }) => entries.length > 0 && (
              <a key={id} href={`#${id}`}>{heading}</a>
            ))}
          </nav>
        )}
      </div>
      {collected > 0 && (
        <div className="archive-group" id="collections">
          <h3>Collections</h3>
          {guides.map(({ slug, title, summary, entries }) => entries.length > 0 && (
            <div className="archive-guide" key={slug}>
              <div>
                <h4><a href={`/collections/${slug}/`}>{title}</a></h4>
                <p>{summary}</p>
              </div>
              <ol>
                {entries.map(({ entry, position }) => (
                  <li key={entry.slug} value={position}>
                    <a href={`/${entry.slug}/`}>{entry.title}<span>{entry.field}</span></a>
                  </li>
                ))}
              </ol>
            </div>
          ))}
        </div>
      )}
      {groups.map(({ id, heading, entries }) => entries.length > 0 && (
        <div className="archive-group" key={id} id={id}>
          <h3>{heading}</h3>
          {entries.map(({ entry }) => (
            <a className="archive-essay" href={`/${entry.slug}/`} key={entry.slug}>
              <small>{entry.field}</small>
              <div>
                <h4>{entry.title}</h4>
                <p>{entry.summary}</p>
              </div>
            </a>
          ))}
        </div>
      ))}
    </section>
  );
}
