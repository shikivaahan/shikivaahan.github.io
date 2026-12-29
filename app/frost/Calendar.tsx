"use client";

import { useState } from "react";
import minima from "./minima.json";
import { compare, strongest } from "./model";

function period(first: number, years: number[][]) {
  const rows = years.flatMap((may, index) => {
    const days = may.flatMap((tn, day) => tn < 0 ? [day + 1] : []);
    return days.length ? [{ year: first + index, days }] : [];
  });
  return { first, years, rows };
}

const early = period(1941, minima.slice(0, 40));
const late = period(1981, minima.slice(40));
const winner = strongest(early.years);
const position = (day: number) => `${100 * (day - 0.5) / 31}%`;
const dates = (start: number) => `${start}–${start + 4}`;

function RecordStrip({ data, start }: { data: typeof early; start: number }) {
  const { counts, excess, temperature } = compare(data.years, start);
  return (
    <div className="mt-4">
      <b>De Bilt, {data.first}–{data.first + 39}</b>
      <div className="relative mt-2 ml-11 text-xs">
        <div className="relative h-6">
          <span className="absolute -left-11">May</span>
          {[1, 6, 11, 16, 21, 26, 31].map(day => <span key={day} className="absolute -translate-x-1/2 whitespace-nowrap" style={{ left: position(day) }}>{day}</span>)}
        </div>
        <div className="relative">
          {[-5, 0, 5].map(offset => <div key={offset} className="absolute inset-y-0 border-x"
            style={{ left: position(start + offset - 0.5), width: `${500 / 31}%`, color: offset ? 'var(--muted)' : 'var(--blue)' }}>
            <div className={`h-full bg-current ${offset ? 'opacity-5' : 'opacity-20'}`} />
          </div>)}
          {data.rows.map(({ year, days }) => (
            <div key={year} className="relative flex h-5 items-center border-b border-[var(--line)]">
              <span className="absolute -left-11">{year}</span>
              <span className="sr-only">: frost on {days.join(', ')} May.</span>
              {days.map(day => <span key={day} className="absolute aspect-square w-[2.6%] max-w-2.5 -translate-x-1/2 rounded-full bg-current"
                style={{ left: position(day), color: day >= start && day < start + 5 ? 'var(--blue)' : undefined }} />)}
            </div>
          ))}
        </div>
      </div>
      <div className="mt-2 grid grid-cols-3 text-center">
        {counts.map((count, i) => <div key={i} className={i === 1 ? 'font-bold text-[var(--blue)]' : ''}>
          {dates(start + 5 * (i - 1))} May<br />{count} of 40
        </div>)}
      </div>
      <output className="mt-2 block text-center">
        Frost excess: {excess > 0 ? '+' : ''}{Number((100 * excess).toFixed(2))} percentage points<br />
        Mean minimum: {temperature > 0 ? '+' : ''}{temperature.toFixed(2)} °C relative to neighbours
      </output>
    </div>
  );
}

export default function Calendar() {
  const [start, setStart] = useState(11);
  const [locked, setLocked] = useState(false);
  return (
    <figure>
      <label>Middle five days <b className="float-right">{dates(start)} May</b>
        <input type="range" min={6} max={22} value={start} disabled={locked} aria-valuetext={`${dates(start)} May`}
          onChange={e => setStart(e.target.valueAsNumber)} />
      </label>
      {!locked && <div className="flex flex-wrap justify-between gap-x-4 text-[var(--blue)]">
        <button type="button" className="underline underline-offset-4" onClick={() => setStart(11)}>Ice Saints</button>
        <button type="button" className="underline underline-offset-4" onClick={() => setStart(winner)}>Largest early excess</button>
      </div>}
      <p>Each dot marks a day below zero. Only years with May frost are drawn. All 40 years count in each period.</p>
      <RecordStrip data={early} start={start} />
      <button type="button" className="mx-auto mt-3 block font-medium text-[var(--blue)] underline underline-offset-4"
        aria-expanded={locked} onClick={() => setLocked(!locked)}>
        {locked ? 'Unlock dates and hide later years' : `Lock ${dates(start)} May and reveal 1981–2020`}
      </button>
      {locked && <RecordStrip data={late} start={start} />}
      <figcaption>The darker band marks your five days. The two pale bands move with it. Each count is the number of years with a dot in that band. The excess compares the middle with the average of the two sides.</figcaption>
    </figure>
  );
}
