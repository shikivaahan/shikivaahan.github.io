"use client";

import { useState } from "react";
import { replay } from "./model";

const rust = "#923a1a";
const blue = "var(--blue)";

function Quantity({ amount, stale }: { amount: number; stale: boolean }) {
  const color = stale ? rust : blue;
  return <span className="flex gap-2 items-center">
    <span className="grow" aria-hidden="true"><span className="block h-2.5" style={{ width: `${amount / 30 * 100}%`, background: color }} /></span>
    <strong className="w-5 text-right" style={{ color }}>{amount}</strong>
    {stale && <span className="sr-only">out of date</span>}
  </span>;
}

export default function Replay() {
  const [seq, setSeq] = useState(44);
  const [journal, setJournal] = useState(false);
  const histories = [replay(12, seq, journal), replay(7, seq, journal)];
  const restored = histories[0].stored.some(row => row.seq === 43);
  return (
    <figure>
      <fieldset>
        <legend className="font-semibold">Replay through sequence</legend>
        <div className="grid grid-cols-4 gap-1">
          {[41,42,43,44].map(n => (
            <label key={n} className="flex items-center justify-center cursor-pointer min-h-11 gap-1.5 border-b-2"
              style={{ borderColor: n === seq ? blue : "var(--line)" }}>
              <input type="radio" name="sequence" checked={seq === n} onChange={() => setSeq(n)} />{n}
            </label>
          ))}
        </div>
      </fieldset>
      <label className="flex gap-2 items-center cursor-pointer min-h-11 mt-2">
        <input type="checkbox" className="size-5 shrink-0" checked={journal} onChange={e => setJournal(e.target.checked)} />
        Keep each snapshot as a separate delivery
      </label>
      <div role="status">
        <div className="grid grid-cols-4 gap-1 text-center text-sm my-3">
          {[41,42,43,44].map(n => {
            const kept = histories[0].stored.some(row => row.seq === n);
            return <div key={n} style={{ color: n > seq ? "var(--muted)" : kept ? blue : rust }}>
              <strong>{n}</strong><br />{n > seq ? "later" : kept ? "stored" : n === 42 ? "missed" : "dropped"}
            </div>;
          })}
        </div>
        {histories.map(({ actual, rebuilt }, i) => (
          <div key={i} className="grid grid-cols-[5rem_1fr_1fr] gap-x-3 gap-y-1 mt-4">
            <strong>History {i ? "B" : "A"}</strong><span>At 8¢</span><span>At 9¢</span>
            <span>Actual</span>
            {actual.map((amount, j) => <Quantity key={j} amount={amount} stale={false} />)}
            <span>Replayed</span>
            {rebuilt.map((amount, j) => <Quantity key={j} amount={amount} stale={amount !== actual[j]} />)}
          </div>
        ))}
        <div className="mt-5">
          {seq === 41 ? "The first snapshot supplies both prices in both histories."
            : seq === 42 ? "Neither recorder sees the change at 8¢. The last stored quantity is already stale."
            : restored ? "The new snapshot restores both books. Change 42 is still missing."
            : seq === 43 ? "Both snapshots have the same empty fingerprint. Only the first survives."
            : "The replay gets 9¢ right in both histories. It still shows 30 at 8¢ for both."}
        </div>
      </div>
      <figcaption>
        Illustrative quantities, all on a scale from 0 to 30. Replay uses only stored rows and carries the last quantity forward across a gap. Start at 41 and step through with each recording rule. The disconnection is the same either way.
      </figcaption>
    </figure>
  );
}
