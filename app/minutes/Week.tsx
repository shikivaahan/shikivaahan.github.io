"use client";

import { useState } from "react";
import { mornings, tally, week, type Coverage } from "./model";
import css from "./Week.module.css";

const next: Record<Coverage, Coverage> = { Quiet: "Closed", Closed: "Gap", Gap: "Quiet" };

export default function Week() {
  const [calendar, setCalendar] = useState(week);
  const { total, active, covered, gaps, open } = tally(calendar);
  const ratio = (n: number) => {
    const mean = total / n;
    const rounded = Number(mean.toFixed(2));
    return `${total} / ${n} ${rounded === mean ? "=" : "≈"} ${rounded}`;
  };

  return <figure>
    <p>Change Tuesday from quiet to closed, then to a gap in the log. Try Thursday and Friday too.</p>
    <div className={css.calendar}>
      {mornings.map(({ day, sales }) => {
        const status = sales.length ? null : calendar[day] ?? "Quiet";
        return <div key={day} className={css.day}>
          <strong>{day}</strong>
          <div className={css.stack}>
            {sales.map(({ time }) => <span key={time} aria-label={time}>:{time.slice(-2)}</span>)}
          </div>
          {status ? <button type="button" className={css.change}
            aria-label={`${day}: ${status}. Change to ${next[status]}`}
            onClick={() => setCalendar({ ...calendar, [day]: next[status] })}>
            {status}
          </button> : <span className={css.fixed}>{sales.length === 1 ? "1 sale" : `${sales.length} sales`}</span>}
          <span className={css.count} data-state={status}>
            {status === "Closed" ? "–" : status === "Gap" ? "?" : sales.length}
          </span>
        </div>;
      })}
    </div>
    <dl className={css.results} aria-live="polite" aria-atomic="true">
      <dt>With recorded sales</dt><dd>{ratio(active)}</dd>
      <dt>Open and observed</dt><dd>{ratio(covered)}</dd>
      <dt>All open mornings</dt><dd>{gaps ? `(${total} + ?) / ${open}` : ratio(open)}</dd>
    </dl>
    <figcaption>Each blue slip marks the second of a receipt at 04:04. The bottom row shows the count on each open morning. Quiet means an observed zero. Closed leaves the morning out. A gap leaves it in, with an unknown count.</figcaption>
  </figure>;
}
